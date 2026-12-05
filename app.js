/* Centro Óptico Chacel · abierto/cerrado, horario de hoy y «Pide cita» */
(() => {
  'use strict';
  const TEL = '918 04 04 84';
  const CORREO = 'info@centroopticochacel.com';
  const reducido = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ——— horario real (web): L–V 10–14 y 17:30–20:30, S 10–14, D cerrado ——— */
  const TRAMOS = { 1: [[600, 840], [1050, 1230]], 2: [[600, 840], [1050, 1230]], 3: [[600, 840], [1050, 1230]], 4: [[600, 840], [1050, 1230]], 5: [[600, 840], [1050, 1230]], 6: [[600, 840]], 0: [] };
  // festivos nacionales y de Madrid (cerrado): revisar cada año
  const FESTIVOS = ['2026-03-21', '2026-04-02', '2026-04-03', '2026-05-01', '2026-05-02', '2026-06-24', '2026-08-15', '2026-10-12', '2026-11-02', '2026-12-07', '2026-12-08', '2026-12-25',
    '2027-01-01', '2027-01-06', '2027-03-19', '2027-03-25', '2027-03-26', '2027-05-01', '2027-08-16', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25'];
  const isoF = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const DIAS_CORTOS = ['dom', 'lun', 'mar', 'mié', 'jue', 'vie', 'sáb'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const hhmm = m => `${Math.floor(m / 60)}:${String(m % 60).padStart(2, '0')}`;

  // hora de Madrid, la vea quien la vea
  function ahoraMadrid() {
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-GB', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23', weekday: 'short' })
      .formatToParts(new Date()).map(x => [x.type, x.value]));
    const fecha = new Date(+p.year, +p.month - 1, +p.day);
    return { fecha, dia: fecha.getDay(), min: (+p.hour) * 60 + (+p.minute) };
  }

  function estado() {
    const { fecha, dia, min } = ahoraMadrid();
    const hoy = FESTIVOS.includes(isoF(fecha)) ? [] : TRAMOS[dia];
    const abierto = hoy.find(([a, c]) => min >= a && min < c);
    if (abierto) return { abierto: true, texto: `Abierto · hasta las ${hhmm(abierto[1])}` };
    const luego = hoy.find(([a]) => min < a);
    if (luego) return { abierto: false, texto: `Cerrado · abre hoy a las ${hhmm(luego[0])}` };
    for (let k = 1; k <= 7; k++) {
      const d = (dia + k) % 7; const f = new Date(fecha); f.setDate(f.getDate() + k);
      if (TRAMOS[d].length && !FESTIVOS.includes(isoF(f))) return { abierto: false, texto: `Cerrado · abre ${k === 1 ? 'mañana' : 'el ' + DIAS[d]} a las ${hhmm(TRAMOS[d][0][0])}` };
    }
  }

  const est = estado();
  const elEstado = document.querySelector('[data-estado]');
  if (elEstado) {
    elEstado.querySelector('[data-estado-texto]').textContent = est.texto;
    elEstado.classList.toggle('esta-abierto', est.abierto);
    elEstado.hidden = false;
  }
  document.querySelectorAll('[data-estado-copia]').forEach(e => { e.lastElementChild.textContent = est.texto; e.classList.toggle('esta-abierto', est.abierto); e.hidden = false; });
  const hoyFila = [...document.querySelectorAll('.horario tr')].find(tr => tr.dataset.dia.split(' ').includes(String(ahoraMadrid().dia)));
  if (hoyFila) hoyFila.classList.add('es-hoy');

  const portada = document.querySelector('.portada');

  /* ——— 2 · pide cita: nada viene marcado; el mensaje solo dice lo que tocas ——— */
  const form = document.querySelector('[data-visita]');
  const MOTIVOS = {
    graduar: { corto: 'graduarme la vista', frase: 'una revisión de la vista' },
    gafas: { corto: 'gafas nuevas', frase: 'unas gafas nuevas' },
    sol: { corto: 'gafas de sol', frase: 'unas gafas de sol' },
    lentillas: { corto: 'lentillas', frase: 'lentillas' },
    miopia: { corto: 'control de miopía', frase: 'control de miopía' },
    deporte: { corto: 'gafas deportivas', frase: 'unas gafas deportivas' },
    arreglo: { corto: 'arreglo o ajuste', frase: 'un arreglo o ajuste de gafas' }
  };
  const ORDEN = Object.keys(MOTIVOS);
  const PARA = { mi: ' para mí', hijo: ' para uno de mis hijos', otra: ' para otra persona' };
  const lista = xs => xs.length < 2 ? xs.join('') : xs.slice(0, -1).join(', ') + (/^[ií]/i.test(xs[xs.length - 1]) ? ' e ' : ' y ') + xs[xs.length - 1];
  const may = t => t.charAt(0).toUpperCase() + t.slice(1);

  // días que abrimos, desde mañana, en hora de Madrid
  function proximosDias(n) {
    const { fecha } = ahoraMadrid(); const out = [];
    for (let k = 1; out.length < n && k < 30; k++) { const d = new Date(fecha); d.setDate(d.getDate() + k); if (TRAMOS[d.getDay()].length) out.push(d); }
    return out;
  }
  const iso = d => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  const deIso = s => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };

  if (form) {
    const caja = form.querySelector('[data-dias]');
    const manana = ahoraMadrid().fecha; manana.setDate(manana.getDate() + 1);
    caja.innerHTML = proximosDias(9).map(d => {
      const fest = FESTIVOS.includes(iso(d));
      return `<label class="ficha${fest ? ' ficha--festivo' : ''}"><input type="radio" name="dia" value="${iso(d)}"${fest ? ' disabled' : ''}><span><small>${fest ? 'festivo' : DIAS_CORTOS[d.getDay()]}</small><b>${d.getDate()}</b></span></label>`;
    }).join('') + '<label class="ficha ficha--igual"><input type="radio" name="dia" value="igual"><span>Primer hueco</span></label>';

    const $ = s => document.querySelector(s);
    const msg = $('[data-mensaje]'), correo = $('[data-correo]');
    const editado = $('[data-editado]'), notaFranja = $('[data-nota-franja]');
    const tarde = form.querySelector('[name="franja"][value="tarde"]');
    let generado = '', tocado = false, extra = '', franjaQuitada = '';
    const resumen = $('[data-resumen-texto]');

    function leer() {
      const motivos = [...form.querySelectorAll('[name="motivo"]:checked')].map(i => i.value).sort((a, b) => ORDEN.indexOf(a) - ORDEN.indexOf(b));
      const val = n => (form.querySelector(`[name="${n}"]:checked`) || {}).value || '';
      return { motivos, para: val('para'), dia: val('dia'), franja: val('franja'), calma: false, nombre: form.nombre.value.trim().replace(/\s+/g, ' ').replace(/(^|\s)(\p{Ll})/gu, (a, b, c) => b + c.toUpperCase()) };
    }

    function textoDia(v) {
      const f = v.dia && v.dia !== 'igual' ? deIso(v.dia) : null;
      const cuando = f ? (f.toDateString() === manana.toDateString() ? `mañana, ${DIAS[f.getDay()]} ${f.getDate()}` : `el ${DIAS[f.getDay()]} ${f.getDate()} de ${MESES[f.getMonth()]}`) : '';
      const franja = v.franja === 'manana' ? 'por la mañana' : v.franja === 'tarde' ? 'por la tarde' : '';
      if (v.dia === 'igual') return `Me viene bien el primer hueco que tengáis${franja ? ', ' + franja : ''}.`;
      if (cuando) return `Me vendría bien ${cuando}${franja ? ' ' + franja : ''}${v.franja === 'igual' ? ', a cualquier hora' : ''}.`;
      if (franja) return `Mejor ${franja}.`;
      return '';
    }

    function componer(v) {
      const partes = [];
      const saludo = v.nombre ? `Hola, soy ${v.nombre}.` : 'Hola.';
      if (v.motivos.length) partes.push(`${saludo} Quería pedir cita${v.para ? PARA[v.para] + ':' : ' para'} ${lista(v.motivos.map(m => MOTIVOS[m].frase))}.`);
      else partes.push(`${saludo} Quería pedir cita${PARA[v.para] || ''}.`);
      const d = textoDia(v); if (d) partes.push(d);
      if (v.calma) partes.push('Me gustaría venir con tiempo para probar monturas.');
      partes.push(v.dia === 'igual' ? 'Gracias.' : '¿Qué hora tenéis? Gracias.');
      return partes.join(' ');
    }

    function pintar(desde) {
      // el sábado no hay tarde: se avisa al lado, no se cambia nada en silencio
      const v0 = leer();
      const sab = v0.dia && v0.dia !== 'igual' && deIso(v0.dia).getDay() === 6;
      tarde.disabled = sab;
      if (!sab && franjaQuitada && !form.querySelector('[name="franja"]:checked')) { form.querySelector(`[name="franja"][value="${franjaQuitada}"]`).checked = true; franjaQuitada = ''; }
      if (sab && tarde.checked) { tarde.checked = false; franjaQuitada = 'tarde'; notaFranja.textContent = 'El sábado abrimos solo por la mañana.'; notaFranja.hidden = false; }
      else if (sab) { notaFranja.textContent = 'El sábado abrimos solo por la mañana.'; notaFranja.hidden = false; }
      else notaFranja.hidden = true;
      const v = leer();
      generado = componer(v);
      if (!tocado) {
        const nuevo = generado + extra;
        if (msg.value !== nuevo) { msg.value = nuevo; if (!reducido && desde) { msg.classList.remove('cambia'); void msg.offsetWidth; msg.classList.add('cambia'); } }
      }
      const n = v.motivos.length + (v.dia ? 1 : 0) + (v.franja ? 1 : 0);
      if (resumen) resumen.textContent = n ? `Tu mensaje · ${n} ${n === 1 ? 'dato' : 'datos'}` : 'Tu mensaje';
      const listo = v.motivos.length > 0;
      const asunto = listo ? 'Cita: ' + lista(v.motivos.map(m => MOTIVOS[m].corto)) : 'Cita';
      correo.href = `mailto:${CORREO}?subject=${encodeURIComponent(asunto)}&body=${encodeURIComponent(msg.value)}`;
      editado.hidden = !tocado;
    }

    form.addEventListener('change', e => { if (e.target.name === 'franja') franjaQuitada = ''; pintar(true); });
    form.addEventListener('input', e => { if (e.target.name === 'nombre') pintar(true); });
    form.addEventListener('submit', e => e.preventDefault());
    // lo que el cliente añade al final se conserva; si cambia el texto de en medio, el texto es suyo
    msg.addEventListener('input', () => {
      if (msg.value.startsWith(generado)) { extra = msg.value.slice(generado.length); tocado = false; }
      else tocado = true;
      pintar(false);
    });
    $('[data-rehacer]').addEventListener('click', () => { tocado = false; extra = ''; pintar(true); msg.focus(); });

    const btnCopiar = $('[data-copiar]');
    btnCopiar.addEventListener('click', async () => {
      try { await navigator.clipboard.writeText(msg.value); btnCopiar.classList.add('copiado'); btnCopiar.setAttribute('aria-label', 'Copiado'); }
      catch { btnCopiar.setAttribute('aria-label', 'No se pudo copiar'); }
      setTimeout(() => { btnCopiar.classList.remove('copiado'); btnCopiar.setAttribute('aria-label', 'Copiar el mensaje'); }, 1800);
    });

    pintar(false);
  }

  /* ——— cabecera: transparente sobre la portada, con fondo al bajar ——— */
  const cab = document.querySelector('[data-cabecera]');
  if (cab) { const f = () => cab.classList.toggle('con-fondo', scrollY > 8 || innerWidth < 900); f(); addEventListener('scroll', f, { passive: true }); addEventListener('resize', f); }

  /* ——— barra fija del móvil: aparece al dejar atrás la portada y se va en la herramienta ——— */
  const barra = document.querySelector('.barra-movil');
  const visita = document.getElementById('cita');
  if (barra && portada) {
    let pasada = false, enVisita = false, enPie = false;
    const act = () => { const v = pasada && !enVisita && !enPie; barra.classList.toggle('se-ve', v); document.body.classList.toggle('con-barra', v); };
    new IntersectionObserver(([e]) => { pasada = !e.isIntersecting && e.boundingClientRect.top < 0; act(); }).observe(portada);
    new IntersectionObserver(([e]) => { enVisita = e.isIntersecting; act(); }).observe(visita);
    const pie = document.querySelector('.pie');
    if (pie) new IntersectionObserver(([e]) => { enPie = e.isIntersecting; act(); }).observe(pie);
  }
})();
