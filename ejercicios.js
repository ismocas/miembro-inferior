// Ejercicios animados (figura articulada 2D, esquemática). El color indica trabajo relativo, no es una medición.
(function () {
  // ───────── Geometría ─────────
  const rad = g => g * Math.PI / 180;
  const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const dir = g => [Math.cos(rad(g)), Math.sin(rad(g))];
  const unidad = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const xy = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const linea = (pts, color, ancho, extra = '') => `<path d="M${pts.map(xy).join('L')}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circulo = (c, r, color, extra = '') => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${color}" ${extra}/>`;
  const caja = (x, y, w, h, color = '#4a5265') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${color}"/>`;
  const suelo = (y = 385) => `<rect x="20" y="${y}" width="660" height="4" fill="#3b4252"/>`;
  const banda = (fijo, movil) => caja(fijo[0] - 7, fijo[1] - 16, 14, 32, '#6b7385') + linea([fijo, movil], '#3fbf8f', 5) + circulo(movil, 7, '#3fbf8f');
  const texto = (x, y, t, color = '#a3abba', tam = 15) => `<text x="${x}" y="${y}" fill="${color}" font-size="${tam}" text-anchor="middle" font-family="Segoe UI, sans-serif">${t}</text>`;

  const LARGOS = { tr: 110, mu: 95, pi: 90, pie: 38, dd: 14, br: 60, an: 55 };
  const ANCHOS = { tr: 46, mu: 36, pi: 25, pie: 16, dd: 13, br: 16, an: 13 };

  // Articulaciones a partir de una postura (ángulos en grados: 0 derecha, 90 abajo) o de puntos fijos.
  function articular(p, ex) {
    const L = Object.assign({}, LARGOS, ex.largos);
    const J = {};
    J.H = p.H || [0, 0];
    J.H2 = p.H2 || [J.H[0] + (p.sep || 0), J.H[1]];
    J.M = ex.vista === 'frente' ? mezcla(J.H, J.H2, 0.5) : J.H;
    J.S = p.S || mas(J.M, dir(p.tr === undefined ? -90 : p.tr), L.tr);
    J.C = mas(J.S, unidad(J.M, J.S), 40);
    // Eje de los hombros y las caderas en la vista de frente (sirve también tumbado de lado).
    const ejeT = unidad(J.M, J.S);
    const ancho = (J.H2[0] !== J.H[0] || J.H2[1] !== J.H[1]) ? unidad(J.H, J.H2) : [-ejeT[1], ejeT[0]];
    for (const s of ['', '2']) {
      const v = n => p[n + s] !== undefined ? p[n + s] : p[n] !== undefined ? p[n] : 90;
      const H = J['H' + s];
      J['K' + s] = p['K' + s] || mas(H, dir(v('mu')), L.mu);
      J['A' + s] = p['A' + s] || mas(J['K' + s], dir(v('pi')), L.pi);
      J['T' + s] = p['T' + s] || mas(J['A' + s], dir(p['pie' + s] !== undefined ? p['pie' + s] : p.pie || 0), L.pie);
      J['D' + s] = mas(J['T' + s], dir(p['dd' + s] !== undefined ? p['dd' + s] : p.dd !== undefined ? p.dd : p.pie || 0), L.dd);
      const hombro = ex.vista === 'frente' ? mas(mas(J.S, ancho, s ? 30 : -30), ejeT, -6) : mas(J.S, unidad(J.S, J.M), 12);
      J['O' + s] = hombro;
      J['E' + s] = p['E' + s] || mas(hombro, dir(p['br' + s] !== undefined ? p['br' + s] : p.br !== undefined ? p.br : 90), L.br);
      J['W' + s] = p['W' + s] || mas(J['E' + s], dir(p['an' + s] !== undefined ? p['an' + s] : p.an !== undefined ? p.an : 90), L.an);
    }
    if (ex.ancla) {
      const [nombre, en] = ex.ancla, d = [en[0] - J[nombre][0], en[1] - J[nombre][1]];
      for (const k in J) J[k] = mas(J[k], d);
    }
    J.ancho = ancho;
    return J;
  }

  function figura(J, p, ex) {
    const W = Object.assign({}, ANCHOS, ex.anchos);
    const ver = ex.partes || ['brazos', 'pierna2', 'tronco', 'pierna', 'cabeza'];
    const cerca = '#8d97ab', lejos = '#5c6579', brazo = '#aab3c5';
    const frente = ex.vista === 'frente';
    const talon = s => {
      if (frente) return '';
      const A = J['A' + s], u = unidad(A, J['T' + s]);
      return circulo(mas(mas(A, u, -W.pie * 0.3), [-u[1], u[0]], W.pie * 0.15), (W.pie * 0.62).toFixed(1), s ? lejos : cerca);
    };
    const pierna = (s, color) =>
      (ex.sinMuslo ? '' : linea([J['H' + s], J['K' + s]], color, W.mu)) + linea([J['K' + s], J['A' + s]], color, W.pi) +
      talon(s) + linea([J['A' + s], J['T' + s]], color, W.pie) + linea([J['T' + s], J['D' + s]], color, W.dd);
    const unBrazo = (s, color) => linea([J['O' + s], J['E' + s], J['W' + s]], color, W.br);
    let o = '';
    if (ver.includes('brazos') && !frente) o += unBrazo('2', lejos);
    if (ver.includes('pierna2')) o += pierna('2', frente ? '#7b859a' : lejos);
    if (ver.includes('tronco')) {
      if (frente) o += `<path d="M${xy(mas(J.H, J.ancho, -14))}L${xy(mas(J.S, J.ancho, -32))}L${xy(mas(J.S, J.ancho, 32))}L${xy(mas(J.H2, J.ancho, 14))}Z" fill="${cerca}" stroke="${cerca}" stroke-width="24" stroke-linejoin="round"/>`;
      else o += linea([J.M, J.S], cerca, W.tr);
    }
    if (ver.includes('pierna')) o += pierna('', cerca);
    if (ver.includes('cabeza')) o += linea([J.S, J.C], cerca, 22) + circulo(J.C, 23, cerca);
    if (ver.includes('brazos')) o += (frente ? unBrazo('2', brazo) : '') + unBrazo('', brazo);
    return o;
  }

  // Pie visto de frente (para inversión y eversión): gira alrededor del tobillo.
  const PIE = 1.5; // escala del pie visto de frente
  const enPie = (A, gp, x, y) => { x *= PIE; y *= PIE; return [A[0] + x * Math.cos(rad(gp)) - y * Math.sin(rad(gp)), A[1] + x * Math.sin(rad(gp)) + y * Math.cos(rad(gp))]; };
  function pieDeFrente(J, gp) {
    const dedos = [[38, 92, 19], [12, 95, 13], [-9, 93, 12], [-28, 89, 11], [-45, 83, 10]];
    return `<g transform="translate(${xy(J.A)}) rotate(${gp.toFixed(1)}) scale(${PIE})">
      <path d="M-30 0C-38 30 -62 60 -56 84L52 92C66 70 40 30 30 0Z" fill="#b4bccb" stroke="#5c6579" stroke-width="1.5"/>
      ${dedos.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#c9d0dd" stroke="#5c6579" stroke-width="1.2"/>`).join('')}
      <path d="M-60 104H60" stroke="#c9d0dd" stroke-width="5" stroke-linecap="round"/></g>`;
  }

  // Punto de una referencia anatómica: {s: segmento, f: fracción, d: desplazamiento lateral}.
  const SEG = { tr: ['H', 'S'], mu: ['H', 'K'], pi: ['K', 'A'], pie: ['A', 'T'], dd: ['T', 'D'], pel: ['H', 'H2'] };
  function punto(J, p, [s, f, d]) {
    if (s === 'pf') return enPie(J.A, p.gp, f, d);
    const a = J[SEG[s][0]], b = J[SEG[s][1]], u = unidad(a, b);
    return mas(mezcla(a, b, f), [-u[1], u[0]], d);
  }

  function curva(pts, n) {
    const sal = [];
    for (let i = 0; i <= n; i++) {
      const g = i / n * (pts.length - 1), k = Math.min(pts.length - 2, Math.floor(g)), t = g - k;
      const P = j => pts[Math.max(0, Math.min(pts.length - 1, j))];
      const a = P(k - 1), b = P(k), c = P(k + 1), d = P(k + 2);
      sal.push([0, 1].map(e => 0.5 * (2 * b[e] + (c[e] - a[e]) * t + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * t * t + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * t * t * t)));
    }
    return sal;
  }

  function dibujarMusculo(J, p, m, trabajo) {
    const N = 36, eje = curva(m.a.map(q => punto(J, p, q)), N);
    const medio = i => {
      const t = i / N, ancho = m.w / 2 * (1 + 0.18 * trabajo);
      return m.fib === 'abanico' ? ancho * (0.25 + 0.75 * Math.sin(Math.PI * Math.min(0.97, t * 0.75 + 0.03))) : ancho * (0.2 + 0.8 * Math.pow(Math.sin(Math.PI * t), 0.7));
    };
    const normal = i => { const u = unidad(eje[Math.max(0, i - 1)], eje[Math.min(N, i + 1)]); return [-u[1], u[0]]; };
    const lado = (i, k) => mas(eje[i], normal(i), medio(i) * k);
    const forma = 'M' + [...eje.map((_, i) => xy(lado(i, 1))), ...eje.map((_, i) => xy(lado(N - i, -1)))].join('L') + 'Z';
    const color = `hsl(${6 - 2 * trabajo}, ${45 + 50 * trabajo}%, ${42 + 12 * trabajo}%)`;
    let fibras = '';
    const raya = pts => fibras += linea(pts, '#5e100a', 1.6, 'opacity=".75"');
    if (m.fib === 'penna' || m.fib === 'bipenna') {
      for (let i = 2; i < N - 4; i += 3) {
        raya([eje[i + 4], lado(i, 0.92)]);
        if (m.fib === 'bipenna') raya([eje[i + 4], lado(i, -0.92)]);
        else raya([eje[i + 4], lado(i + 8 > N ? N : i + 8, -0.92)]);
      }
    } else {
      for (const k of [-0.55, -0.18, 0.18, 0.55]) raya(eje.slice(2, N - 1).map((_, i) => lado(i + 2, k)));
    }
    const halo = `<path d="${forma}" fill="#ff3b28" filter="url(#ejgBrillo)" opacity="${Math.max(0, trabajo - 0.25) * 0.95}"/>`;
    const borde = m.profundo ? 'stroke="#fff1ee" stroke-width="2" stroke-dasharray="6 4"' : 'stroke="#ffd2cc" stroke-width="1.8"';
    return { svg: halo + `<path d="${forma}" fill="${color}" ${borde} opacity="${m.profundo ? 0.92 : 1}"/>` + fibras, centro: eje[Math.round(N * 0.45)] };
  }

  // ───────── Ejercicios ─────────
  const piernasPie = { largos: { pi: 250, pie: 110, dd: 45 }, anchos: { pi: 66, pie: 46, dd: 34 }, partes: ['pierna'], sinMuslo: true };
  const piePlano = { largos: { pi: 200, pie: 160, dd: 70 }, anchos: { pi: 76, pie: 52, dd: 30 }, partes: ['pierna'], sinMuslo: true, ancla: ['A', [250, 280]] };
  const sentadoFrente = { vista: 'frente', largos: { pi: 100 }, fondo: suelo() + caja(268, 226, 164, 22) + caja(284, 248, 14, 137) + caja(402, 248, 14, 137) };
  const SENTADO = { H: [322, 215], H2: [378, 215], K: [312, 262], K2: [388, 262], pi: 90, pi2: 90, pie: 115, pie2: 65, br: 105, br2: 75, an: 95, an2: 85 };
  const de = (base, mas_) => Object.assign({}, base, mas_);
  const grados = n => Math.round(Math.abs(n)) + '°';
  const pct = k => Math.round(k * 100) + ' %';

  const E = {};
  E.abdLado = { titulo: 'Abducción de cadera tumbado de lado', vista: 'frente', ancla: ['H', [370, 318]], fondo: suelo(378),
    base: { H2: [0, 20], tr: 180, mu2: 2, pi2: 2, pie2: 10, br: 10, an: 0, br2: 185, an2: 175 },
    a: { mu: -3, pi: -3, pie: 55 }, b: { mu: -36, pi: -36, pie: 22 },
    dato: ['Abducción de cadera', p => grados(p.mu)], sigue: 'A',
    fases: ['Abajo: piernas juntas', 'Subida: separa la pierna de arriba', 'Arriba: mantén un instante', 'Bajada lenta, sin dejar caer la pierna'],
    como: ['Túmbate de lado con la pierna de abajo apoyada.', 'Pierna de arriba estirada y en línea con el tronco, sin adelantarla.', 'Elévala unos 30-40° sin girar la pelvis hacia atrás.', 'Baja despacio.'] };
  E.abdLadoRI = de(E.abdLado, { titulo: 'Abducción tumbado de lado con la punta del pie hacia abajo', a: { mu: -3, pi: -3, pie: 92 }, b: { mu: -32, pi: -32, pie: 62 },
    como: ['Túmbate de lado con la pierna de abajo apoyada.', 'Gira la pierna de arriba hacia dentro: punta del pie mirando al suelo.', 'Elévala unos 30° manteniendo esa rotación.', 'Baja despacio.'] });
  E.abdPie = { titulo: 'Abducción de cadera de pie con banda, pierna algo adelantada', vista: 'frente', ancla: ['A2', [390, 368]], fondo: suelo() + caja(478, 150, 10, 235, '#6b7385'),
    base: { sep: 50, mu2: 89, pi2: 90, pie2: 35, br: 105, an: 85, br2: 20, an2: -5 },
    a: { mu: 92, pi: 92, pie: 145 }, b: { mu: 128, pi: 128, pie: 168 },
    delante: J => linea([J.A, J.A2], '#3fbf8f', 5),
    dato: ['Separación de la pierna', p => grados(p.mu - 90)], sigue: 'A',
    fases: ['Inicio: pies juntos', 'Separa la pierna en diagonal, hacia fuera y adelante', 'Mantén sin inclinar el tronco', 'Vuelve frenando la banda'],
    como: ['Banda en los tobillos y una mano apoyada.', 'Adelanta un poco la pierna que trabaja.', 'Sepárala en diagonal (hacia fuera y adelante).', 'Vuelve despacio sin balancearte.'] };
  E.almeja = { titulo: 'Almeja (clamshell) con banda', vista: 'frente', fondo: suelo(384), largos: { mu: 95 },
    base: { H: [300, 328], H2: [300, 344], tr: 180, K2: [395, 362], A2: [458, 370], pie: 10, pie2: 10, br: 10, an: 0, br2: 185, an2: 175 },
    a: { K: [393, 340], A: [456, 362] }, b: { K: [374, 264], A: [456, 358] },
    delante: J => linea([mezcla(J.H, J.K, 0.85), mezcla(J.H2, J.K2, 0.85)], '#3fbf8f', 7),
    dato: ['Apertura de la rodilla', (p, J, k) => pct(k)], sigue: 'K',
    fases: ['Rodillas juntas', 'Abre la rodilla de arriba sin separar los talones', 'Abierto: mantén', 'Cierra despacio'],
    como: ['Túmbate de lado con caderas y rodillas flexionadas.', 'Banda por encima de las rodillas y talones juntos.', 'Abre la rodilla de arriba girando la cadera hacia fuera.', 'No dejes que la pelvis ruede hacia atrás.'] };
  E.rotSentado = de(sentadoFrente, { titulo: 'Rotación externa de cadera sentado con banda', base: SENTADO, a: { pi: 92 }, b: { pi: 54 },
    delante: J => banda([190, J.A[1] + 8], J.A),
    dato: ['Rotación externa', p => grados(92 - p.pi)], sigue: 'A',
    fases: ['Inicio: pierna vertical', 'Lleva el pie hacia dentro: la cadera rota hacia fuera', 'Mantén sin mover la rodilla', 'Vuelve despacio'],
    como: ['Siéntate con las rodillas a 90°.', 'Banda en el tobillo, anclada por fuera.', 'Lleva el pie hacia la otra pierna sin mover el muslo.', 'Controla la vuelta.'] });
  E.rotProno = { titulo: 'Rotación externa de cadera tumbado boca abajo con banda', vista: 'frente', largos: { pi: 120 }, partes: ['pierna2', 'pierna'], sinMuslo: true,
    fondo: suelo() + caja(240, 362, 220, 23),
    base: { H: [322, 315], H2: [378, 315], K: [312, 342], K2: [388, 342], pi: -90, pi2: -90, pie: 180, pie2: 0 },
    a: { pi: -92 }, b: { pi: -54 },
    detras: J => `<ellipse cx="350" cy="322" rx="78" ry="42" fill="#7b859a"/>` + linea([J.H, J.K], '#8d97ab', 40) + linea([J.H2, J.K2], '#7b859a', 40),
    delante: J => banda([185, J.A[1] - 4], J.A) + texto(350, 40, 'Tumbado boca abajo, visto desde los pies'),
    dato: ['Rotación externa', p => grados(p.pi + 92)], sigue: 'A',
    fases: ['Inicio: pierna vertical', 'Lleva el pie hacia dentro: la cadera rota hacia fuera', 'Mantén con la pelvis apoyada', 'Vuelve despacio'],
    como: ['Túmbate boca abajo y flexiona la rodilla a 90°.', 'Banda en el tobillo, anclada por fuera.', 'Lleva el pie hacia el otro lado sin despegar la pelvis.', 'Controla la vuelta.'] };
  E.talonRodilla = { titulo: 'Talón hacia la rodilla contraria (flexión con rotación externa)', vista: 'frente', fondo: suelo() + caja(476, 140, 10, 245, '#6b7385'),
    base: { H: [322, 195], H2: [372, 195], K2: [374, 288], A2: [376, 374], pie2: 40, br: 105, an: 90, br2: 25, an2: -5, pie: 140 },
    a: { K: [318, 288], A: [318, 374] }, b: { K: [256, 258], A: [350, 280] },
    dato: ['Recorrido', (p, J, k) => pct(k)], sigue: 'A',
    fases: ['De pie sobre una pierna', 'Sube el talón hacia la rodilla contraria', 'Rodilla hacia fuera y flexionada', 'Baja despacio'],
    como: ['Apóyate con una mano.', 'Sube el talón por delante de la pierna de apoyo hacia la otra rodilla.', 'La rodilla se abre hacia fuera.', 'Puedes añadir una tobillera o banda.'] };
  E.sissy = { titulo: 'Sentadilla sissy', ancla: ['T', [430, 374]], fondo: suelo(),
    base: { br: 25, an: -5, br2: 35, an2: 0 }, a: { tr: -90, mu: 88, pi: 92, pie: 2 }, b: { tr: -122, mu: 56, pi: 140, pie: 32 }, invertir: true,
    dato: ['Flexión de rodilla', p => grados(p.pi - p.mu)],
    fases: ['Arriba: cuerpo recto', 'Bajada: rodillas hacia delante, cadera extendida', 'Abajo: máximo estiramiento', 'Subida: extiende las rodillas'],
    como: ['Sujétate a un apoyo y ponte de puntillas.', 'Inclina el tronco hacia atrás a la vez que las rodillas avanzan.', 'Cadera recta: no la flexiones.', 'Sube extendiendo las rodillas.'] };
  E.prensa = { titulo: 'Prensa de piernas', ancla: ['H', [270, 300]], largos: { br: 55, an: 50 },
    fondo: suelo() + linea([[262, 330], [160, 266]], '#4a5265', 20) + caja(240, 326, 70, 20),
    base: { tr: -148, br: 70, an: 20 }, a: { mu: -80, pi: 28, pie: -100 }, b: { mu: -36, pi: -26, pie: -116 },
    delante: (J) => { const u = unidad(J.H, J.A), n = [-u[1], u[0]], c = mas(mezcla(J.A, J.T, 0.6), u, 18); return linea([mas(c, n, 55), mas(c, n, -55)], '#6b7385', 14); },
    dato: ['Flexión de rodilla', p => grados(p.pi - p.mu)], sigue: 'A',
    fases: ['Abajo: rodillas flexionadas', 'Empuja la plataforma', 'Rodillas casi estiradas, sin bloquear', 'Vuelve despacio'],
    como: ['Espalda y pelvis apoyadas en el respaldo.', 'Pies en la plataforma al ancho de las caderas.', 'Empuja extendiendo las rodillas, sin bloquearlas.', 'Baja controlando, sin despegar la pelvis.'] };
  E.extMaquina = { titulo: 'Extensión de rodilla en máquina', ancla: ['H', [290, 250]],
    fondo: suelo() + caja(250, 268, 140, 18) + linea([[266, 262], [250, 140]], '#4a5265', 20) + caja(300, 286, 16, 99),
    base: { tr: -100, mu: 0, br: 80, an: 30 }, a: { pi: 96, pie: 6 }, b: { pi: 3, pie: -87 },
    delante: J => circulo(mas(mezcla(J.K, J.A, 0.92), [-unidad(J.K, J.A)[1], unidad(J.K, J.A)[0]], -22), 14, '#6b7385'),
    dato: ['Flexión de rodilla', p => grados(p.pi - p.mu)], sigue: 'A',
    fases: ['Abajo: rodilla flexionada', 'Extiende la rodilla', 'Arriba: aprieta el cuádriceps', 'Baja despacio'],
    como: ['Siéntate con la espalda apoyada y el rodillo sobre el tobillo.', 'Rodilla alineada con el eje de la máquina.', 'Extiende sin impulso.', 'Baja despacio.'] };
  E.extTerminal = de(E.extMaquina, { titulo: 'Extensión de rodilla: tramo final', a: { pi: 48, pie: -42 },
    fases: ['Inicio: rodilla a unos 45°', 'Extiende el último tramo', 'Arriba: rodilla estirada, aprieta 2 segundos', 'Baja solo hasta 45°'],
    como: ['Siéntate con la espalda apoyada.', 'Trabaja solo los últimos 45° de extensión.', 'Termina con la rodilla estirada y aprieta.', 'Usa una carga moderada y sin dolor.'] });
  E.aduccPolea = { titulo: 'Aducción de cadera de pie, cruzando por delante', vista: 'frente', ancla: ['A2', [390, 368]], fondo: suelo() + caja(476, 150, 10, 235, '#6b7385'),
    base: { sep: 50, mu2: 89, pi2: 90, pie2: 35, br: 110, an: 90, br2: 20, an2: -5, pie: 145 },
    a: { mu: 122, pi: 122 }, b: { mu: 72, pi: 72 },
    delante: J => banda([140, 330], J.A),
    dato: ['Pierna respecto a la vertical', p => p.mu >= 90 ? 'separada ' + grados(p.mu - 90) : 'cruzada ' + grados(90 - p.mu)], sigue: 'A',
    fases: ['Inicio: pierna separada', 'Cruza la pierna por delante, algo flexionada', 'Mantén el cruce', 'Vuelve despacio'],
    como: ['Banda o polea baja en el tobillo, anclada por fuera.', 'Parte con la pierna separada.', 'Llévala hacia dentro y adelante, cruzando la otra.', 'Tronco quieto.'] };
  E.aduccMaquina = de(sentadoFrente, { titulo: 'Aducción de cadera en máquina sentado',
    base: { H: [322, 215], H2: [378, 215], pi: 90, pi2: 90, pie: 115, pie2: 65, br: 105, br2: 75, an: 95, an2: 85 },
    a: { K: [238, 262], K2: [462, 262] }, b: { K: [322, 266], K2: [378, 266] },
    delante: J => caja(J.K[0] - 26, J.K[1] - 18, 10, 40, '#3fbf8f') + caja(J.K2[0] + 16, J.K2[1] - 18, 10, 40, '#3fbf8f'),
    dato: ['Piernas cerradas', (p, J, k) => pct(k)], sigue: 'K',
    fases: ['Piernas abiertas', 'Junta las piernas', 'Juntas: aprieta', 'Abre despacio'],
    como: ['Siéntate con las almohadillas por dentro de las piernas.', 'Abre hasta un estiramiento cómodo.', 'Junta las piernas sin impulso.', 'Abre controlando.'] });
  E.sumo = { titulo: 'Sentadilla sumo', vista: 'frente', fondo: suelo(), largos: { br: 62, an: 60 },
    base: { A: [248, 372], A2: [452, 372], pie: 155, pie2: 25, br: 80, an: 60, br2: 100, an2: 120 },
    a: { H: [322, 184], H2: [378, 184], K: [286, 276], K2: [414, 276] }, b: { H: [322, 260], H2: [378, 260], K: [236, 280], K2: [464, 280] }, invertir: true,
    delante: J => circulo(mas(mezcla(J.W, J.W2, 0.5), [0, 18]), 24, '#262b36', 'stroke="#6b7385" stroke-width="6"'),
    dato: ['Profundidad', (p, J, k) => pct(k)],
    fases: ['Arriba: piernas muy separadas', 'Bajada: rodillas hacia fuera', 'Abajo: aductores estirados y cargados', 'Subida: empuja juntando las fuerzas hacia dentro'],
    como: ['Pies muy separados y puntas hacia fuera.', 'Baja con el tronco erguido y las rodillas siguiendo las puntas.', 'Llega a una profundidad cómoda.', 'Sube extendiendo caderas y rodillas.'] };
  E.copenhague = { titulo: 'Plancha Copenhague', vista: 'frente', fondo: suelo(390) + caja(512, 300, 76, 90),
    base: { S: [222, 300], E: [262, 262], W: [312, 288], E2: [222, 372], W2: [288, 378], A: [548, 286], pie: -10, pie2: 20 },
    a: { H: [338, 342], H2: [338, 358], K: [440, 314], K2: [432, 374], A2: [528, 380] }, b: { H: [338, 292], H2: [340, 310], K: [442, 289], K2: [430, 334], A2: [524, 348] },
    largos: {}, partes: ['pierna2', 'tronco', 'pierna', 'cabeza', 'brazos'], lateral: true,
    dato: ['Altura de la cadera', (p, J, k) => pct(k)], sigue: 'H',
    fases: ['Inicio: cadera baja', 'Eleva la cadera apretando la pierna contra el banco', 'Cuerpo en línea recta: mantén', 'Baja despacio'],
    como: ['Apoya el antebrazo y pon la pierna de arriba sobre un banco.', 'Empuja hacia abajo con esa pierna.', 'Sube la cadera hasta alinear el cuerpo.', 'Empieza apoyando la rodilla si es demasiado difícil.'] };
  E.aduccLado = { titulo: 'Aducción tumbado de lado (pierna de abajo)', vista: 'frente', ancla: ['H', [330, 342]], fondo: suelo(380),
    base: { H2: [0, -22], tr: 180, K2: [88, -42], A2: [100, 24], pie2: 10, br: 185, an: 175, br2: 10, an2: 0, pie: 45 },
    a: { mu: 1, pi: 1 }, b: { mu: -20, pi: -20 },
    dato: ['Elevación de la pierna', p => grados(p.mu)], sigue: 'A',
    fases: ['Pierna de abajo apoyada', 'Elévala hacia el techo', 'Mantén un instante', 'Baja despacio'],
    como: ['Túmbate de lado.', 'Cruza la pierna de arriba por delante y apoya su pie.', 'Eleva la pierna de abajo estirada.', 'Baja sin relajar del todo.'] };
  E.curlTumbado = { titulo: 'Curl femoral tumbado', ancla: ['H', [380, 262]],
    fondo: suelo() + caja(225, 284, 330, 18) + caja(250, 302, 16, 83) + caja(510, 302, 16, 83),
    base: { tr: 2, mu: 180, br: 75, an: 100 }, a: { pi: 180, pie: 120 }, b: { pi: 276, pie: 196 },
    delante: J => circulo(mas(mezcla(J.K, J.A, 0.9), [-unidad(J.K, J.A)[1], unidad(J.K, J.A)[0]], 22), 14, '#6b7385'),
    dato: ['Flexión de rodilla', p => grados(p.pi - 180)], sigue: 'A',
    fases: ['Rodillas estiradas', 'Flexiona las rodillas', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Túmbate boca abajo con el rodillo sobre el tobillo.', 'Pelvis pegada al banco.', 'Lleva los talones hacia los glúteos.', 'Baja frenando.'] };
  E.rumano = { titulo: 'Peso muerto rumano', ancla: ['A', [360, 370]], fondo: suelo(),
    base: { br: 90, an: 90 }, a: { tr: -90, mu: 90, pi: 90 }, b: { tr: -8, mu: 68, pi: 96 }, invertir: true,
    delante: J => circulo(J.W, 34, '#262b36', 'stroke="#6b7385" stroke-width="6" opacity=".9"') + circulo(J.W, 7, '#e4e8f0'),
    dato: ['Flexión de cadera', p => grados(p.mu - p.tr - 180)],
    fases: ['Arriba: de pie', 'Bajada: cadera hacia atrás, espalda recta', 'Abajo: isquiotibiales estirados', 'Subida: lleva la cadera adelante'],
    como: ['De pie con la barra, rodillas un poco flexionadas.', 'Lleva la cadera atrás; la barra baja pegada a las piernas.', 'Para cuando notes el estiramiento, sin curvar la espalda.', 'Sube extendiendo la cadera.'] };
  E.nordico = { titulo: 'Curl nórdico', ancla: ['K', [300, 362]], fondo: suelo() + caja(196, 330, 34, 22, '#6b7385'),
    base: { pi: 180, pie: 160 }, a: { tr: -90, mu: 90, br: 70, an: -20 }, b: { tr: -30, mu: 150, br: 70, an: 40 }, invertir: true,
    dato: ['Inclinación hacia delante', p => grados(p.mu - 90)],
    fases: ['Inicio: de rodillas, erguido', 'Bajada lenta: los isquiotibiales frenan la caída', 'Punto más bajo que puedas controlar', 'Vuelve (ayúdate con las manos si hace falta)'],
    como: ['De rodillas con los tobillos sujetos.', 'Cuerpo recto de rodillas a cabeza.', 'Déjate caer lo más despacio posible.', 'Apoya las manos al final y vuelve.'] };
  const piePorArriba = (x, y, giro) => `<g transform="translate(${x} ${y})">${caja(-78, -112, 156, 172, '#222734')}<circle r="17" cy="22" fill="#8d97ab"/><g transform="translate(0 22) rotate(${giro.toFixed(1)})"><path d="M-15 0C-20 -45 -28 -85 -6 -100C20 -108 26 -75 18 -40L14 0Z" fill="#aab3c5"/></g>${texto(0, 52, 'Pie visto desde arriba', '#a3abba', 12)}</g>`;
  E.rotTibial = { titulo: 'Rotación interna de rodilla sentado con banda', ancla: ['H', [230, 250]],
    fondo: suelo() + caja(190, 268, 110, 18) + caja(205, 286, 16, 99),
    base: { tr: -92, mu: 0, pi: 90, pie: 0, br: 80, an: 30 }, a: { gp: 22 }, b: { gp: -22 },
    delante: (J, p) => piePorArriba(560, 160, p.gp),
    dato: ['Rotación interna de la tibia', p => grados(22 - p.gp)],
    fases: ['Inicio: punta del pie hacia fuera', 'Gira la pierna hacia dentro sin mover el muslo', 'Mantén', 'Vuelve despacio'],
    como: ['Siéntate con la rodilla a 90°.', 'Banda en el antepié, tirando hacia dentro de la rotación externa.', 'Gira la tibia hacia dentro: la punta mira hacia el otro pie.', 'El muslo no se mueve.'] };
  E.tibAnt = de(piernasPie, { titulo: 'Elevación de puntas apoyado en la pared', ancla: ['A', [320, 320]], fondo: suelo(352) + caja(176, 40, 20, 312, '#3b4252'),
    base: { pi: 80 }, a: { pie: 8 }, b: { pie: -30 },
    dato: ['Flexión dorsal', p => grados(8 - p.pie)], sigue: 'T',
    fases: ['Pie apoyado', 'Sube la punta hacia la espinilla', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Apoya la espalda en la pared con los pies algo adelantados.', 'Talones en el suelo.', 'Levanta las puntas todo lo que puedas.', 'Baja sin dejarlas caer.'] });
  E.dorsiBanda = de(piernasPie, { titulo: 'Flexión dorsal de pie y dedos con banda', ancla: ['A', [420, 290]], fondo: suelo(324),
    largos: { pi: 290, pie: 95, dd: 46 }, base: { pi: 0 }, a: { pie: -52, dd: -30 }, b: { pie: -98, dd: -128 },
    delante: J => banda([625, 220], J.T),
    dato: ['Flexión dorsal', p => grados(p.pie + 52)], sigue: 'D',
    fases: ['Pie relajado', 'Lleva el pie y los dedos hacia ti', 'Mantén con los dedos estirados', 'Vuelve despacio'],
    como: ['Sentado con la pierna estirada.', 'Banda por encima de los dedos, anclada delante.', 'Tira del pie y de los dedos 2-5 hacia la espinilla, abriendo el pie hacia fuera.', 'Controla la vuelta.'] });
  const dedosArriba = de(piePlano, { fondo: suelo(318), base: { pi: 88, pie: 3 }, a: { dd: 8 }, b: { dd: -38 }, delante: J => banda([600, 312], J.D),
    dato: ['Extensión de los dedos', p => grados(8 - p.dd)], sigue: 'D', fases: ['Dedos apoyados', 'Levanta los dedos contra la banda', 'Arriba: mantén', 'Baja despacio'] });
  E.extGordo = de(dedosArriba, { titulo: 'Extensión del dedo gordo con banda', como: ['Pie apoyado en el suelo.', 'Banda sobre el dedo gordo.', 'Levanta solo el dedo gordo, sin mover el resto.', 'Baja despacio.'] });
  E.extCortos = de(dedosArriba, { titulo: 'Extensión de los dedos 2.º a 4.º con banda', como: ['Pie apoyado en el suelo.', 'Banda sobre los dedos 2.º, 3.º y 4.º.', 'Levántalos sin despegar el antepié.', 'Baja despacio.'] });
  E.extGordoCorto = de(dedosArriba, { titulo: 'Levantar el dedo gordo con los demás apoyados', como: ['Pie apoyado en el suelo.', 'Banda suave sobre la base del dedo gordo.', 'Levanta el dedo gordo dejando los demás en el suelo.', 'Mantén 3 segundos y baja.'] });
  E.talonesPie = { titulo: 'Elevación de talones de pie (rodilla estirada)', ancla: ['T', [400, 336]], fondo: suelo() + caja(390, 344, 120, 41),
    largos: { pie: 46 }, base: { tr: -90, mu: 90, pi: 90, br: 45, an: 0, br2: 50, an2: 5 }, a: { pie: -18 }, b: { pie: 46 },
    delante: J => caja(J.W[0], J.W[1] - 6, 10, 385 - J.W[1] + 6, '#6b7385'),
    dato: ['Tobillo', p => p.pie >= 0 ? 'flexión plantar ' + grados(p.pie) : 'flexión dorsal ' + grados(p.pie)], sigue: 'A',
    fases: ['Abajo: talón por debajo del escalón', 'Sube de puntillas', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Apoya el antepié en un escalón.', 'Rodillas estiradas y una mano de apoyo.', 'Sube todo lo que puedas.', 'Baja hasta estirar la pantorrilla.'] };
  E.talonesSentado = { titulo: 'Elevación de talones sentado (rodilla flexionada)', fondo: suelo() + caja(215, 280, 100, 18) + caja(228, 298, 16, 87) + caja(404, 377, 70, 8),
    base: { H: [270, 262], T: [420, 368], tr: -90, br: 75, an: 25 }, a: { K: [365, 268], A: [370, 362] }, b: { K: [362, 242], A: [386, 334] },
    delante: J => caja(J.K[0] - 34, J.K[1] - 42, 54, 22, '#6b7385'),
    dato: ['Elevación del talón', (p, J, k) => pct(k)], sigue: 'A',
    fases: ['Talones abajo', 'Sube los talones', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Siéntate con las rodillas a 90°.', 'Peso sobre los muslos, cerca de las rodillas.', 'Levanta los talones.', 'Baja hasta estirar.'] };
  const tobillo = { vista: 'frente', largos: { pi: 205 }, anchos: { pi: 54 }, partes: [], sinMuslo: true, tobillo: true,
    base: { A: [350, 196], K: [350, 14], H: [350, 14] } };
  E.eversion = de(tobillo, { titulo: 'Eversión del pie con banda', a: { gp: -10 }, b: { gp: 24 },
    delante: (J, p) => banda([590, 330], enPie(J.A, p.gp, -46, 70)) + texto(560, 60, 'Pierna derecha vista de frente'),
    dato: ['Eversión', p => grados(p.gp + 10)],
    fases: ['Pie en posición neutra', 'Gira la planta hacia fuera', 'Mantén sin mover la pierna', 'Vuelve despacio'],
    como: ['Sentado con el talón sin apoyar el peso.', 'Banda en el antepié, anclada por dentro.', 'Lleva la planta hacia fuera sin girar la rodilla.', 'Vuelve despacio.'] });
  E.eversionPF = de(E.eversion, { titulo: 'Eversión con el pie en flexión plantar', como: ['Sentado con el pie apuntando hacia abajo (de puntillas).', 'Banda en el antepié, anclada por dentro.', 'Lleva la planta hacia fuera empujando también con la base del dedo gordo.', 'Vuelve despacio.'] });
  E.eversionDF = de(E.eversion, { titulo: 'Eversión con el pie en flexión dorsal', como: ['Sentado con la punta del pie levantada hacia la espinilla.', 'Banda en el antepié, anclada por dentro.', 'Lleva el borde externo hacia arriba y hacia fuera.', 'Vuelve despacio.'] });
  E.inversion = de(tobillo, { titulo: 'Inversión del pie con banda', a: { gp: 10 }, b: { gp: -28 },
    delante: (J, p) => banda([110, 330], enPie(J.A, p.gp, 44, 72)) + texto(560, 60, 'Pierna derecha vista de frente'),
    dato: ['Inversión', p => grados(10 - p.gp)],
    fases: ['Pie en posición neutra', 'Gira la planta hacia dentro', 'Mantén sin mover la pierna', 'Vuelve despacio'],
    como: ['Sentado, con la punta del pie algo hacia abajo.', 'Banda en el antepié, anclada por fuera.', 'Lleva la planta hacia dentro sin girar la rodilla.', 'Vuelve despacio.'] });
  const toallaSVG = (J, p, k) => `<path d="M${330 - 55 * k} 313H640" stroke="#7fb4e6" stroke-width="9" stroke-linecap="round" stroke-dasharray="26 5"/>`;
  E.toalla = de(piePlano, { titulo: 'Arrugar una toalla con los dedos', fondo: suelo(318), base: { pi: 88, pie: 3 }, a: { dd: -14 }, b: { dd: 18 }, detras: toallaSVG,
    dato: ['Flexión de los dedos', p => grados(p.dd + 14)], sigue: 'D',
    fases: ['Dedos estirados', 'Agarra la toalla y arrástrala', 'Dedos encogidos: aprieta', 'Suelta y estira'],
    como: ['Sentado, con el pie sobre una toalla.', 'Talón fijo.', 'Encoge los dedos para traer la toalla.', 'Estira y repite.'] });
  E.dedosCortos = de(E.toalla, { titulo: 'Pie corto con agarre de dedos', como: ['Sentado con el pie sobre una toalla fina y el tobillo relajado.', 'Talón fijo.', 'Flexiona los dedos 2-5 por su primera articulación media, sin apretar las puntas en garra.', 'Mantén y suelta.'] });
  E.gordoBanda = de(piePlano, { titulo: 'Flexión del dedo gordo con banda', fondo: suelo(352) + caja(150, 316, 270, 36), base: { pi: 88, pie: 3 }, a: { dd: -30 }, b: { dd: 40 }, delante: J => banda([590, 150], J.D),
    dato: ['Flexión del dedo gordo', p => grados(p.dd + 30)], sigue: 'D',
    fases: ['Dedo estirado', 'Flexiona el dedo gordo contra la banda', 'Mantén', 'Vuelve despacio'],
    como: ['Pie apoyado con el dedo gordo fuera del borde de un libro.', 'Banda bajo la punta del dedo, tirando hacia arriba.', 'Flexiona el dedo gordo entero, punta incluida.', 'Vuelve despacio.'] });
  E.gordoSuelo = de(piePlano, { titulo: 'Presionar el suelo con el dedo gordo', fondo: suelo(318), base: { pi: 88, pie: 3 }, a: { dd: 0 }, b: { dd: 10 },
    detras: () => caja(400, 311, 210, 7, '#e4e8f0') + texto(505, 345, 'tira de papel: intenta que no te la quiten'),
    dato: ['Presión contra el suelo', (p, J, k) => pct(k)],
    fases: ['Dedo relajado', 'Presiona la base del dedo gordo contra el suelo', 'Mantén 3-5 segundos', 'Relaja'],
    como: ['Pon una tira de papel bajo el dedo gordo.', 'Presiona hacia abajo sin encoger la punta.', 'Alguien (o tu mano) intenta sacar el papel.', 'Relaja y repite.'] });

  // ───────── Músculo principal de cada ejercicio ─────────
  // a: puntos por los que pasa el músculo en la figura [segmento, fracción, desplazamiento]
  const M = (ex, w, fib, a, porque, nota, profundo) => ({ ex, w, fib, a, porque, nota, profundo });
  const ROT = 'Los rotadores externos profundos trabajan <b>siempre en grupo</b>: ningún ejercicio aísla solo a este. Aquí se resalta para ver dónde está y cuándo actúa.';
  const VASTOS = 'Las cuatro porciones del cuádriceps extienden juntas la rodilla: no se puede aislar un vasto.';
  const DEDO = 'El extensor largo y el corto trabajan juntos; el ejercicio no los separa del todo.';
  const MUSCULO = {
    gmed: M('abdLado', 30, 'abanico', [['tr', 0.24, 18], ['tr', 0.05, 26], ['mu', 0.15, -13]], 'La pierna se separa de la línea media (<b>abducción</b>) contra la gravedad: es la función principal de todo el músculo.', 'Ayudan: glúteo menor y tensor de la fascia lata.'),
    gmin: M('abdLadoRI', 22, 'abanico', [['tr', 0.14, 14], ['tr', 0.02, 21], ['mu', 0.11, -13]], 'Combina <b>abducción</b> con <b>rotación interna</b>, la acción de sus fibras anteriores (la más importante según los apuntes).', 'El glúteo medio trabaja a la vez: están uno encima del otro. Este queda debajo.', true),
    tfl: M('abdPie', 18, 'largo', [['tr', 0.1, -20], ['mu', 0.12, 19], ['mu', 0.4, 17]], 'Separar la pierna llevándola algo adelante une <b>abducción y flexión</b> de cadera y tensa la fascia lata.', 'Ayudan: glúteos medio y menor.'),
    piriforme: M('almeja', 18, 'abanico', [['tr', 0.08, 6], ['mu', 0.04, -2], ['mu', 0.14, -8]], 'Abrir la rodilla es <b>rotación externa y abducción</b> de cadera, sus dos funciones.', 'Con más de 90° de flexión su acción de rotación cambia: no flexiones tanto la cadera. Ayudan glúteo medio y los demás rotadores.', true),
    gemsup: M('rotSentado', 13, 'largo', [['pel', 0.4, -10], ['pel', 0.05, -9], ['pel', -0.28, -5]], 'Con la cadera flexionada, lleva el pie hacia dentro: <b>rotación externa</b> de cadera.', ROT, true),
    geminf: M('rotSentado', 13, 'largo', [['pel', 0.4, 13], ['pel', 0.05, 9], ['pel', -0.28, 0]], '<b>Rotación externa</b> de cadera contra la banda, a la vez que estabiliza la articulación.', ROT, true),
    obtint: M('rotSentado', 18, 'abanico', [['pel', -0.3, -1], ['pel', 0.12, 2], ['pel', 0.62, 6]], 'Su función es la <b>rotación externa</b> de cadera, que es justo el movimiento contra la banda.', ROT, true),
    obtext: M('rotProno', 16, 'abanico', [['pel', -0.25, -6], ['pel', 0.12, 4], ['pel', 0.55, 6]], '<b>Rotación externa</b> de cadera contra resistencia.', ROT, true),
    cuadfem: M('rotProno', 20, 'largo', [['pel', -0.28, 10], ['pel', 0.05, 12], ['pel', 0.38, 14]], 'Con la cadera extendida, gira la cadera hacia fuera: <b>rotación externa</b>, una de sus tres funciones.', ROT, true),
    sartorio: M('talonRodilla', 12, 'largo', [['tr', 0.08, -18], ['mu', 0.3, 6], ['mu', 0.8, -13], ['pi', 0.14, -11]], 'Reúne a la vez casi todas sus funciones: <b>flexión, abducción y rotación externa</b> de cadera con <b>flexión de rodilla</b>.', 'Ayudan: flexores de cadera y otros abductores.'),
    rectofem: M('sissy', 18, 'bipenna', [['tr', 0.06, 12], ['mu', 0.3, -18], ['mu', 0.75, -16], ['mu', 1, -13], ['pi', 0.1, -11]], '<b>Extiende la rodilla</b> mientras la cadera se mantiene extendida, así el recto femoral queda estirado y muy exigido.', 'Ayudan los tres vastos. Empieza con poco recorrido; evita si duele la rodilla.'),
    vastolat: M('prensa', 20, 'penna', [['mu', 0.08, -5], ['mu', 0.45, -14], ['mu', 0.92, -11], ['pi', 0.07, -10]], '<b>Extensión de rodilla</b> con mucha carga. El vasto lateral es una de las porciones más grandes.', VASTOS),
    vastomed: M('extTerminal', 18, 'penna', [['mu', 0.42, -10], ['mu', 0.75, -16], ['mu', 0.98, -9], ['pi', 0.08, -9]], '<b>Extensión de rodilla</b> hasta el final, con atención a la contracción de la parte interna del muslo.', VASTOS),
    vastoint: M('extMaquina', 17, 'penna', [['mu', 0.12, -9], ['mu', 0.55, -12], ['mu', 0.98, -11], ['pi', 0.08, -10]], '<b>Extensión de rodilla</b> con la cadera flexionada: el recto femoral queda acortado y los vastos asumen más trabajo.', VASTOS + ' Queda debajo del recto femoral.', true),
    pectineo: M('aduccPolea', 20, 'largo', [['pel', 0.42, -8], ['mu', 0.08, -10], ['mu', 0.24, -8]], 'Cruzar la pierna por delante une <b>aducción y flexión</b> de cadera.', 'Trabaja junto con los demás aductores.'),
    gracil: M('aduccMaquina', 12, 'largo', [['pel', 0.46, 6], ['mu', 0.5, -14], ['mu', 1, -16], ['pi', 0.18, -12]], '<b>Aducción</b> de cadera contra la resistencia de la máquina.', 'Trabaja junto con los demás aductores; ninguna máquina lo aísla.'),
    admayor: M('sumo', 30, 'abanico', [['pel', 0.44, 10], ['mu', 0.4, -12], ['mu', 0.96, -14]], 'Con las piernas muy abiertas, al subir hace <b>extensión y aducción</b> de cadera, con las rodillas hacia fuera (<b>rotación externa</b>).', 'Ayudan: glúteo mayor y cuádriceps.'),
    admediano: M('copenhague', 22, 'abanico', [['mu', 0, 7], ['mu', 0.34, 17], ['mu', 0.62, 10]], 'La pierna de arriba aprieta contra el banco: <b>aducción</b> de cadera con todo el peso del cuerpo.', 'Trabaja junto con los demás aductores.'),
    admenor: M('aduccLado', 20, 'abanico', [['mu', 0, -4], ['mu', 0.22, -15], ['mu', 0.46, -9]], 'Subir la pierna de abajo es <b>aducción</b> pura de cadera contra la gravedad.', 'Trabaja junto con los demás aductores. Queda en profundidad.', true),
    semiten: M('curlTumbado', 14, 'largo', [['tr', 0.02, -13], ['mu', 0.35, 15], ['mu', 0.8, 13], ['pi', 0.14, 8]], '<b>Flexión de rodilla</b> contra resistencia. Puedes girar un poco las puntas hacia dentro (rotación interna).', 'Trabajan a la vez semimembranoso y bíceps femoral.'),
    semimem: M('rumano', 18, 'penna', [['tr', 0.02, -12], ['mu', 0.45, 16], ['mu', 0.95, 13], ['pi', 0.07, 9]], '<b>Extensión de cadera</b> desde una posición de gran estiramiento.', 'Trabajan a la vez semitendinoso, bíceps femoral y glúteo mayor.'),
    biceps: M('nordico', 19, 'largo', [['tr', 0.02, -12], ['mu', 0.4, 16], ['mu', 0.82, 15], ['pi', 0.12, 8]], 'Las dos cabezas frenan la extensión de la rodilla: trabajo intenso de los <b>flexores de rodilla</b>.', 'Trabajan a la vez semitendinoso y semimembranoso.'),
    popliteo: M('rotTibial', 14, 'abanico', [['mu', 0.93, 7], ['pi', 0.05, 12], ['pi', 0.2, 3]], 'Gira la tibia hacia dentro con la rodilla flexionada: <b>rotación interna de rodilla</b>.', 'Ayudan semitendinoso y semimembranoso. Está detrás de la rodilla, en profundidad.', true),
    tibant: M('tibAnt', 36, 'penna', [['pi', 0.03, -20], ['pi', 0.32, -38], ['pi', 0.7, -27], ['pi', 0.98, -30], ['pie', 0.36, -15]], '<b>Flexión dorsal</b> del tobillo contra el peso del cuerpo: es el principal flexor dorsal.', 'Ayudan los extensores de los dedos.'),
    extlargodedos: M('dorsiBanda', 26, 'penna', [['pi', 0.05, -14], ['pi', 0.4, -30], ['pi', 0.97, -26], ['pie', 0.5, -18], ['dd', 0.8, -8]], '<b>Extiende los dedos 2-5</b> a la vez que hace <b>flexión dorsal y eversión</b>.', 'Ayudan tibial anterior y tercer peroneo.'),
    extlargo1: M('extGordo', 22, 'penna', [['pi', 0.2, -24], ['pi', 0.97, -34], ['pie', 0.55, -24], ['dd', 0.85, -11]], '<b>Extensión del dedo gordo</b> contra resistencia, en sus dos articulaciones.', DEDO),
    extcortodedos: M('extCortos', 24, 'largo', [['pie', 0.06, -22], ['pie', 0.45, -28], ['dd', 0.4, -12]], '<b>Flexión dorsal de los dedos 2-4</b> contra resistencia.', DEDO),
    extcorto1: M('extGordoCorto', 20, 'largo', [['pie', 0.08, -22], ['pie', 0.55, -26], ['dd', 0.3, -12]], '<b>Flexión dorsal del primer dedo</b> desde su base.', DEDO),
    gastro: M('talonesPie', 26, 'penna', [['mu', 0.88, 12], ['pi', 0.2, 18], ['pi', 0.52, 13], ['pi', 0.98, 9], ['pie', -0.2, 3]], '<b>Flexión plantar</b> con la rodilla estirada: así el gastrocnemio está largo y puede hacer más fuerza.', 'Ayuda el sóleo.'),
    soleo: M('talonesSentado', 22, 'bipenna', [['pi', 0.1, 10], ['pi', 0.45, 17], ['pi', 0.97, 9], ['pie', -0.2, 3]], '<b>Flexión plantar</b> con la rodilla flexionada: el gastrocnemio queda acortado y el sóleo hace casi todo el trabajo.', 'El sóleo no cruza la rodilla, por eso no pierde fuerza al flexionarla.'),
    plantar: M('talonesPie', 8, 'largo', [['mu', 0.85, 8], ['pi', 0.12, 13], ['pi', 0.6, 14], ['pi', 0.98, 8], ['pie', -0.2, 2]], 'Participa en la <b>flexión plantar</b> junto al tríceps sural.', 'Según los apuntes su flexión plantar es <b>muy poco significativa</b>: no existe un ejercicio que lo entrene como músculo principal.', true),
    perlargo: M('eversionPF', 22, 'penna', [['pi', 0.02, 22], ['pi', 0.45, 32], ['pi', 0.98, 26], ['pf', -48, 66], ['pf', 22, 92]], '<b>Eversión con flexión plantar</b>. Su tendón cruza la planta hasta la base del primer dedo.', 'Ayuda el peroneo corto.'),
    percorto: M('eversion', 20, 'penna', [['pi', 0.42, 25], ['pi', 0.75, 31], ['pi', 0.98, 24], ['pf', -44, 48], ['pf', -54, 70]], '<b>Eversión</b> del pie contra la banda.', 'Ayuda el peroneo largo.'),
    pertercero: M('eversionDF', 15, 'penna', [['pi', 0.62, 14], ['pi', 0.92, 9], ['pf', -22, 32], ['pf', -48, 64]], '<b>Eversión con flexión dorsal</b>: las dos funciones de este músculo.', 'Ayuda el extensor largo de los dedos.'),
    tibpost: M('inversion', 18, 'bipenna', [['pi', 0.15, -5], ['pi', 0.6, -16], ['pi', 0.98, -26], ['pf', 42, 40], ['pf', 18, 64]], '<b>Inversión</b> del pie: es el principal inversor junto con el tibial anterior, y en flexión plantar trabaja sobre todo él.', 'Está en profundidad, detrás de la tibia.', true),
    flexlargodedos: M('toalla', 22, 'penna', [['pi', 0.25, 20], ['pi', 0.95, 26], ['pie', 0.12, 22], ['pie', 0.9, 20], ['dd', 0.92, 9]], '<b>Flexiona los dedos</b> incluida la falange distal, donde se inserta.', 'Trabaja junto con el flexor corto de los dedos.'),
    flexlargo1: M('gordoBanda', 20, 'penna', [['pi', 0.4, 18], ['pi', 0.95, 26], ['pie', 0.15, 22], ['pie', 0.95, 18], ['dd', 0.9, 9]], '<b>Flexión del dedo gordo</b> hasta la falange distal, que solo él puede mover.', 'Ayuda el flexor corto del primer dedo.'),
    flexcortodedos: M('dedosCortos', 26, 'largo', [['pie', -0.14, 24], ['pie', 0.48, 29], ['dd', 0.45, 11]], '<b>Flexión plantar de los dedos 2-5</b> desde la planta del pie.', 'El flexor largo de los dedos también actúa; no se pueden separar del todo.'),
    flexcorto1: M('gordoSuelo', 22, 'largo', [['pie', 0.36, 25], ['pie', 0.7, 25], ['dd', 0.15, 10]], '<b>Flexión plantar del primer dedo</b> por su base, sin doblar la punta.', 'El flexor largo del primer dedo también ayuda.')
  };

  // ───────── Pantalla ─────────
  const estilo = document.createElement('style');
  estilo.textContent = `
    #ejg { position:fixed; inset:0; z-index:10; display:grid; grid-template-columns:1fr 380px; grid-template-rows:100%; background:var(--fondo); }
    #ejg[hidden] { display:none; }
    #ejgLienzo { display:flex; flex-direction:column; min-width:0; min-height:0; padding:16px; gap:10px; }
    #ejgLienzo svg { flex:1; min-height:0; width:100%; }
    #ejgFase { text-align:center; font-size:22px; font-weight:600; }
    #ejgBotones { display:flex; gap:8px; justify-content:center; flex-wrap:wrap; }
    #ejg ol { margin:8px 0 0; padding-left:20px; }
    #ejg h1 { font-size:24px; }
    #ejgMedidor { height:14px; border-radius:7px; background:#2e3441; overflow:hidden; margin-top:6px; }
    #ejgMedidor div { height:100%; width:0; background:#ff4d3d; }
    #ejg .ejgDato { display:flex; justify-content:space-between; gap:12px; margin-top:16px; }`;
  document.head.appendChild(estilo);
  const capa = document.createElement('div');
  capa.id = 'ejg'; capa.hidden = true;
  capa.innerHTML = `
    <div id="ejgLienzo">
      <div id="ejgFase" role="status"></div>
      <svg id="ejgSvg" viewBox="0 0 700 440" role="img"></svg>
      <div id="ejgBotones">
        <button class="principal" id="ejgVolver">Volver a la anatomía</button>
        <button id="ejgPausa">Pausa</button>
        <button id="ejgLento" aria-pressed="false">Cámara lenta</button>
      </div>
    </div>
    <aside>
      <p class="grupo" id="ejgMiga"></p>
      <h1 id="ejgTitulo"></h1>
      <div class="ejgDato"><span>Trabajo del músculo</span><b id="ejgNivel"></b></div>
      <div id="ejgMedidor"><div></div></div>
      <div class="ejgDato"><span id="ejgDatoNombre"></span><b id="ejgDato"></b></div>
      <section style="border-color:var(--musculo)"><h2>Cómo se hace</h2><ol id="ejgComo"></ol></section>
      <section style="border-color:var(--origen)"><h2 id="ejgPorqueTitulo"></h2><p id="ejgPorque"></p><p class="aviso" id="ejgNota"></p></section>
      <p class="aviso">Ejercicio elegido para esta app (no está en los apuntes). Figura esquemática; el color y la barra son orientativos, no una medición. Contorno discontinuo: músculo profundo.</p>
    </aside>`;
  document.body.appendChild(capa);
  const $ = id => document.getElementById(id);

  let activo = null; // { m: músculo, ex, def }

  function postura(ex, k) {
    const p = Object.assign({}, ex.base);
    for (const n of new Set([...Object.keys(ex.a), ...Object.keys(ex.b)])) {
      const a = ex.a[n], b = ex.b[n] === undefined ? a : ex.b[n];
      p[n] = Array.isArray(a) ? mezcla(a, b, k) : a + (b - a) * k;
    }
    return p;
  }

  function dibujar(k, trabajo) {
    const { ex, def, m } = activo;
    const p = postura(ex, k), J = articular(p, ex);
    let o = `<defs><filter id="ejgBrillo" x="-60%" y="-60%" width="220%" height="220%"><feGaussianBlur stdDeviation="9"/></filter>
      <marker id="ejgPunta" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="5" markerHeight="5" orient="auto"><path d="M0 0L10 5L0 10z" fill="#38a5ff"/></marker></defs>`;
    o += ex.fondo || '';
    if (ex.detras) o += ex.detras(J, p, k);
    if (ex.tobillo) o += linea([J.K, J.A], '#8d97ab', ex.anchos.pi) + pieDeFrente(J, p.gp);
    else o += figura(J, p, ex);
    if (ex.delante) o += ex.delante(J, p, k);
    const musculo = dibujarMusculo(J, p, def, trabajo);
    o += musculo.svg;
    if (ex.sigue && activo.sentido) {
      // Flecha con el recorrido que sigue una articulación.
      const pts = [];
      for (let i = 0; i <= 10; i++) pts.push(articular(postura(ex, i / 10), ex)[ex.sigue]);
      if (activo.sentido < 0) pts.reverse();
      const u = unidad(pts[0], pts[10]), aparte = [u[1] * 26, -u[0] * 26];
      o += linea(pts.map(q => mas(q, aparte)), '#38a5ff', 3.5, 'stroke-dasharray="7 6" marker-end="url(#ejgPunta)" opacity=".9"');
    }
    const c = musculo.centro;
    o += `<path d="M350 412L${xy(c)}" stroke="#ff6a5c" stroke-width="1.6" fill="none"/>` + circulo(c, 3.5, '#ff6a5c');
    o += `<text x="350" y="430" fill="#ff8478" font-weight="700" font-size="17" text-anchor="middle" font-family="Segoe UI, sans-serif">${m.n} · músculo principal</text>`;
    $('ejgSvg').innerHTML = o;
    $('ejgDato').textContent = ex.dato[1](p, J, k);
    $('ejgNivel').textContent = trabajo > 0.85 ? 'Máximo' : trabajo > 0.55 ? 'Alto' : 'Bajo';
    $('ejgMedidor').firstChild.style.width = (trabajo * 100) + '%';
  }

  // Ciclo: pausa, ida, pausa y vuelta. En los ejercicios "invertir" el esfuerzo principal está en la vuelta o el punto bajo.
  const suave = x => x * x * (3 - 2 * x);
  function pintar(t) {
    t %= 6.4;
    const ex = activo.ex, inv = ex.invertir;
    let k, trabajo, fase, sentido = 0;
    if (t < 0.8) { k = 0; trabajo = 0.25; fase = 0; }
    else if (t < 2.6) { const s = suave((t - 0.8) / 1.8); k = s; trabajo = inv ? 0.35 + 0.55 * s : 0.5 + 0.45 * s; fase = 1; sentido = 1; }
    else if (t < 4.2) { k = 1; trabajo = inv ? 0.9 : 1; fase = 2; }
    else { const s = suave((t - 4.2) / 2.2); k = 1 - s; trabajo = inv ? 1 - 0.7 * s * s : 0.75 - 0.5 * s; fase = 3; sentido = -1; }
    activo.sentido = sentido;
    $('ejgFase').textContent = ex.fases[fase];
    dibujar(k, trabajo);
  }

  let reloj = 0, anterior = null, pausado = false, velocidad = 1, turno = 0;
  function bucle(ahora, mio) {
    if (capa.hidden || mio !== turno) return;
    if (anterior !== null && !pausado) reloj += (ahora - anterior) / 1000 * velocidad;
    anterior = ahora;
    pintar(reloj);
    requestAnimationFrame(t => bucle(t, mio));
  }

  function preparar(m) {
    const def = MUSCULO[m.id], ex = E[def.ex];
    activo = { m, def, ex, sentido: 0 };
    $('ejgMiga').textContent = 'Ejercicio principal · ' + m.n;
    $('ejgTitulo').textContent = ex.titulo;
    $('ejgDatoNombre').textContent = ex.dato[0];
    $('ejgComo').innerHTML = ex.como.map(t => `<li>${t}</li>`).join('');
    $('ejgPorqueTitulo').textContent = 'Por qué trabaja este músculo';
    $('ejgPorque').innerHTML = def.porque;
    $('ejgNota').innerHTML = def.nota;
    $('ejgSvg').setAttribute('aria-label', ex.titulo + ', con el músculo ' + m.n + ' resaltado');
    capa.hidden = false;
  }
  function cerrar() { if (capa.hidden) return; capa.hidden = true; $('verEjercicio').focus(); }

  window.Ejercicios = {
    titulo: id => id === 'gmax' ? 'hip thrust' : E[MUSCULO[id].ex].titulo.toLowerCase(),
    abrir(m) {
      if (m.id === 'gmax') { window.HipThrust(); return; }
      preparar(m);
      reloj = 0; anterior = null; pausado = false; $('ejgPausa').textContent = 'Pausa';
      pintar(0);
      const mio = ++turno;
      requestAnimationFrame(t => bucle(t, mio));
    },
    // Solo para comprobaciones.
    fijar(m, t) { if (m.id === 'gmax') { window.HipThrust.fijar(t); return; } preparar(m); pintar(t); },
    cerrar() { cerrar(); const g = $('ejercicio'); if (g && !g.hidden) $('ejVolver').click(); }
  };
  $('ejgVolver').addEventListener('click', cerrar);
  addEventListener('keydown', e => { if (e.key === 'Escape') cerrar(); });
  $('ejgPausa').addEventListener('click', () => { pausado = !pausado; $('ejgPausa').textContent = pausado ? 'Seguir' : 'Pausa'; });
  $('ejgLento').addEventListener('click', () => {
    velocidad = velocidad === 1 ? 0.4 : 1;
    $('ejgLento').setAttribute('aria-pressed', velocidad < 1);
    $('ejgLento').textContent = velocidad < 1 ? 'Velocidad normal' : 'Cámara lenta';
  });
})();
