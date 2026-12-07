// Menu no telemóvel
const menu = document.querySelector('.menu');
const menuBotao = document.querySelector('.menu-botao');

menuBotao.addEventListener('click', () => {
  const aberto = menu.classList.toggle('aberto');
  menuBotao.setAttribute('aria-expanded', aberto);
});

// A seta ao lado de "Início" abre as secções (no computador também abre ao passar o rato)
const grupo = menu.querySelector('.grupo');
const grupoBotao = grupo.querySelector('button');
grupoBotao.addEventListener('click', () => {
  const aberto = grupo.classList.toggle('aberto');
  grupoBotao.setAttribute('aria-expanded', aberto);
});
document.addEventListener('click', (e) => {
  if (grupo.contains(e.target)) return;
  grupo.classList.remove('aberto');
  grupoBotao.setAttribute('aria-expanded', false);
});

function fecharMenus() {
  menu.classList.remove('aberto');
  menuBotao.setAttribute('aria-expanded', false);
  grupo.classList.remove('aberto');
  grupoBotao.setAttribute('aria-expanded', false);
  document.activeElement?.blur();
}

menu.querySelectorAll('a').forEach((a) => a.addEventListener('click', fecharMenus));

if (document.querySelector('.carrossel')) {
  // Diagnóstico: os casos passam sozinhos (o tempo é o da barra de progresso em CSS)
  const carrossel = document.querySelector('.carrossel');
  const diapositivos = document.querySelectorAll('.diapositivo');
  const casos = document.querySelectorAll('.casos button');
  let atual = 0;

  function mostrar(indice) {
    atual = (indice + casos.length) % casos.length;
    diapositivos.forEach((d, i) => d.classList.toggle('ativo', i === atual));
    casos.forEach((c, i) => {
      c.classList.toggle('ativo', i === atual);
      c.setAttribute('aria-pressed', i === atual);
    });
  }

  casos.forEach((caso, i) => caso.addEventListener('click', () => mostrar(i)));
  carrossel.addEventListener('animationend', (e) => {
    if (e.animationName === 'progresso') mostrar(atual + 1);
  });

  // Carregar e segurar (rato ou dedo) pausa, para dar tempo de ler
  const palco = carrossel.querySelector('.palco');
  const largar = () => carrossel.classList.remove('segurado');
  palco.addEventListener('pointerdown', (e) => {
    if (e.button === 0) carrossel.classList.add('segurado');
  });
  ['pointerup', 'pointercancel', 'blur'].forEach((evento) => addEventListener(evento, largar));
  palco.addEventListener('contextmenu', (e) => {
    if (carrossel.classList.contains('segurado')) e.preventDefault(); // toque longo no telemóvel
  });

  // Deslizar com o dedo
  let inicio = null;
  carrossel.addEventListener('touchstart', (e) => { inicio = e.touches[0]; }, { passive: true });
  carrossel.addEventListener('touchend', (e) => {
    if (!inicio) return;
    const x = e.changedTouches[0].clientX - inicio.clientX;
    const y = e.changedTouches[0].clientY - inicio.clientY;
    if (Math.abs(x) > 50 && Math.abs(x) > Math.abs(y)) mostrar(atual + (x < 0 ? 1 : -1));
  }, { passive: true });

  // Só avança enquanto a secção está visível
  new IntersectionObserver(([entrada]) => {
    carrossel.classList.toggle('a-correr', entrada.isIntersecting);
  }, { threshold: 0.35 }).observe(carrossel);
}

// Botão "voltar ao topo"
const subir = document.querySelector('.subir');
addEventListener('scroll', () => subir.classList.toggle('visivel', scrollY > 600), { passive: true });

// Blocos a surgir ao deslizar
if ('IntersectionObserver' in window) {
  document.documentElement.classList.add('js');
  const observador = new IntersectionObserver((entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      entrada.target.classList.add('visto');
      observador.unobserve(entrada.target);
    });
  }, { threshold: 0.12 });
  document.querySelectorAll('.aparece').forEach((el) => observador.observe(el));
}

// Botão 3D: inclina-se na direção do rato
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.botao3d').forEach((botao) => {
    const face = botao.querySelector('.botao3d__face');
    botao.addEventListener('pointermove', (e) => {
      const caixa = botao.getBoundingClientRect();
      const x = (e.clientX - caixa.left) / caixa.width - 0.5;
      const y = (e.clientY - caixa.top) / caixa.height - 0.5;
      face.style.setProperty('--ry', `${(x * 28).toFixed(1)}deg`);
      face.style.setProperty('--rx', `${(y * -30).toFixed(1)}deg`);
    });
    botao.addEventListener('pointerleave', () => {
      face.style.removeProperty('--rx');
      face.style.removeProperty('--ry');
    });
  });
}

// Cena do crescimento: inclina-se a acompanhar o rato
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  const final = document.querySelector('.final');
  const cartaoSubida = final?.querySelector('.subida__cartao');
  if (cartaoSubida) {
    final.addEventListener('pointermove', (e) => {
      const caixa = cartaoSubida.parentElement.getBoundingClientRect();
      const x = (e.clientX - caixa.left - caixa.width / 2) / final.clientWidth;
      const y = (e.clientY - caixa.top - caixa.height / 2) / final.clientHeight;
      cartaoSubida.style.setProperty('--ry', `${(x * 20).toFixed(2)}deg`);
      cartaoSubida.style.setProperty('--rx', `${(y * -14).toFixed(2)}deg`);
    });
    final.addEventListener('pointerleave', () => {
      cartaoSubida.style.removeProperty('--rx');
      cartaoSubida.style.removeProperty('--ry');
    });
  }
}

// A seta "voltar ao topo" sai de cena quando o rodapé aparece, para não tapar as ligações
new IntersectionObserver(([entrada]) => {
  subir.classList.toggle('escondido', entrada.isIntersecting);
}).observe(document.querySelector('.rodape'));

// Só no computador de trabalho: o Live Server (porta 5500) mostra as páginas mas não envia o formulário nem faz o diagnóstico.
// Se o servidor do site (porta 5600) estiver ligado, essas duas páginas passam para lá.
if (['localhost', '127.0.0.1'].includes(location.hostname) && location.port === '5500' && /(contacto|diagnostico)\.html$/.test(location.pathname)) {
  const destino = `http://${location.hostname}:5600/${location.pathname.split('/').pop()}${location.hash}`;
  fetch(destino, { mode: 'no-cors' }).then(() => location.replace(destino)).catch(() => {});
}
