// Página de serviços: as cenas 3D inclinam-se a acompanhar o rato
if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
  document.querySelectorAll('.cena').forEach((cena) => {
    const objeto = cena.querySelector('.cena__tilt');
    cena.addEventListener('pointermove', (e) => {
      const caixa = cena.getBoundingClientRect();
      const x = (e.clientX - caixa.left) / caixa.width - 0.5;
      const y = (e.clientY - caixa.top) / caixa.height - 0.5;
      objeto.style.setProperty('--ry', `${(x * 28).toFixed(1)}deg`);
      objeto.style.setProperty('--rx', `${(y * -22).toFixed(1)}deg`);
    });
    cena.addEventListener('pointerleave', () => {
      objeto.style.removeProperty('--rx');
      objeto.style.removeProperty('--ry');
    });
  });
}
