// Animación del hip thrust (vista lateral). Esquemática: los colores indican trabajo relativo, no son una medición.
(function () {
  const estilo = document.createElement('style');
  estilo.textContent = `
    #ejercicio { position:fixed; inset:0; z-index:10; display:grid; grid-template-columns:1fr 380px; background:var(--fondo); }
    #ejercicio[hidden] { display:none; }
    #ejLienzo { display:flex; flex-direction:column; min-width:0; min-height:0; padding:16px; gap:10px; }
    #ejLienzo svg { flex:1; min-height:0; width:100%; }
    #ejFase { text-align:center; font-size:22px; font-weight:600; }
    #ejBotones { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
    #ejercicio ol { margin:8px 0 0; padding-left:20px; }
    #ejMedidor { height:14px; border-radius:7px; background:#2e3441; overflow:hidden; margin-top:6px; }
    #ejMedidor div { height:100%; width:0; background:#ff4d3d; }
    .ejDato { display:flex; justify-content:space-between; margin-top:16px; }
  `;
  document.head.appendChild(estilo);

  const capa = document.createElement('div');
  capa.id = 'ejercicio';
  capa.hidden = true;
  capa.innerHTML = `
    <div id="ejLienzo">
      <div id="ejFase" role="status"></div>
      <svg viewBox="60 90 640 360" role="img" aria-label="Figura vista de lado haciendo un hip thrust, con el glúteo mayor resaltado">
        <defs>
          <filter id="ejBrillo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
          <clipPath id="ejRecorte"><path id="ejRecortePath"/></clipPath>
          <marker id="ejPunta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#38a5ff"/></marker>
        </defs>
        <rect x="60" y="413" width="640" height="4" fill="#3b4252"/>
        <rect x="128" y="283" width="148" height="22" rx="8" fill="#4a5265"/>
        <path d="M146 305V413M258 305V413" stroke="#4a5265" stroke-width="14"/>
        <circle id="ejDisco" r="52" fill="#262b36" stroke="#6b7385" stroke-width="7"/>
        <g fill="none" stroke="#8d97ab" stroke-linecap="round">
          <path id="ejTronco" stroke-width="64"/>
          <path id="ejCuello" stroke-width="26"/>
          <path id="ejMuslo" stroke-width="52"/>
          <path id="ejPierna" stroke-width="34"/>
          <path id="ejPie" stroke-width="24"/>
        </g>
        <circle id="ejCabeza" r="31" fill="#8d97ab"/>
        <path id="ejCuad" fill="none" stroke="#c9837a" stroke-width="12" stroke-linecap="round" opacity=".45"/>
        <path id="ejIsquio" fill="none" stroke="#d98a6a" stroke-width="13" stroke-linecap="round" opacity=".55"/>
        <path id="ejHalo" fill="#ff3b28" filter="url(#ejBrillo)"/>
        <path id="ejGluteo" stroke="#ffd2cc" stroke-width="2"/>
        <g id="ejFibras" clip-path="url(#ejRecorte)" fill="none" stroke="#5e100a" stroke-width="2" opacity=".75"></g>
        <path id="ejBrazo" fill="none" stroke="#aab3c5" stroke-width="19" stroke-linecap="round" stroke-linejoin="round"/>
        <circle id="ejBarra" r="9" fill="#e4e8f0"/>
        <path id="ejFlecha" stroke="#38a5ff" stroke-width="6" marker-end="url(#ejPunta)"/>
        <g font-family="Segoe UI, sans-serif" font-size="15">
          <path id="ejGuia" fill="none" stroke="#ff6a5c" stroke-width="2"/>
          <text x="318" y="446" fill="#ff8478" font-weight="700" font-size="18" text-anchor="middle">Glúteo mayor · músculo principal</text>
          <path id="ejGuiaIsquio" fill="none" stroke="#d9a08a" stroke-width="1.5"/>
          <text x="462" y="394" fill="#d9a08a" text-anchor="middle">isquiotibiales (ayudan)</text>
        </g>
      </svg>
      <div id="ejBotones">
        <button class="principal" id="ejVolver">Volver a la anatomía</button>
        <button id="ejPausa">Pausa</button>
        <button id="ejLento" aria-pressed="false">Cámara lenta</button>
      </div>
    </div>
    <aside>
      <p class="grupo">Ejercicio principal del glúteo mayor</p>
      <h1>Hip thrust</h1>
      <div class="ejDato"><span>Trabajo del glúteo mayor</span><b id="ejNivel"></b></div>
      <div id="ejMedidor"><div></div></div>
      <div class="ejDato"><span>Flexión de cadera</span><b id="ejAngulo"></b></div>
      <section style="border-color:var(--musculo)">
        <h2>Cómo se hace</h2>
        <ol>
          <li>Apoya la parte alta de la espalda en un banco y la barra sobre la cadera.</li>
          <li>Pies en el suelo, separados al ancho de las caderas.</li>
          <li>Empuja con los talones y extiende la cadera hasta alinear hombros, cadera y rodillas.</li>
          <li>Aprieta el glúteo arriba y baja despacio.</li>
        </ol>
        <p class="aviso">Arriba, las espinillas quedan verticales. Mantén la barbilla recogida y no arquees la zona lumbar.</p>
      </section>
      <section style="border-color:var(--origen)">
        <h2>Por qué trabaja sobre todo el glúteo mayor</h2>
        <p>El movimiento es una <b>extensión de cadera</b>, su función principal. Con la rodilla flexionada, los isquiotibiales están acortados y pueden ayudar menos. El esfuerzo es máximo arriba.</p>
        <p class="aviso">Ayudan: isquiotibiales y aductor mayor. El cuádriceps sostiene la rodilla. El color y la barra son orientativos, no una medición.</p>
      </section>
    </aside>`;
  document.body.appendChild(capa);

  const $ = id => document.getElementById(id);
  const trazo = (id, d) => $(id).setAttribute('d', d);
  const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const unidad = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]); return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const abajo = u => [-u[1], u[0]];          // normal hacia la cara posterior
  const xy = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  // Articulación intermedia de dos segmentos (rodilla o codo); "lado" elige una de las dos soluciones.
  function articulacion(a, b, l1, l2, lado) {
    const d = Math.min(Math.hypot(b[0] - a[0], b[1] - a[1]), l1 + l2 - 0.01);
    const u = unidad(a, b), x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), h = Math.sqrt(Math.max(0, l1 * l1 - x * x));
    return mas(mas(a, u, x), abajo(u), h * lado);
  }

  // Posiciones fijas: espalda en el banco (S) y tobillo (A).
  const S = [250, 250], A = [580, 400], TRONCO = 170, MUSLO = 160, PIERNA = 150, INCLINACION = 36 * Math.PI / 180;

  function dibujar(subida, trabajo) {
    const th = INCLINACION * (1 - subida);
    const H = [S[0] + TRONCO * Math.cos(th), S[1] + TRONCO * Math.sin(th)];
    const K = articulacion(H, A, MUSLO, PIERNA, -1);
    const u = unidad(S, H), v = unidad(H, K), n = abajo(u), m = abajo(v);
    const hombro = mas(S, u, -28);
    const cabeza = [hombro[0] - 52, hombro[1] - 8 - 6 * (1 - subida)];
    trazo('ejTronco', `M${xy(hombro)}L${xy(H)}`);
    trazo('ejCuello', `M${xy(hombro)}L${xy(cabeza)}`);
    $('ejCabeza').setAttribute('cx', cabeza[0]); $('ejCabeza').setAttribute('cy', cabeza[1]);
    trazo('ejMuslo', `M${xy(H)}L${xy(K)}`);
    trazo('ejPierna', `M${xy(K)}L${xy(A)}`);
    trazo('ejPie', `M${xy(A)}L${A[0] + 46} ${A[1] + 1}`);
    trazo('ejCuad', `M${xy(mas(mas(H, v, 35), m, -17))}Q${xy(mas(mas(H, v, 90), m, -27))} ${xy(mas(mas(H, v, 143), m, -14))}`);
    const isquio = mas(mas(H, v, 105), m, 20);
    trazo('ejIsquio', `M${xy(mas(mas(H, v, 62), m, 17))}Q${xy(isquio)} ${xy(mas(mas(H, v, 145), m, 13))}`);
    trazo('ejGuiaIsquio', `M478 378L${xy(mas(mas(H, v, 112), m, 18))}`);

    // Glúteo mayor: desde la zona sacra hasta la parte alta y posterior del fémur.
    const origen = mas(mas(H, u, -62), n, 12), fin = mas(mas(H, v, 72), m, 15);
    const bulto = 44 + 16 * trabajo;
    const c1 = mas(mas(H, u, -42), n, bulto), c2 = mas(mas(H, v, 22), m, bulto);
    const forma = `M${xy(origen)}C${xy(c1)} ${xy(c2)} ${xy(fin)}Q${xy(mas(H, v, 14))} ${xy(mas(H, u, -16))}Z`;
    trazo('ejGluteo', forma); trazo('ejHalo', forma); trazo('ejRecortePath', forma);
    $('ejGluteo').setAttribute('fill', `hsl(${6 - 2 * trabajo}, ${45 + 50 * trabajo}%, ${42 + 12 * trabajo}%)`);
    $('ejHalo').setAttribute('opacity', Math.max(0, trabajo - 0.25) * 0.95);
    // Fibras en diagonal, del borde superior (origen) hacia el fémur (inserción).
    const eje = unidad(origen, fin), hondo = abajo(eje), largo = Math.hypot(fin[0] - origen[0], fin[1] - origen[1]);
    let fibras = '';
    for (let d = -90; d <= largo + 20; d += 12) {
      fibras += `<path d="M${xy(mas(mas(origen, eje, d), hondo, -30))}L${xy(mas(mas(origen, eje, d + 85), hondo, 90))}"/>`;
    }
    $('ejFibras').innerHTML = fibras;

    const barra = mas(H, n, -48);
    for (const id of ['ejDisco', 'ejBarra']) { $(id).setAttribute('cx', barra[0]); $(id).setAttribute('cy', barra[1]); }
    const codo = articulacion(hombro, barra, 104, 100, 1);
    trazo('ejBrazo', `M${xy(hombro)}L${xy(codo)}L${xy(barra)}`);

    const punto = mas(mas(H, n, 34), u, -8);
    trazo('ejGuia', `M318 428L${xy(punto)}`);
    const flexion = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1]))) * 180 / Math.PI;
    $('ejAngulo').textContent = Math.round(flexion) + '°';
    $('ejNivel').textContent = trabajo > 0.85 ? 'Máximo' : trabajo > 0.55 ? 'Alto' : 'Bajo';
    $('ejMedidor').firstChild.style.width = (trabajo * 100) + '%';
    return barra;
  }

  // Ciclo: pausa abajo, subida, apretón arriba y bajada controlada.
  const suave = x => x * x * (3 - 2 * x);
  const DURACION = 6.4;
  function estado(t) {
    t %= DURACION;
    if (t < 0.8) return { subida: 0, trabajo: 0.25, fase: 'Abajo: cadera flexionada, glúteo estirado', flecha: 0 };
    if (t < 2.6) { const k = suave((t - 0.8) / 1.8); return { subida: k, trabajo: 0.5 + 0.45 * k, fase: 'Subida: el glúteo mayor extiende la cadera', flecha: -1 }; }
    if (t < 4.2) return { subida: 1, trabajo: 1, fase: 'Arriba: aprieta el glúteo (contracción máxima)', flecha: 0 };
    const k = suave((t - 4.2) / 2.2);
    return { subida: 1 - k, trabajo: 0.75 - 0.5 * k, fase: 'Bajada lenta: el glúteo frena el peso', flecha: 1 };
  }
  function pintar(t) {
    const e = estado(t);
    const barra = dibujar(e.subida, e.trabajo);
    $('ejFase').textContent = e.fase;
    $('ejFlecha').style.display = e.flecha ? '' : 'none';
    trazo('ejFlecha', `M${barra[0]} ${barra[1] - 66 - (e.flecha > 0 ? 34 : 0)}v${e.flecha * 30}`);
  }

  let reloj = 0, anterior = null, pausado = false, velocidad = 1;
  function bucle(ahora) {
    if (capa.hidden) return;
    if (anterior !== null && !pausado) reloj += (ahora - anterior) / 1000 * velocidad;
    anterior = ahora;
    pintar(reloj);
    requestAnimationFrame(bucle);
  }
  function abrir() { capa.hidden = false; reloj = 0; anterior = null; pausado = false; $('ejPausa').textContent = 'Pausa'; pintar(0); requestAnimationFrame(bucle); }
  function cerrar() { capa.hidden = true; $('verEjercicio').focus(); }

  window.HipThrust = abrir; // lo abre el botón de la ficha del glúteo mayor
  $('ejVolver').addEventListener('click', cerrar);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !capa.hidden) cerrar(); });
  $('ejPausa').addEventListener('click', () => { pausado = !pausado; $('ejPausa').textContent = pausado ? 'Seguir' : 'Pausa'; });
  $('ejLento').addEventListener('click', () => {
    velocidad = velocidad === 1 ? 0.4 : 1;
    $('ejLento').setAttribute('aria-pressed', velocidad < 1);
    $('ejLento').textContent = velocidad < 1 ? 'Velocidad normal' : 'Cámara lenta';
  });

  // Solo para comprobaciones: abre el ejercicio detenido en un segundo concreto.
  window.HipThrust.fijar = t => { capa.hidden = false; pintar(t); };
})();
