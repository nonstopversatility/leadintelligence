// Filtros, inclinação 3D e visor da galeria
const cartoes = [...document.querySelectorAll('.trabalho3d')];
const filtros = document.querySelectorAll('.filtros button');
const visor = document.querySelector('.visor');
let atual = 0;

filtros.forEach((botao) => botao.addEventListener('click', () => {
  filtros.forEach((b) => b.setAttribute('aria-pressed', b === botao));
  const f = botao.dataset.filtro;
  cartoes.forEach((c) => {
    c.hidden = f !== 'todos' && c.dataset.cat !== f;
    if (!c.hidden) c.classList.add('visto');
  });
}));

const visiveis = () => cartoes.filter((c) => !c.hidden);

function mostrar(i) {
  const lista = visiveis();
  atual = (i + lista.length) % lista.length;
  const cartao = lista[atual];
  const img = visor.querySelector('img');
  img.src = cartao.querySelector('img').src.replace('resize=800x600', 'resize=1600x1200');
  img.alt = cartao.querySelector('img').alt;
  visor.querySelector('b').textContent = img.alt;
  visor.querySelector('a').href = cartao.href;
}

cartoes.forEach((cartao) => {
  cartao.addEventListener('click', (e) => {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    mostrar(visiveis().indexOf(cartao));
    visor.showModal();
  });
  cartao.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const r = cartao.getBoundingClientRect();
    cartao.style.setProperty('--ry', `${((e.clientX - r.left) / r.width - 0.5) * 10}deg`);
    cartao.style.setProperty('--rx', `${(0.5 - (e.clientY - r.top) / r.height) * 10}deg`);
  });
  cartao.addEventListener('pointerleave', () => {
    cartao.style.removeProperty('--rx');
    cartao.style.removeProperty('--ry');
  });
});

visor.querySelector('.visor__fechar').addEventListener('click', () => visor.close());
visor.querySelector('.visor__anterior').addEventListener('click', () => mostrar(atual - 1));
visor.querySelector('.visor__seguinte').addEventListener('click', () => mostrar(atual + 1));
visor.addEventListener('keydown', (e) => {
  if (e.key === 'ArrowLeft') mostrar(atual - 1);
  if (e.key === 'ArrowRight') mostrar(atual + 1);
});
