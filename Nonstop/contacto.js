// Página "Fale Connosco": escolher entre formulário, WhatsApp e reunião
const separadores = [...document.querySelectorAll('.escolha [role="tab"]')];

function escolher(id, guardar = true) {
  if (!separadores.some((s) => s.getAttribute('aria-controls') === id)) return;
  separadores.forEach((s) => {
    const ativo = s.getAttribute('aria-controls') === id;
    s.setAttribute('aria-selected', ativo);
    s.tabIndex = ativo ? 0 : -1;
    document.getElementById(s.getAttribute('aria-controls')).hidden = !ativo;
  });
  if (guardar) history.replaceState(null, '', `#${id}`);   // permite enviar a ligação já na opção certa
}

separadores.forEach((s, i) => {
  s.addEventListener('click', () => escolher(s.getAttribute('aria-controls')));
  s.addEventListener('keydown', (e) => {
    const passo = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (!passo) return;
    const outro = separadores[(i + passo + separadores.length) % separadores.length];
    outro.focus();
    outro.click();
  });
});
escolher(location.hash.slice(1), false);
addEventListener('hashchange', () => escolher(location.hash.slice(1), false));

// WhatsApp: o tema escolhido já vai escrito na mensagem, na língua do visitante
const ligarWhatsApp = (texto) => { document.querySelector('.conversa__abrir').href = `https://wa.me/351936514919?text=${encodeURIComponent(texto)}`; };
ligarWhatsApp(t('Olá! Gostava de falar convosco.'));
const temas = [...document.querySelectorAll('.temas button')];
temas.forEach((tema) => tema.addEventListener('click', () => {
  temas.forEach((t) => t.setAttribute('aria-pressed', t === tema));
  const texto = t('Olá! Gostava de saber mais sobre {tema}.', { tema: tema.textContent.toLowerCase() });
  document.querySelector('.balao--meu').textContent = texto;
  ligarWhatsApp(texto);
}));

// Formulário
const formulario = document.querySelector('.formulario');
const estado = formulario.querySelector('.formulario__estado');
const enviado = document.querySelector('.enviado');

formulario.addEventListener('submit', async (e) => {
  e.preventDefault();
  if (!formulario.checkValidity()) {
    estado.textContent = 'Preencha o nome, um email válido e a mensagem.';
    formulario.querySelector(':invalid').focus();
    return;
  }
  const botao = formulario.querySelector('[type="submit"]');
  const dados = Object.fromEntries(new FormData(formulario));
  estado.textContent = '';
  botao.disabled = true;
  botao.textContent = 'A enviar...';
  try {
    const resposta = await fetch('/api/contacto', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(dados) });
    const corpo = await resposta.json().catch(() => ({}));
    if (!resposta.ok || !corpo.ok) throw new Error(corpo.erro || '');
    enviado.querySelector('strong').textContent = dados.email;
    formulario.reset();
    formulario.hidden = true;
    enviado.hidden = false;
    enviado.focus();
  } catch (erro) {
    estado.textContent = erro.message && !(erro instanceof TypeError)
      ? erro.message
      : 'Não foi possível enviar agora. Escreva-nos para info@nonstop-versatility.pt ou pelo WhatsApp.';
  } finally {
    botao.disabled = false;
    botao.textContent = 'Enviar mensagem';
  }
});

enviado.querySelector('button').addEventListener('click', () => {
  enviado.hidden = true;
  formulario.hidden = false;
});
