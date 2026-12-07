// Aviso de cookies: um só para todo o site. A escolha fica guardada e vale para todas as páginas,
// incluindo o calendário de reuniões (do Google), que só é carregado depois de o visitante aceitar.
(() => {
  const CHAVE = 'nonstop-cookies';
  const ler = () => { try { return localStorage.getItem(CHAVE); } catch { return null; } };
  let escolha = ler();

  const calendarios = [...document.querySelectorAll('iframe[data-src]')].map((iframe) => {
    const bloqueio = document.createElement('div');
    bloqueio.className = 'agenda__bloqueio';
    bloqueio.innerHTML = `<strong>Calendário de reuniões</strong>
      <p>O calendário aparece aqui depois de aceitar os cookies do site.</p>
      <button type="button">Ver o aviso de cookies</button>`;
    bloqueio.querySelector('button').addEventListener('click', () => abrirAviso());
    iframe.before(bloqueio);
    return { iframe, bloqueio };
  });

  const aviso = document.createElement('section');
  aviso.className = 'cookies';
  aviso.setAttribute('aria-label', 'Aviso de cookies');
  aviso.innerHTML = `<div class="cookies__texto"><strong>Este site usa cookies</strong>
      <p>A sua escolha vale para todo o site, incluindo o calendário de reuniões. <a href="privacidade.html#p8">Ler sobre cookies</a></p></div>
    <div class="cookies__botoes"><button type="button" data-escolha="recusados">Recusar</button><button type="button" data-escolha="aceites">Aceitar</button></div>`;
  aviso.querySelectorAll('button').forEach((b) => b.addEventListener('click', () => decidir(b.dataset.escolha)));
  document.body.append(aviso);

  function aplicar() {
    const aceites = escolha === 'aceites';
    calendarios.forEach(({ iframe, bloqueio }) => {
      iframe.hidden = !aceites;
      bloqueio.hidden = aceites;
      if (aceites && iframe.getAttribute('src') !== iframe.dataset.src) iframe.src = iframe.dataset.src;
      else if (!aceites && iframe.hasAttribute('src')) iframe.src = 'about:blank';
    });
    aviso.hidden = escolha === 'aceites' || escolha === 'recusados';
  }

  function abrirAviso() {
    aviso.hidden = false;
    aviso.querySelector('button').focus();
  }

  function decidir(nova) {
    escolha = nova;
    try { localStorage.setItem(CHAVE, nova); } catch { /* sem armazenamento: vale só nesta página */ }
    aplicar();
  }

  // No rodapé, para mudar de ideias a qualquer momento
  const definicoes = document.createElement('button');
  definicoes.type = 'button';
  definicoes.textContent = 'Definições de cookies';
  definicoes.addEventListener('click', () => abrirAviso());
  document.querySelector('.rodape__ligacoes')?.append(definicoes);

  aplicar();
})();
