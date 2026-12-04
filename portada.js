/* Portada · fondo fijo (nuestro mostrador vacío) y encima solo las gafas, recortadas a la misma escala y posición.
   Cambian con un fundido cruzado suave y solapado. Un solo temporizador; se para fuera de pantalla y con la pestaña oculta. */
(() => {
  'use strict';
  const SERIE = ['rayban-azul', 'titan-dorada', 'woodys-naranja', 'carrera-aviador', 'noop-ojo-gato', 'serengeti-cristal', 'banana-moon-rosa',
    'william-morris-azul', 'ana-hickmann-sol', 'reflect-carey', 'noop-sol', 'max-co', 'timberland-sol', 'naranja-sol', 'gris-sol'];
  const fondo = document.querySelector('[data-fondo]');
  if (!fondo || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const b = document.createElement('img'); b.className = 'portada__gafas-b'; b.alt = ''; b.width = b.height = 1024; b.decoding = 'async';
  fondo.appendChild(b);
  const capas = [fondo.querySelector('.portada__gafas img'), b];
  const fuente = fondo.querySelector('.portada__gafas source');
  const src = k => innerWidth >= 900 ? `img/gafas/${SERIE[k]}-ancho.webp` : `img/gafas/${SERIE[k]}-1024.webp`;
  const QUIETO = 3400, FUNDIDO = 850;
  let i = 0, visible = true, t = 0, enCurso = false;
  const cargar = k => new Promise(ok => { const im = new Image(); im.onload = im.onerror = () => ok(); im.src = src(k); });

  async function siguiente() {
    if (enCurso) return; enCurso = true;
    const k = (i + 1) % SERIE.length;
    await cargar(k);
    const [actual, otra] = capas[0].classList.contains('es-activa') ? capas : [capas[1], capas[0]];
    if (fuente && fuente.parentNode) { capas[0].src = src(i); fuente.remove(); }
    otra.src = src(k); otra.hidden = false;
    await (otra.decode ? otra.decode().catch(() => {}) : Promise.resolve());
    otra.classList.add('es-activa'); actual.classList.remove('es-activa');
    t = setTimeout(() => { i = k; enCurso = false; cargar((k + 1) % SERIE.length); programar(); }, FUNDIDO);
  }
  function programar() { if (enCurso) return; clearTimeout(t); if (visible && !document.hidden) t = setTimeout(siguiente, QUIETO); }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) programar(); else if (!enCurso) clearTimeout(t); }, { threshold: .2 }).observe(fondo);
  document.addEventListener('visibilitychange', programar);
  cargar(1); programar();
})();
