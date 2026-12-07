// Formulário "Fale Connosco" do site público. A mensagem segue por email para a equipa.
// Não há resposta automática ao visitante: assim ninguém usa o formulário para enviar emails a terceiros.
const express = require('express');
const rateLimit = require('express-rate-limit');
const email = require('./services/email.service');

const ASSUNTOS = ['Informação geral', 'Branding', 'Redes sociais', 'Websites', 'Pitch deck', 'Marketing de influência'];

// Devolve { erro } ou os dados limpos
function validar(corpo) {
    const texto = (v, max) => String(v ?? '').trim().slice(0, max);
    const nome = email.umaLinha(texto(corpo?.nome, 80));
    const de = texto(corpo?.email, 120);
    const telefone = email.umaLinha(texto(corpo?.telefone, 30));
    const assunto = ASSUNTOS.includes(corpo?.assunto) ? corpo.assunto : 'Informação geral';
    const mensagem = texto(corpo?.mensagem, 3000);
    if (nome.length < 2) return { erro: 'Escreva o seu nome.' };
    if (!/^[^\s@<>,;"]+@[^\s@<>,;"]+\.[a-z]{2,}$/i.test(de)) return { erro: 'Escreva um email válido.' };
    if (mensagem.length < 5) return { erro: 'Escreva a sua mensagem.' };
    return { nome, email: de, telefone, assunto, mensagem };
}

const router = express.Router();
const limite = rateLimit({
    windowMs: 60 * 60 * 1000, limit: 5, standardHeaders: 'draft-7', legacyHeaders: false,
    message: { erro: 'Enviou muitas mensagens seguidas. Tente de novo daqui a uma hora ou fale connosco pelo WhatsApp.' }
});

router.post('/', limite, async (req, res) => {
    if (req.body?.website) return res.json({ ok: true });      // campo escondido: só os robôs o preenchem
    const pedido = validar(req.body);
    if (pedido.erro) return res.status(400).json({ erro: pedido.erro });
    const equipa = process.env.CONTACTO_EMAIL_EQUIPA || process.env.DIAGNOSTICO_EMAIL_EQUIPA || process.env.SMTP_USER;
    const indisponivel = 'Não foi possível enviar agora. Escreva-nos para info@nonstop-versatility.pt ou pelo WhatsApp.';
    if (!email.configurado() || !equipa) return res.status(503).json({ erro: indisponivel });
    try {
        await email.enviar({
            para: equipa, respostaPara: pedido.email,
            assunto: `Contacto pelo site: ${pedido.assunto} (${pedido.nome})`,
            corpo: `Nome: ${pedido.nome}\nEmail: ${pedido.email}\nTelefone: ${pedido.telefone || '-'}\nAssunto: ${pedido.assunto}\n\n${pedido.mensagem}`
        });
    } catch (e) {
        console.error('Contacto (email):', String(e.message).slice(0, 200));
        return res.status(502).json({ erro: indisponivel });
    }
    res.json({ ok: true });
});

module.exports = router;
module.exports.validar = validar;
