// Diagnóstico gratuito: passos, pedido ao servidor e relatório.
// Tudo o que vem do servidor entra na página como texto (textContent), nunca como HTML.
const assistente = document.querySelector('.assistente');
const passos = [...assistente.querySelectorAll('.passo')];
const aviso = assistente.querySelector('.aviso');
const analise = document.querySelector('.analise');
const relatorio = document.querySelector('.relatorio');
const NOMES = { branding: 'Branding', redes: 'Redes sociais', web: 'Website', pitch: 'Pitch deck', influencia: 'Influência' };
let actual = 0;
let perguntas = null;
let idRelatorio = null;

const el = (tag, texto, classe) => {
  const e = document.createElement(tag);
  if (texto != null) e.textContent = texto;
  if (classe) e.className = classe;
  return e;
};
const escolhidos = () => [...assistente.querySelectorAll('[name=servicos]:checked')].map((c) => c.value);
const avisar = (texto) => { aviso.textContent = texto || ''; aviso.hidden = !texto; };

async function pedir(url, corpo) {
  let r;
  try {
    r = await fetch(url, corpo && { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) });
  } catch { throw new Error('Sem ligação ao servidor. Tente de novo.'); }
  const dados = await r.json().catch(() => null);
  if (!r.ok || !dados) throw new Error(dados?.erro || 'O diagnóstico está indisponível neste momento.');
  return dados;
}

function irPara(n) {
  actual = n;
  passos.forEach((p, i) => { p.hidden = i !== n; });
  assistente.querySelector('.progresso i').style.width = `${((n + 1) / passos.length) * 100}%`;
  avisar('');
}

function desenharPerguntas() {
  const zona = assistente.querySelector('.perguntas');
  const antes = new Set([...zona.querySelectorAll('input:checked')].map((i) => `${i.name}=${i.value}`));
  zona.replaceChildren(...escolhidos().map((s) => {
    const grupo = el('div', null, 'grupo-p');
    grupo.append(el('h3', NOMES[s]));
    perguntas[s].forEach(([texto], i) => {
      const linha = el('div', null, 'pergunta-d');
      const opcoes = el('div', null, 'respostas');
      opcoes.setAttribute('role', 'radiogroup');
      opcoes.setAttribute('aria-label', texto);
      [['sim', 'Sim'], ['parte', 'Em parte'], ['nao', 'Não']].forEach(([valor, nome]) => {
        const rotulo = el('label');
        const input = el('input');
        Object.assign(input, { type: 'radio', name: `${s}-${i}`, value: valor, checked: antes.has(`${s}-${i}=${valor}`) });
        rotulo.append(input, el('span', nome));
        opcoes.append(rotulo);
      });
      linha.append(el('span', texto), opcoes);
      grupo.append(linha);
    });
    return grupo;
  }));
}

async function seguinte() {
  const f = assistente.elements;
  if (actual === 0 && !f.website.value.trim() && !f.marca.value.trim()) return avisar('Indique o website ou o nome da marca.');
  if (actual === 1) {
    if (!escolhidos().length) return avisar('Escolha pelo menos um serviço.');
    try { perguntas ||= await pedir('/api/diagnostico/perguntas'); } catch (e) { return avisar(e.message); }
    desenharPerguntas();
  }
  irPara(actual + 1);
}

assistente.querySelectorAll('[data-seguinte]').forEach((b) => b.addEventListener('click', seguinte));
assistente.querySelectorAll('[data-anterior]').forEach((b) => b.addEventListener('click', () => irPara(actual - 1)));

assistente.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (actual < passos.length - 1) return seguinte();       // tecla Enter nos primeiros passos
  const f = assistente.elements;
  const servicos = escolhidos();
  const respostas = Object.fromEntries(servicos.map((s) => [s, perguntas[s].map((_, i) => f[`${s}-${i}`].value)]));
  const total = servicos.length * 3;
  const dadas = Object.values(respostas).flat().filter(Boolean).length;
  if (dadas < total) return avisar(t('Faltam {n} respostas.', { n: total - dadas }));

  assistente.hidden = true;
  analise.hidden = false;
  analise.scrollIntoView({ block: 'center' });
  const fases = f.website.value.trim()
    ? ['A abrir o website…', 'A ver o que o Google lê…', 'A ver o que a IA consegue ler…', 'A procurar ferramentas de medição…', 'A escrever o diagnóstico…']
    : ['A analisar as respostas…', 'A escrever o diagnóstico…'];
  let n = 0;
  const fase = analise.querySelector('.analise__fase');
  fase.textContent = fases[0];
  const relogio = setInterval(() => { n = Math.min(n + 1, fases.length - 1); fase.textContent = fases[n]; }, 2200);

  try {
    const dados = await pedir('/api/diagnostico', { website: f.website.value, marca: f.marca.value, servicos, respostas, lingua: LINGUA });
    mostrar(dados);
  } catch (erro) {
    assistente.hidden = false;
    avisar(erro.message);
  } finally {
    clearInterval(relogio);
    analise.hidden = true;
  }
});

function mostrar(d) {
  idRelatorio = d.id;
  confirmar('');
  const q = (s) => relatorio.querySelector(s);
  q('.r-marca').textContent = [d.marca, d.dominio !== d.marca && d.dominio].filter(Boolean).join(' · ');
  q('.r-titulo').textContent = d.titulo;
  q('.r-resumo').textContent = d.resumo;
  q('.r-aviso').textContent = d.avisoSite || '';
  q('.r-aviso').hidden = !d.avisoSite;

  q('.areas').replaceChildren(...d.areas.map((a) => {
    const c = el('div', null, 'area');
    const barra = el('i');
    barra.style.setProperty('--n', `${a.nota}%`);
    c.append(el('span', a.nome), el('b', String(a.nota)), barra);
    return c;
  }));

  q('.b-medido').hidden = !d.verificacoes.length;
  q('.medido').replaceChildren(...d.verificacoes.map((v) => {
    const li = el('li', null, v.ok ? '' : 'falta');
    li.append(el('b', v.nome), el('span', v.achado));
    return li;
  }));

  q('.b-accoes').hidden = !d.accoes.length;
  q('.accoes').replaceChildren(...d.accoes.map((a) => {
    const li = el('li');
    const corpo = el('div');
    const etiquetas = el('div', null, 'etiquetas');
    etiquetas.append(el('span', `Impacto ${a.impacto}`, a.impacto === 'alto' ? 'alto' : ''), el('span', a.servicoNome));
    corpo.append(el('b', a.titulo), el('p', a.porque), etiquetas);
    li.append(corpo);
    return li;
  }));

  q('.b-ideias').hidden = !d.ideias.length;
  q('.ideias').replaceChildren(...d.ideias.map((i) => {
    const c = el('article', null, 'ideia');
    c.append(el('b', i.titulo), el('p', i.texto));
    return c;
  }));

  q('.precos').replaceChildren(...d.precos.map((p) => {
    const li = el('li');
    const nome = el('div');
    nome.append(el('b', p.nome), el('small', p.nota));
    li.append(nome, el('strong', p.preco ? t('A partir de {preco} ${unidade}', { preco: p.preco, unidade: p.unidade }) : 'Sob consulta'));
    return li;
  }));
  q('.total').textContent = d.mensal ? t('Serviços mensais escolhidos: a partir de {n} $/mês.', { n: d.mensal }) : '';

  relatorio.hidden = false;
  document.querySelector('.capa-d').hidden = true;
  window.scrollTo({ top: 0 });
  relatorio.focus({ preventScroll: true });

  // o anel enche até à nota
  const anel = q('.anel');
  anel.hidden = d.nota == null;
  const inicio = performance.now();
  const encher = (agora) => {
    const t = Math.min((agora - inicio) / 1100, 1);
    const valor = Math.round((d.nota || 0) * (1 - (1 - t) ** 3));
    anel.style.setProperty('--n', valor);
    anel.querySelector('b').textContent = valor;
    if (t < 1) requestAnimationFrame(encher);
  };
  requestAnimationFrame(encher);
}

const enviar = relatorio.querySelector('.enviar__form');
const estado = relatorio.querySelector('.enviar__estado');
const textoLegal = estado.innerHTML;       // texto fixo da própria página
const enviado = relatorio.querySelector('.enviado');
const cartaoEmail = relatorio.querySelector('.enviar');

// Troca o formulário pela confirmação (ou volta ao formulário)
function confirmar(email) {
  cartaoEmail.classList.toggle('enviar--feito', !!email);
  enviado.hidden = !email;
  enviado.querySelector('.enviado__email').textContent = email || '';
  estado.innerHTML = textoLegal;
  estado.classList.remove('enviar__erro');
}
enviado.querySelector('.enviado__outro').addEventListener('click', () => {
  confirmar('');
  enviar.elements.email.focus();
});
enviar.addEventListener('submit', async (e) => {
  e.preventDefault();
  const botao = enviar.querySelector('button');
  const email = enviar.elements.email.value.trim();
  botao.disabled = true;
  botao.textContent = 'A enviar…';
  estado.classList.remove('enviar__erro');
  try {
    await pedir(`/api/diagnostico/${encodeURIComponent(idRelatorio)}/email`, { email });
    enviar.reset();
    confirmar(email);
    enviado.focus({ preventScroll: true });
    enviado.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
  } catch (erro) {
    estado.textContent = erro.message;
    estado.classList.add('enviar__erro');
  } finally {
    botao.disabled = false;
    botao.textContent = 'Enviar relatório';
  }
});

relatorio.querySelector('.recomecar').addEventListener('click', () => {
  assistente.reset();
  enviar.reset();
  relatorio.hidden = true;
  assistente.hidden = false;
  document.querySelector('.capa-d').hidden = false;
  irPara(0);
  window.scrollTo({ top: 0 });
});

// A agenda 3D inclina-se na direção do rato
const custos = relatorio.querySelector('.custos');
const agenda = custos.querySelector('.agenda3d');
custos.addEventListener('pointermove', (e) => {
  if (e.pointerType !== 'mouse') return;
  const r = custos.getBoundingClientRect();
  agenda.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.7) * 18}deg`);
  agenda.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 14}deg`);
});
custos.addEventListener('pointerleave', () => {
  agenda.style.removeProperty('--rx');
  agenda.style.removeProperty('--ry');
});
