// Envio de emails de prospecção. GRATUITO: usa o SMTP de uma conta de email que já tenham (por exemplo o Gmail,
// com uma "palavra-passe de aplicação"), sem serviços pagos de envio.
//
// Se o SMTP não estiver configurado no .env, o envio direto fica desligado e a plataforma continua a funcionar:
// a mensagem abre no programa de email ou no Gmail do utilizador, e ele envia de lá.
//
// Variáveis do .env (todas opcionais):
//   SMTP_USER     o endereço de onde se envia (ex.: nome@gmail.com)
//   SMTP_PASS     a palavra-passe de aplicação (NÃO a palavra-passe normal da conta)
//   SMTP_HOST     por defeito smtp.gmail.com
//   SMTP_PORT     por defeito 465 (no Render gratuito as portas 25, 465 e 587 estão bloqueadas: usar a 26, se o servidor a tiver)
//   SMTP_NOME     nome mostrado a quem recebe (por defeito, o nome do utilizador)
//   SMTP_TESTE    "json": não envia nada, só monta a mensagem (para testes)

const { randomUUID } = require('crypto');
const nodemailer = require('nodemailer');
const MailComposer = require('nodemailer/lib/mail-composer');
const sanitizeHtml = require('sanitize-html');

const configurado = () => !!(process.env.SMTP_TESTE === 'json' || (process.env.SMTP_USER && process.env.SMTP_PASS));

// Porta 465: TLS desde o início. Outras portas (587, 26...): começam em claro e TÊM de passar a TLS antes de enviar a palavra-passe.
// Prazos curtos: se o servidor de email não responder, o utilizador sabe em segundos (em vez de esperar minutos).
function opcoesTransporte() {
    const porta = parseInt(process.env.SMTP_PORT, 10) || 465;
    return {
        host: process.env.SMTP_HOST || 'smtp.gmail.com', port: porta, secure: porta === 465, requireTLS: porta !== 465,
        connectionTimeout: 15000, greetingTimeout: 15000, socketTimeout: 45000,
        auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
    };
}

// Que falha foi? SMTP_AUTH: credenciais recusadas. SMTP_REDE: nem se chegou a ligar (nada foi enviado).
// SMTP_ENVIO: falhou a meio (convém confirmar antes de repetir).
function classificarErro(e) {
    if (e?.code === 'EAUTH') return 'SMTP_AUTH';
    if (e?.command === 'CONN' || ['EDNS', 'ECONNECTION', 'ECONNREFUSED', 'ETLS'].includes(e?.code)) return 'SMTP_REDE';
    return 'SMTP_ENVIO';
}

let transporte = null;
function obterTransporte() {
    if (!transporte) {
        transporte = process.env.SMTP_TESTE === 'json'
            ? nodemailer.createTransport({ jsonTransport: true })
            : nodemailer.createTransport(opcoesTransporte());
    }
    return transporte;
}

// Limpa cabeçalhos: uma quebra de linha num assunto permitiria injetar cabeçalhos extra (injeção de cabeçalhos de email)
const QUEBRAS = new RegExp('[\r\n' + String.fromCharCode(0x2028) + String.fromCharCode(0x2029) + ']+', 'g');
const umaLinha = (t) => String(t || '').replace(QUEBRAS, ' ').trim();
// ---------- formatação do texto ----------
// O editor da plataforma devolve HTML escrito por um browser, ou seja, não é de confiança. Antes de qualquer envio, o HTML
// passa por uma lista branca: só ficam parágrafos, negrito, itálico, sublinhado, listas e ligações http(s) ou mailto.
// Scripts, estilos, imagens, atributos de eventos (onclick...) e ligações "javascript:" desaparecem.
const TAGS_PERMITIDAS = ['p', 'br', 'strong', 'em', 'u', 'ul', 'ol', 'li', 'a'];

// Imagens (só na assinatura, e só quando se pede): apenas PNG, JPEG ou GIF EMBUTIDAS em base64 (nunca endereços externos, que
// serviriam para seguir quem abre o email), com tamanho limitado. SVG fica de fora (pode levar scripts).
const IMAGEM_EMBUTIDA = /^data:image\/(png|jpe?g|gif);base64,[A-Za-z0-9+/]+={0,2}$/i;
const MAX_IMAGEM = 200000;          // caracteres base64 por imagem (cerca de 150 KB)
const MAX_IMAGENS = 3;
const MAX_HTML = 30000, MAX_HTML_COM_IMAGENS = 700000;

function sanitizar(html, { imagens = false } = {}) {
    let n = 0;
    return sanitizeHtml(String(html || '').slice(0, imagens ? MAX_HTML_COM_IMAGENS : MAX_HTML), {
        // na assinatura (imagens: true) também se permite uma tabela simples, que é como se põe a imagem ao lado do texto
        allowedTags: imagens ? [...TAGS_PERMITIDAS, 'img', 'table', 'tbody', 'tr', 'td'] : TAGS_PERMITIDAS,
        allowedAttributes: { a: ['href', 'rel'], img: ['src', 'alt', 'width', 'height'], table: ['border', 'cellpadding', 'cellspacing'], td: ['valign'] },
        allowedSchemes: ['http', 'https', 'mailto'],
        allowedSchemesByTag: { img: ['data'] },
        allowProtocolRelative: false,
        nonTextTags: ['script', 'style', 'textarea', 'option', 'noscript'],
        transformTags: {                                                    // o browser usa <b>, <i> e <div>: normalizamos
            b: 'strong', i: 'em', div: 'p',
            a: sanitizeHtml.simpleTransform('a', { rel: 'noopener noreferrer' }),
            table: () => ({ tagName: 'table', attribs: { border: '0', cellpadding: '6', cellspacing: '0' } }),       // valores fixos: nada vindo do browser
            td: (tag, a) => ({ tagName: 'td', attribs: { valign: ['top', 'middle', 'bottom'].includes(a.valign) ? a.valign : 'middle' } }),
            img: (tag, a) => {
                const src = String(a.src || '');
                const dim = (v) => { const x = parseInt(v, 10); return x > 0 && x <= 800 ? String(x) : undefined; };
                const bom = IMAGEM_EMBUTIDA.test(src) && src.length <= MAX_IMAGEM && ++n <= MAX_IMAGENS;
                return { tagName: 'img', attribs: bom ? { src, alt: String(a.alt || '').slice(0, 100), ...(dim(a.width) && { width: dim(a.width) }), ...(dim(a.height) && { height: dim(a.height) }) } : {} };
            }
        },
        exclusiveFilter: (f) => f.tag === 'img' && !f.attribs.src                     // imagem inválida, externa ou a mais: desaparece
    }).trim();
}

// Passa as imagens embutidas para anexos "inline" (cid:), que é como o Gmail e o Outlook as mostram bem
function imagensParaAnexos(html) {
    const anexos = [];
    const novo = html.replace(/<img\b[^>]*?\ssrc="(data:image\/(png|jpe?g|gif);base64,[A-Za-z0-9+/=]+)"[^>]*>/gi, (tag, src, tipo) => {
        const cid = `assinatura${anexos.length + 1}@nonstop`;
        const ext = tipo.toLowerCase().replace('jpeg', 'jpg');
        anexos.push({ filename: `imagem${anexos.length + 1}.${ext}`, content: Buffer.from(src.slice(src.indexOf(',') + 1), 'base64'), cid, contentType: `image/${ext === 'jpg' ? 'jpeg' : ext}`, contentDisposition: 'inline' });
        return tag.replace(src, `cid:${cid}`);
    });
    return { html: novo, anexos };
}

const ENTIDADES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'", '&nbsp;': ' ' };

// Versão em texto simples de um HTML já limpo (vai junto no email, para clientes e filtros que não usam HTML)
function htmlParaTexto(html) {
    return String(html || '')
        .replace(/<a [^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/gi, (_, href, texto) => {
            const t = texto.replace(/<[^>]*>/g, '');
            return !href || t.includes(href.replace(/^mailto:/i, '')) ? t : `${t} (${href})`;
        })
        .replace(/<br\s*\/?>/gi, '\n').replace(/<\/(td|tr)>/gi, '\n').replace(/<\/p>/gi, '\n\n').replace(/<li[^>]*>/gi, '- ').replace(/<\/li>/gi, '\n').replace(/<\/(ul|ol)>/gi, '\n')
        .replace(/<[^>]+>/g, '')
        .replace(/&(?:amp|lt|gt|quot|#39|nbsp);/g, (e) => ENTIDADES[e])
        .replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
}

const envolver = (html) => `<div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;line-height:1.55;color:#1f2937">${html}</div>`;

// Monta a mensagem (função pura, testável sem enviar nada).
// Com "html": envia HTML limpo + a versão em texto simples (multipart). Sem "html": só texto simples.
function montarMensagem({ para, assunto, corpo, html, modelo, nomeRemetente, respostaPara }) {
    const remetente = process.env.SMTP_USER || 'teste@exemplo.com';
    const nome = umaLinha(process.env.SMTP_NOME || nomeRemetente || 'Non Stop Versatility').replace(/["<>]/g, '');
    const limpo = html ? sanitizar(html, { imagens: true }) : '';
    const { html: comCid, anexos } = limpo ? imagensParaAnexos(limpo) : { html: '', anexos: [] };
    return {
        from: `"${nome}" <${remetente}>`,
        to: umaLinha(para),
        subject: umaLinha(assunto).slice(0, 150),
        // "modelo" é um email desenhado no próprio servidor (ex.: o diagnóstico): vai tal como está. Nunca passar aqui HTML vindo de fora.
        text: modelo ? modelo.texto : limpo ? htmlParaTexto(limpo) : String(corpo || ''),
        html: modelo ? modelo.html : limpo ? envolver(comCid) : undefined,
        attachments: modelo ? modelo.anexos : anexos.length ? anexos : undefined,
        replyTo: respostaPara ? umaLinha(respostaPara) : undefined,
        headers: { 'List-Unsubscribe': `<mailto:${remetente}?subject=remove>` }    // pedido de remoção em um clique
    };
}

// ---------- cópia na pasta «Enviados» ----------
// O envio por SMTP não guarda nada na caixa: põe-se uma cópia em «Enviados» por IMAP, para se ver no webmail o que saiu pelo painel.
// O Gmail já o faz sozinho (guardar outra daria duplicados). EMAIL_COPIA_ENVIADOS=0 desliga.
function caixaParaCopia() {
    const e = process.env;
    if (e.SMTP_TESTE === 'json' || e.EMAIL_COPIA_ENVIADOS === '0' || !e.IMAP_HOST || /gmail\.com$/i.test(e.IMAP_HOST) || !e.SMTP_USER || !e.SMTP_PASS) return null;
    return { host: e.IMAP_HOST, port: parseInt(e.IMAP_PORT, 10) || 993, secure: true, auth: { user: e.SMTP_USER, pass: e.SMTP_PASS } };
}

const ligarImap = (caixa) => { const { ImapFlow } = require('imapflow'); return new ImapFlow({ ...caixa, logger: false, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 20000 }); };

// Devolve true (guardada), false (falhou) ou null (não se aplica). Nunca lança erro: a mensagem já foi enviada.
// "ligar" é opcional e serve para os testes.
async function guardarCopia(mensagem, { ligar = ligarImap } = {}) {
    const caixa = caixaParaCopia();
    if (!caixa) return null;
    let cliente = null;
    try {
        const original = await new MailComposer(mensagem).compile().build();
        cliente = ligar(caixa);
        cliente.on?.('error', () => { /* o erro chega pela operação em curso */ });
        await cliente.connect();
        const pastas = await cliente.list();
        const pasta = pastas.find((p) => p.specialUse === '\\Sent') || pastas.find((p) => /^(inbox[./])?(sent|enviados)$/i.test(p.path));
        if (!pasta) throw new Error('não há pasta de enviados');
        await cliente.append(pasta.path, original, ['\\Seen'], mensagem.date);
        return true;
    } catch (e) {
        console.error('Cópia em Enviados:', String(e.message).slice(0, 200));
        return false;
    } finally { await cliente?.logout().catch(() => {}); }
}

async function enviar(dados) {
    if (!configurado()) throw new Error('O envio direto não está configurado (faltam SMTP_USER e SMTP_PASS no .env).');
    const mensagem = montarMensagem(dados);
    // identificador e data fixados aqui: a cópia em «Enviados» tem de ser a mesma mensagem que o cliente recebe
    mensagem.messageId = `<${randomUUID()}@${(process.env.SMTP_USER || '').split('@')[1] || 'nonstop'}>`.toLowerCase();
    mensagem.date = new Date();
    let r;
    try { r = await obterTransporte().sendMail(mensagem); }
    catch (e) { throw Object.assign(new Error(`Falha no envio (SMTP ${process.env.SMTP_HOST || 'smtp.gmail.com'}:${process.env.SMTP_PORT || 465}): ${e.message}`), { codigo: classificarErro(e) }); }
    return { id: r.messageId || mensagem.messageId, mensagem, copia: await guardarCopia(mensagem) };
}

module.exports = { guardarCopia, opcoesTransporte, classificarErro, configurado, montarMensagem, enviar, umaLinha, sanitizar, htmlParaTexto, imagensParaAnexos };
