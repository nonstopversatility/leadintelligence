// Línguas do site: português (original), espanhol e inglês.
// O texto das páginas continua escrito em português; as traduções estão em i18n-textos.js, com a frase portuguesa como chave.
// Para mudar uma frase no HTML, mudar também a chave correspondente (senão essa frase aparece em português).
(() => {
  const LINGUAS = { pt: 'pt-PT', es: 'es', en: 'en' };
  const guardada = () => { try { return localStorage.getItem('nonstop-lingua'); } catch { return null; } };
  const pedida = new URLSearchParams(location.search).get('lang');
  const lingua = [pedida, guardada()].find((l) => Object.hasOwn(LINGUAS, l ?? '')) || 'pt';
  const guardar = (l) => { try { localStorage.setItem('nonstop-lingua', l); } catch { /* sem armazenamento */ } };
  if (pedida === lingua) guardar(lingua);

  const coluna = lingua === 'es' ? 0 : 1;
  const textos = lingua === 'pt' ? {} : window.TEXTOS || {};
  const limpar = (s) => s.replace(/\s+/g, ' ').trim();
  const traducao = (s) => (Object.hasOwn(textos, s) ? textos[s][coluna] : null);

  // t('Faltam {n} respostas.', { n: 2 }) para as frases montadas em JavaScript
  window.t = (frase, valores = {}) => (traducao(frase) ?? frase).replace(/\{(\w+)\}/g, (_, k) => valores[k] ?? '');
  window.LINGUA = lingua;
  document.documentElement.lang = LINGUAS[lingua];

  document.querySelectorAll('.linguas button').forEach((botao) => {
    botao.setAttribute('aria-pressed', botao.dataset.lingua === lingua);
    botao.addEventListener('click', () => {
      if (botao.dataset.lingua === lingua) return;
      guardar(botao.dataset.lingua);
      const url = new URL(location.href);
      url.searchParams.delete('lang');
      history.replaceState(null, '', url);
      location.reload();
    });
  });
  if (lingua === 'pt') return;

  const ATRIBUTOS = ['alt', 'title', 'aria-label', 'placeholder'];
  function texto(no) {
    if (no.parentElement?.closest('script, style, textarea, [translate="no"]')) return;
    const nova = traducao(limpar(no.nodeValue));
    if (nova == null) return;
    const [, antes, depois] = no.nodeValue.match(/^(\s*)[\s\S]*?(\s*)$/);
    const final = antes + nova + depois;
    if (final !== no.nodeValue) no.nodeValue = final;
  }
  function atributos(el) {
    const nomes = el.matches('meta[name="description"]') ? ['content'] : ATRIBUTOS;
    nomes.forEach((a) => {
      const nova = el.hasAttribute(a) ? traducao(limpar(el.getAttribute(a))) : null;
      if (nova != null && nova !== el.getAttribute(a)) el.setAttribute(a, nova);
    });
  }
  function percorrer(raiz) {
    if (raiz.nodeType === Node.TEXT_NODE) return texto(raiz);
    if (raiz.nodeType !== Node.ELEMENT_NODE) return;
    atributos(raiz);
    raiz.querySelectorAll('*').forEach(atributos);
    const nos = document.createTreeWalker(raiz, NodeFilter.SHOW_TEXT);
    while (nos.nextNode()) texto(nos.currentNode);
  }
  percorrer(document.documentElement);

  // o que o JavaScript acrescenta ou muda depois (aviso de cookies, perguntas do diagnóstico...)
  new MutationObserver((mudancas) => mudancas.forEach((m) => {
    if (m.type === 'childList') m.addedNodes.forEach(percorrer);
    else if (m.type === 'characterData') texto(m.target);
    else atributos(m.target);
  })).observe(document.body, { subtree: true, childList: true, characterData: true, attributeFilter: ATRIBUTOS });
})();
