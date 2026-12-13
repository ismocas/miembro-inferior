// Ejercicios animados (figura articulada 2D, esquemática). El color indica trabajo relativo, no es una medición.
(function () {
  // ───────── Geometría ─────────
  const rad = g => g * Math.PI / 180;
  const mas = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k];
  const dir = g => [Math.cos(rad(g)), Math.sin(rad(g))];
  const unidad = (a, b) => { const d = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / d, (b[1] - a[1]) / d]; };
  const mezcla = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];
  const atan2g = (a, b) => Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI;
  const xy = p => p[0].toFixed(1) + ' ' + p[1].toFixed(1);
  const linea = (pts, color, ancho, extra = '') => `<path d="M${pts.map(xy).join('L')}" fill="none" stroke="${color}" stroke-width="${ancho}" stroke-linecap="round" stroke-linejoin="round" ${extra}/>`;
  const circulo = (c, r, color, extra = '') => `<circle cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" r="${r}" fill="${color}" ${extra}/>`;
  const caja = (x, y, w, h, color = '#4a5265') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="7" fill="${color}"/>`;
  const suelo = (y = 385) => `<rect x="20" y="${y}" width="660" height="4" fill="#3b4252"/>`;
  const banda = (fijo, movil) => caja(fijo[0] - 7, fijo[1] - 16, 14, 32, '#6b7385') + linea([fijo, movil], '#3fbf8f', 5) + circulo(movil, 7, '#3fbf8f');
  const texto = (x, y, t, color = '#a3abba', tam = 15) => `<text x="${x}" y="${y}" fill="${color}" font-size="${tam}" text-anchor="middle" font-family="Segoe UI, sans-serif">${t}</text>`;

  const LARGOS = { tr: 110, mu: 95, pi: 90, pie: 38, dd: 14, br: 60, an: 55, mn: 20 };
  const ANCHOS = { tr: 46, mu: 36, pi: 25, pie: 16, dd: 13, br: 16, an: 13 };

  // ───────── Antebrazo y mano de cerca (miembro superior) ─────────
  // "lado": antebrazo visto de lado (E codo, W muñeca, Mn nudillos, F índice, G resto de dedos, P pulgar).
  // "frente": mano vista por la palma, dedos hacia arriba (B/Q dedos, P pulgar).
  const LMANO = { an: 300, mn: 92, f1: 46, f2: 30, f3: 24, p1: 42, p2: 34, p3: 28 };
  function articularMano(p, ex) {
    const L = Object.assign({}, LMANO, ex.largos), J = {};
    const v = (n, def) => p[n] !== undefined ? p[n] : def;
    if (ex.cerca === 'arriba') {
      // Tronco visto desde arriba (delante = arriba de la pantalla); "giro" lo rota entero (p. ej. tumbado de lado).
      const c = ex.centro || [350, 235], e = ex.escala || 1, g = rad(ex.giro || 0);
      const R = (x, y) => [c[0] + e * (x * Math.cos(g) - y * Math.sin(g)), c[1] + e * (x * Math.sin(g) + y * Math.cos(g))];
      J.S = R(0, 0); J.O = R(125, 0); J.O2 = R(-125, 0); J.E = R(121, -22);
      const an = v('an', -90);
      const d = dir(an);
      J.W = R(121 + d[0] * L.an, -22 + d[1] * L.an);
      J.Mn = R(121 + d[0] * (L.an + 34), -22 + d[1] * (L.an + 34));
      J.cu = R(0, 15); J.cab = R(0, -7); J.nar = [R(-12, -44), R(0, -64), R(12, -44)];
      J.giro = ex.giro || 0; J.esc = e;
      return J;
    }
    if (ex.cerca === 'frente') {
      J.W = p.W || [330, 330];
      J.E = mas(J.W, [0, 1], L.an);
      J.Mn = mas(J.W, [0, -1], L.mn);
      [[-27, 92], [-9, 102], [9, 96], [26, 78]].forEach(([x, largo], i) => {
        J['B' + i] = mas(J.W, [x, -L.mn + Math.abs(x) * 0.15]);
        J['Q' + i] = mas(J['B' + i], dir(-90 + (i - 1.3) * v('sep', 4)), largo);
      });
      J.P0 = mas(J.W, [-30, -14]);
      let g = v('ta', -120); J.P1 = mas(J.P0, dir(g), L.p1);
      g += v('tb', 10); J.P2 = mas(J.P1, dir(g), L.p2);
      g += v('tc', 10); J.P3 = mas(J.P2, dir(g), L.p3);
      return J;
    }
    J.E = p.E || [110, 262];
    const an = v('an', 0), mu = v('mu', an), pal = v('palma', 1);
    J.W = mas(J.E, dir(an), L.an);
    J.Mn = mas(J.W, dir(mu), L.mn);
    const u = dir(mu);
    J.nP = [-u[1] * pal, u[0] * pal];   // hacia la palma
    J.Pu = mas(J.W, u, L.mn * 0.72);    // centro del puño
    const dedo = (pre, desde, a, b, c) => {
      let g = mu, q = desde;
      [[a, L.f1], [b, L.f2], [c, L.f3]].forEach(([d, l], i) => { g += pal * d; q = mas(q, dir(g), l); J[pre + (i + 1)] = q; });
    };
    dedo('F', J.Mn, v('d1', 8), v('d2', 10), v('d3', 8));
    J.Mn2 = mas(J.Mn, u, -6);
    dedo('G', J.Mn2, v('o1', v('d1', 8)), v('o2', v('d2', 10)), v('o3', v('d3', 8)));
    J.P0 = mas(mezcla(J.W, J.Mn, 0.2), J.nP, 16);
    let g = mu + pal * v('t0', 28); J.P1 = mas(J.P0, dir(g), L.p1);
    g += pal * v('t1', 10); J.P2 = mas(J.P1, dir(g), L.p2);
    g += pal * v('t2', 10); J.P3 = mas(J.P2, dir(g), L.p3);
    return J;
  }
  const CLARO = '#aab3c5', OSCURO = '#7b859a', CONTORNO = '#4b5366';
  const trazo = (pts, color, ancho) => linea(pts, CONTORNO, ancho + 4) + linea(pts, color, ancho);
  // ───────── Dibujo detallado: brazo, antebrazo y mano con tonos distintos ─────────
  const TONO = { brazo: '#6f7890', ante: '#9aa4b8', mano: '#cfd5df', dedos: '#bcc4d1', pulgar: '#e3e7ee' };
  const BORDE = `stroke="${CONTORNO}" stroke-width="3" stroke-linejoin="round"`;
  // Puntos útiles de la mano (a: a lo largo de la mano, b: hacia la palma).
  function puntosMano(J) {
    const u = unidad(J.W, J.Mn), g = (a, b) => mas(mas(J.W, u, a), J.nP, b);
    const A = g(66, 26), z = [22, -16];
    return { u, g, A, z, pulgar: g(40, 42), lejos: mas(A, z), cerca: mas(A, z, -1), mango: mas(J.W, u, 68), n: [-u[1], u[0]] };
  }
  // Texto escrito encima de una pieza, girado con ella y nunca boca abajo.
  const textoEn = (pt, ang, t, tam = 15) => { if (ang > 90) ang -= 180; if (ang < -90) ang += 180;
    return `<text transform="translate(${xy(pt)}) rotate(${ang.toFixed(1)})" fill="#2b3140" font-size="${tam}" font-weight="600" text-anchor="middle" dominant-baseline="middle" font-family="Segoe UI, sans-serif">${t}</text>`; };
  const una = (c, ang, rx = 6, ry = 4.5) => `<ellipse cx="${c[0].toFixed(1)}" cy="${c[1].toFixed(1)}" rx="${rx}" ry="${ry}" transform="rotate(${ang.toFixed(1)} ${xy(c)})" fill="#f7f8fb" stroke="#9aa4b8" stroke-width="1.5"/>`;
  const pliegue = (a, b, k, ancho) => { const q = mezcla(a, b, k), u = unidad(a, b), n = [-u[1], u[0]]; return linea([mas(q, n, -ancho), mas(q, n, ancho)], '#7b859a', 1.6); };
  function brazoDetalle(J, p, ex) {
    const E = J.E, W = J.W, ua = unidad(E, W), pal = p.palma === undefined ? 1 : p.palma;
    const palmaA = [-ua[1] * pal, ua[0] * pal];
    const f = (k, a) => mas(mezcla(E, W, k), palmaA, a);
    let o = '';
    if (ex.brazo !== undefined) o += trazo([E, mas(E, dir(ex.brazo), ex.largoBrazo || 90)], TONO.brazo, 62);
    // Antebrazo: más ancho en el codo que en la muñeca, con el olécranon atrás.
    o += circulo(mas(E, palmaA, -1), 33, TONO.ante, BORDE) + circulo(mas(mas(E, ua, -14), palmaA, -22), 13, TONO.ante, BORDE);
    o += `<path d="M${xy(f(0, 33))}C${xy(f(0.35, 37))} ${xy(f(0.75, 24))} ${xy(f(1, 21))}L${xy(f(1.02, -21))}C${xy(f(0.75, -25))} ${xy(f(0.35, -35))} ${xy(f(0, -35))}Z" fill="${TONO.ante}"/>`;
    o += `<path d="M${xy(f(0, 33))}C${xy(f(0.35, 37))} ${xy(f(0.75, 24))} ${xy(f(1, 21))}M${xy(f(1.02, -21))}C${xy(f(0.75, -25))} ${xy(f(0.35, -35))} ${xy(f(0, -35))}" fill="none" ${BORDE}/>`;
    o += textoEn(f(ex.textoAnte || 0.42, ex.ladoTexto === undefined ? -12 : ex.ladoTexto), atan2g(E, W), 'antebrazo');
    if (ex.puno === 'martillo') return o + punoMartillo(J, ex.palmaVista);
    if (ex.puno) return o + punoPerfil(J);
    return o + manoAbierta(J, p, ex);
  }
  // Puño visto por el lado del pulgar, cerrado alrededor de un mango que se ve de frente.
  function punoPerfil(J) {
    const { g } = puntosMano(J), C = pts => curva(pts.map(([a, b]) => g(a, b)), 24);
    const contorno = C([[-4, -21], [30, -25], [62, -25], [80, -18], [90, -2], [92, 22], [88, 44], [74, 56], [54, 56], [40, 46], [22, 30], [-4, 21]]);
    let o = `<path d="M${contorno.map(xy).join('L')}Z" fill="${TONO.mano}" ${BORDE}/>` + linea([g(1, -19), g(1, 19)], '#5c6579', 2.5);
    o += trazo(C([[78, -6], [88, 14], [84, 38], [64, 48], [48, 42]]), '#aeb7c6', 18);
    o += linea(C([[82, 30], [90, 30]]), '#7b859a', 2) + linea(C([[64, 42], [66, 54]]), '#7b859a', 2);
    o += trazo(C([[10, 17], [26, 34], [46, 46], [64, 47]]), TONO.pulgar, 18);
    return o + una(g(62, 48), atan2g(J.W, J.Mn));
  }
  // Puño con agarre neutro (martillo), visto por el dorso: nudillos delante y pulgar en el borde (lado -n).
  // palmaVista: se ve la palma (yemas de los dedos y pliegues) en vez del dorso (nudillos).
  function punoMartillo(J, palmaVista) {
    const u = unidad(J.W, J.Mn), n = [-u[1], u[0]], h = (a, b) => mas(mas(J.W, u, a), n, b), C = pts => curva(pts.map(([a, b]) => h(a, b)), 24);
    const palma = C([[-4, -23], [30, -28], [58, -28], [62, 0], [58, 28], [30, 28], [-4, 23]]);
    let o = `<path d="M${palma.map(xy).join('L')}Z" fill="${TONO.mano}" ${BORDE}/>` + linea([h(1, -21), h(1, 21)], '#5c6579', 2.5);
    if (palmaVista) {
      o += linea(C([[14, -18], [30, -6], [34, 14]]), '#8d97ab', 2) + linea(C([[22, 20], [40, 8], [54, 4]]), '#8d97ab', 2);
      [-19, -6, 7, 19].forEach(b => { o += trazo([h(58, b), h(68, b)], TONO.dedos, 11) + circulo(h(58, b), 4, '#aeb7c6'); });
    } else [-19, -6, 7, 19].forEach(b => { o += trazo([h(52, b), h(80, b)], TONO.dedos, 11) + circulo(h(80, b), 3, '#8d97ab'); });
    o += trazo(C([[6, -24], [36, -34], [66, -31]]), TONO.pulgar, 16) + una(h(64, -32), atan2g(J.W, J.Mn));
    return o;
  }
  // Mano abierta vista de lado: otros dedos detrás (más oscuros), índice delante y pulgar.
  function manoAbierta(J, p, ex) {
    const { g } = puntosMano(J), C = pts => curva(pts.map(([a, b]) => g(a, b)), 20), pal = p.palma === undefined ? 1 : p.palma;
    let o = trazo([J.Mn2, J.G1, J.G2, J.G3], '#8d97ab', 16);
    const contorno = C([[-4, -21], [40, -24], [78, -20], [94, -8], [96, 8], [80, 20], [40, 24], [-4, 21]]);
    o += `<path d="M${contorno.map(xy).join('L')}Z" fill="${TONO.mano}" ${BORDE}/>` + linea([g(1, -19), g(1, 19)], '#5c6579', 2.5);
    const dedo = (pts, color, ancho) => {
      let s = trazo(pts, color, ancho) + pliegue(pts[1], pts[2], 0, ancho * 0.5) + pliegue(pts[2], pts[3], 0, ancho * 0.5);
      const uF = unidad(pts[2], pts[3]), dorso = [uF[1] * pal, -uF[0] * pal];
      return s + una(mas(mezcla(pts[2], pts[3], 0.62), dorso, ancho * 0.28), atan2g(pts[2], pts[3]), 6, 4);
    };
    o += dedo([J.Mn, J.F1, J.F2, J.F3], TONO.dedos, 18);
    if (!ex.sinPulgar) o += dedo([J.P0, J.P1, J.P2, J.P3], TONO.pulgar, 17);
    return o;
  }  // Mancuerna vista en perspectiva: disco lejano detrás de la mano y disco cercano translúcido delante.
  const mancuernaLejos = J => { const m = puntosMano(J); return circulo(m.lejos, 36, '#353b4d', 'stroke="#6b7385" stroke-width="5"') + circulo(m.lejos, 9, '#c9d0dd') + linea([m.A, m.lejos], '#c9d0dd', 12); };
  const mancuernaCerca = () => '';

  // Rótulo con línea hasta el punto señalado.
  const rotulo = (pt, x, y, t, ancla = 'start') => linea([[x + (ancla === 'start' ? -6 : 6), y - 5], pt], '#7b859a', 1.4) + circulo(pt, 3.2, '#d6dbe4') +
    `<text x="${x}" y="${y}" fill="#d6dbe4" font-size="14" text-anchor="${ancla}" font-family="Segoe UI, sans-serif">${t}</text>`;

  // Recuadro "Visión ...": persona en posición anatómica con un ojo que indica desde dónde miramos.
  // Lateral, medial, superior e inferior: persona de frente (su lado derecho queda a la izquierda). Anterior y posterior: persona de perfil.
  function panelVision(x0, y0, vision, parte) {
    const c = '#5c6579', rojo = '#e0675c', perfil = vision === 'anterior' || vision === 'posterior';
    const dy = vision === 'superior' ? 12 : vision === 'inferior' ? -12 : 0, P = (x, y) => [x0 + x, y0 + y + dy];
    let o = caja(x0, y0, 150, 160, '#222734');
    if (perfil) {
      o += circulo(P(76, 24), 11, c) + `<path d="M${xy(P(86, 20))}L${xy(P(92, 26))}L${xy(P(86, 28))}Z" fill="${c}"/>`;
      o += `<rect x="${x0 + 66}" y="${y0 + 38 + dy}" width="20" height="46" rx="7" fill="${c}"/>` + linea([P(76, 84), P(76, 124)], c, 10);
      o += linea([P(80, 42), P(84, 64), P(87, 88)], rojo, 7) + circulo(P(88, 92), 5, rojo);
    } else {
      o += circulo(P(80, 24), 11, c) + `<rect x="${x0 + 68}" y="${y0 + 38 + dy}" width="24" height="46" rx="7" fill="${c}"/>`;
      o += linea([P(75, 84), P(73, 124)], c, 9) + linea([P(85, 84), P(87, 124)], c, 9) + linea([P(94, 42), P(100, 64), P(103, 88)], c, 7);
      o += vision === 'medial' ? linea([P(66, 42), P(52, 62), P(38, 84)], rojo, 7) + circulo(P(35, 89), 5, rojo) :
        linea([P(66, 42), P(60, 64), P(57, 88)], rojo, 7) + circulo(P(56, 93), 5, rojo);
    }
    const ojos = { lateral: [[18, 66], [46, 66]], medial: [[60, 110], [40, 94]], anterior: [[132, 66], [100, 66]], posterior: [[22, 66], [58, 66]],
      superior: [[80, -4], [80, 8]], inferior: [[80, 130], [80, 118]] };
    const [ojo, mira] = ojos[vision] || ojos.lateral;
    const a = P(...ojo), b = P(...mira), u = unidad(a, b);
    o += `<g transform="translate(${xy(a)}) rotate(${atan2g(a, b).toFixed(1)})"><path d="M-12 0Q0 -9 12 0Q0 9 -12 0Z" fill="#e4e8f0"/><circle cx="2" r="3.6" fill="#14171d"/></g>`;
    if (Math.hypot(b[0] - a[0], b[1] - a[1]) > 20) o += linea([mas(a, u, 15), mas(b, u, -4)], '#38a5ff', 2.5, 'marker-end="url(#ejgPunta)"');
    o += `<text x="${x0 + 75}" y="${y0 + 141}" fill="#e4e8f0" font-size="15" font-weight="700" text-anchor="middle" font-family="Segoe UI, sans-serif">Visión ${vision}</text>`;
    return o + texto(x0 + 75, y0 + 156, parte, '#a3abba', 12);
  }
  // Leyenda de colores.
  function leyenda(x0, y0, ancho) {
    const filas = [['brazo', TONO.brazo], ['antebrazo', TONO.ante], ['mano', TONO.mano], ['músculo principal', '#d9463a']];
    let o = caja(x0, y0, ancho, 160, '#1b1f28') + texto(x0 + ancho / 2, y0 + 24, 'Colores del dibujo', '#a3abba', 13);
    filas.forEach(([t, c], i) => { const y = y0 + 50 + i * 27; o += `<rect x="${x0 + 26}" y="${y - 13}" width="34" height="18" rx="5" fill="${c}" stroke="${CONTORNO}" stroke-width="2"/>` +
      `<text x="${x0 + 72}" y="${y}" fill="#d6dbe4" font-size="14" font-family="Segoe UI, sans-serif">${t}</text>`; });
    return o;
  }
  // Recuadro "Así se coloca": la persona entera, con la zona ampliada marcada.
  function panelContexto(x0, y0, dibujo) {
    return caja(x0, y0, 168, 160, '#222734') + dibujo + texto(x0 + 84, y0 + 17, 'Así se coloca', '#a3abba', 12);
  }
  // Persona pequeña (figura normal reducida). zona: rectángulo [x, y, ancho, alto] en coordenadas de la figura.
  function mini(x0, y0, escala, dx, dy, p, exC, antes, despues, zona) {
    const J = articular(p, exC);
    const z = zona ? `<rect x="${zona[0]}" y="${zona[1]}" width="${zona[2]}" height="${zona[3]}" rx="6" fill="none" stroke="#e4e8f0" stroke-width="${(1.3 / escala).toFixed(1)}" stroke-dasharray="7 5"/>` : '';
    return `<g transform="translate(${x0 + dx} ${y0 + dy}) scale(${escala})">${antes || ''}${figura(J, p, exC)}${despues ? despues(J) : ''}${z}</g>`;
  }
  const CTX = {
    // Sentado con el antebrazo apoyado en el banco o la mesa.
    sentado: (x0, y0, cosa) => mini(x0, y0, 0.46, -6, 24, { H: [120, 200], tr: -90, mu: 0, pi: 90, pie: 0, br: 62, an: 0 }, { manos: true, cara: 'lado', cabeza: 23 },
      caja(70, 208, 100, 12) + caja(150, 166, 95, 10) + caja(228, 176, 8, 114, '#4a5265') + `<rect x="50" y="290" width="230" height="4" fill="#3b4252"/>`,
      J => cosa === 'goma' ? linea([J.Mn, [J.Mn[0] + 10, 166]], '#3fbf8f', 4) : cosa ? circulo(J.Mn, 9, '#262b36', 'stroke="#8d97ab" stroke-width="4"') : '', [138, 134, 116, 44]),
    // Sentado con el antebrazo vertical apoyado en la mesa (mano arriba).
    manoArriba: (x0, y0) => mini(x0, y0, 0.46, -6, 24, { H: [120, 200], tr: -90, mu: 0, pi: 90, pie: 0, br: 60, an: -80 }, { manos: true, cara: 'lado' },
      caja(70, 208, 100, 12) + caja(140, 160, 105, 10) + caja(228, 170, 8, 120, '#4a5265') + `<rect x="50" y="290" width="230" height="4" fill="#3b4252"/>`, null, [134, 66, 54, 98]),
    // De pie con el brazo colgando.
    colgando: (x0, y0, cosa) => mini(x0, y0, 0.4, 28, 26, { H: [120, 170], tr: -90, mu: 90, pi: 90, pie: 0, br: 92, an: 92 }, { manos: true, cara: 'lado' },
      `<rect x="40" y="353" width="200" height="5" fill="#3b4252"/>`,
      J => cosa === 'martillo' ? linea([mas(J.Mn, [-34, 0]), mas(J.Mn, [30, 0])], '#c9d0dd', 5) + caja(J.Mn[0] - 44, J.Mn[1] - 10, 14, 20, '#6b7385') :
        cosa === 'disco' ? caja(J.Mn[0] - 4, J.Mn[1] - 4, 8, 60, '#6b7385') : '', [96, 116, 64, 120]),
    // Colgado de una barra.
    colgado: (x0, y0) => mini(x0, y0, 0.34, 44, 36, { H: [120, 225], tr: -90, mu: 100, pi: 140, pie: 70, br: -93, an: -93 }, { manos: true, cara: 'lado' },
      linea([[30, 0], [230, 0]], '#c9d0dd', 9), null, [92, -26, 64, 74]),
    // De pie con el codo a 90° pegado al costado.
    codo90: (x0, y0) => mini(x0, y0, 0.4, 28, 26, { H: [120, 170], tr: -90, mu: 90, pi: 90, pie: 0, br: 90, an: 0 }, { manos: true, cara: 'lado' },
      `<rect x="40" y="353" width="200" height="5" fill="#3b4252"/>`, J => linea([J.Mn, [235, J.Mn[1]]], '#3fbf8f', 4), [80, 40, 120, 110]),
    // Tumbado sobre el lado izquierdo.
    tumbado: (x0, y0) => mini(x0, y0, 0.36, 22, 50, { H: [190, 200], H2: [190, 218], tr: 180, mu: 2, pi: 2, mu2: 4, pi2: 4, pie: 80, pie2: 80, br: 2, an: -90, br2: 180, an2: 180 },
      { vista: 'frente', partes: ['pierna2', 'tronco', 'pierna', 'cabeza', 'brazos'], manos: true }, `<rect x="0" y="242" width="390" height="6" fill="#3b4252"/>`,
      J => circulo(J.Mn, 9, '#262b36', 'stroke="#8d97ab" stroke-width="4"'), [40, 100, 140, 120])
  };
  // Franja superior (por encima del dibujo principal): visión anatómica, colores y contexto.
  function franja(ex) {
    const [vision, parte] = ex.vision;
    let o = panelVision(10, -166, vision, parte);
    o += ex.contexto ? leyenda(176, -166, 330) + panelContexto(522, -166, ex.contexto(522, -166)) : leyenda(176, -166, 514);
    return o;
  }
  function figuraMano(J, p, ex) {
    if (ex.detalle) return brazoDetalle(J, p, ex);
    if (ex.cerca === 'arriba') {
      const e = J.esc, borde = `stroke="${CONTORNO}" stroke-width="4"`;
      let o = `<ellipse cx="${J.cu[0].toFixed(1)}" cy="${J.cu[1].toFixed(1)}" rx="${150 * e}" ry="${52 * e}" transform="rotate(${J.giro} ${xy(J.cu)})" fill="#5c6579" ${borde}/>`;
      o += circulo(J.O2, 34 * e, TONO.brazo, borde);
      o += `<path d="M${J.nar.map(xy).join('L')}Z" fill="#aab3c5" ${borde}/>` + circulo(J.cab, 40 * e, '#aab3c5', borde);
      o += circulo(mas(J.cab, unidad(J.cab, J.nar[1]), -14 * e), 30 * e, '#4b5366');
      o += trazo([J.E, J.W], TONO.ante, 30 * e) + trazo([J.W, J.Mn], TONO.mano, 26 * e);
      const u = unidad(J.W, J.Mn);
      o += [-7, 0, 7].map(b => linea([mas(mas(J.Mn, u, 4 * e), [-u[1], u[0]], b * e), mas(mas(J.Mn, u, 12 * e), [-u[1], u[0]], b * e)], '#9aa4b8', 2)).join('');
      return o + circulo(J.O, 34 * e, TONO.brazo, borde);
    }
    if (ex.cerca === 'frente') {
      // Mano derecha vista por el dorso (uñas y nudillos a la vista), dedos hacia arriba.
      const W = J.W, E = J.E;
      let o = `<path d="M${xy(mas(E, [-37, 0]))}C${xy(mas(E, [-40, -100]))} ${xy(mas(W, [-30, 60]))} ${xy(mas(W, [-27, 0]))}L${xy(mas(W, [27, 0]))}C${xy(mas(W, [30, 60]))} ${xy(mas(E, [40, -100]))} ${xy(mas(E, [37, 0]))}Z" fill="${TONO.ante}" ${BORDE}/>`;
      o += textoEn(mezcla(E, W, 0.72).map((v, i) => v + [24, 0][i]), -90, 'antebrazo');
      const palma = curva([mas(W, [-30, 2]), mas(J.B0, [-14, 6]), mas(J.B1, [0, -6]), mas(J.B3, [12, 2]), mas(W, [31, 2])], 20);
      o += `<path d="M${palma.map(xy).join('L')}Z" fill="${TONO.mano}" ${BORDE}/>` + linea([mas(W, [-27, 2]), mas(W, [27, 2])], '#5c6579', 2.5);
      for (let i = 3; i >= 0; i--) {
        const B = J['B' + i], Q = J['Q' + i];
        o += trazo([B, Q], TONO.dedos, 17) + pliegue(B, Q, 0.42, 8) + pliegue(B, Q, 0.72, 8) + una(mezcla(B, Q, 0.88), atan2g(B, Q) + 90, 4.5, 6.5) + circulo(B, 4, '#9aa4b8');
      }
      o += trazo([J.P0, J.P1, J.P2, J.P3], TONO.pulgar, 18) + pliegue(J.P1, J.P2, 0, 8) + pliegue(J.P2, J.P3, 0, 8) + una(mezcla(J.P2, J.P3, 0.68), atan2g(J.P2, J.P3) + 90, 5, 7);
      return o;
    }    let o = (ex.brazo !== undefined ? trazo([J.E, mas(J.E, dir(ex.brazo), 420)], OSCURO, 66) : '') + trazo([J.E, J.W], CLARO, 60);
    if (ex.puno) {
      o += trazo([J.W, J.Pu], CLARO, 52) + circulo(J.Pu, 29, CLARO, `stroke="${CONTORNO}" stroke-width="4"`);
      return o + trazo([J.P0, mas(J.Pu, J.nP, 12)], '#c3cad7', 18);
    }
    o += trazo([J.Mn2, J.G1, J.G2, J.G3], OSCURO, 18);
    o += trazo([J.W, J.Mn], CLARO, 52);
    o += trazo([J.Mn, J.F1, J.F2, J.F3], CLARO, 19);
    return o + (ex.sinPulgar ? '' : trazo([J.P0, J.P1, J.P2, J.P3], '#c3cad7', 18));
  }
  // Panel con el antebrazo visto de frente para la pronación y la supinación (g: grados, 0 = pulgar arriba).
  const giroFrente = (x, y, g) => `<g transform="translate(${x} ${y})">${caja(-82, -112, 164, 196, '#222734')}<circle r="30" fill="${CLARO}"/>
    <g transform="rotate(${g.toFixed(1)})"><rect x="-6" y="-84" width="12" height="84" rx="4" fill="#c9d0dd"/><rect x="-28" y="-104" width="56" height="24" rx="6" fill="#6b7385"/></g>
    ${texto(0, 60, 'Antebrazo · visión anterior', '#a3abba', 12)}${texto(0, 76, g < -8 ? 'pronación' : g > 8 ? 'supinación' : 'neutro', '#e4e8f0', 13)}</g>`;
  const martilloLado = (c, ang, largo) => { const u = dir(ang); return linea([c, mas(c, u, largo)], '#c9d0dd', 11) + linea([mas(c, u, largo - 6), mas(c, u, largo + 18)], '#6b7385', 30); };
  const pesa = (c, r = 13) => circulo(c, r + 9, '#262b36', 'stroke="#6b7385" stroke-width="6"') + circulo(c, 5, '#e4e8f0');

  // Articulaciones a partir de una postura (ángulos en grados: 0 derecha, 90 abajo) o de puntos fijos.
  function articular(p, ex) {
    if (ex.cerca) return articularMano(p, ex);
    const L = Object.assign({}, LARGOS, ex.largos);
    const J = {};
    J.H = p.H || [0, 0];
    J.H2 = p.H2 || [J.H[0] + (p.sep || 0), J.H[1]];
    J.M = ex.vista === 'frente' ? mezcla(J.H, J.H2, 0.5) : J.H;
    J.S = p.S || mas(J.M, dir(p.tr === undefined ? -90 : p.tr), L.tr);
    J.C = mas(J.S, unidad(J.M, J.S), ex.cuello || 40);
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
      const hw = ex.hombros || 30;
      const hombro = ex.vista === 'frente' ? mas(mas(J.S, ancho, s ? hw : -hw), ejeT, -6) : mas(J.S, unidad(J.S, J.M), ex.caida || 12);
      J['O' + s] = hombro;
      J['E' + s] = p['E' + s] || mas(hombro, dir(p['br' + s] !== undefined ? p['br' + s] : p.br !== undefined ? p.br : 90), L.br);
      // anL: largo aparente del antebrazo (1 normal, 0 apunta hacia quien mira, -1 hacia el lado contrario): sirve para las rotaciones.
      const anL = p['anL' + s] !== undefined ? p['anL' + s] : p.anL !== undefined ? p.anL : 1;
      J['W' + s] = p['W' + s] || mas(J['E' + s], dir(p['an' + s] !== undefined ? p['an' + s] : p.an !== undefined ? p.an : 90), L.an * anL);
      J['Mn' + s] = mas(J['W' + s], unidad(J['E' + s], J['W' + s]), Math.abs(J['W' + s][0] - J['E' + s][0]) + Math.abs(J['W' + s][1] - J['E' + s][1]) > 1 ? L.mn : 0);
    }
    if (ex.ancla) {
      const [nombre, en] = ex.ancla, d = [en[0] - J[nombre][0], en[1] - J[nombre][1]];
      for (const k in J) J[k] = mas(J[k], d);
    }
    J.ancho = ancho;
    return J;
  }

  // Cara para saber hacia dónde mira la figura: "lado" (mira a la derecha), "frente" o "detras" (pelo).
  function cara(C, r, tipo) {
    const P = (x, y) => [C[0] + x * r, C[1] + y * r];
    if (tipo === 'detras') return `<path d="M${xy(P(-1, 0.1))}A${r} ${r} 0 0 1 ${xy(P(1, 0.1))}Q${xy(P(0, -0.25))} ${xy(P(-1, 0.1))}Z" fill="#4b5366"/>` + circulo(P(-1, 0.15), r * 0.2, '#8d97ab') + circulo(P(1, 0.15), r * 0.2, '#8d97ab');
    if (tipo === 'frente') return `<path d="M${xy(P(-0.95, -0.2))}A${r} ${r} 0 0 1 ${xy(P(0.95, -0.2))}Q${xy(P(0, -0.6))} ${xy(P(-0.95, -0.2))}Z" fill="#4b5366"/>` +
      circulo(P(-0.35, 0.05), r * 0.11, '#14171d') + circulo(P(0.35, 0.05), r * 0.11, '#14171d') + linea([P(0, 0.12), P(0.06, 0.38), P(-0.06, 0.4)], '#5c6579', 2) + linea([P(-0.25, 0.6), P(0.25, 0.6)], '#5c6579', 2);
    return `<path d="M${xy(P(-1, 0.1))}A${r} ${r} 0 0 1 ${xy(P(0.6, -0.8))}Q${xy(P(-0.2, -0.45))} ${xy(P(-1, 0.1))}Z" fill="#4b5366"/>` + `<path d="M${xy(P(0.92, -0.15))}L${xy(P(1.22, 0.22))}L${xy(P(0.95, 0.3))}Z" fill="#8d97ab"/>` +
      circulo(P(0.5, -0.05), r * 0.11, '#14171d') + circulo(P(-0.25, 0.1), r * 0.2, '#7b859a') + linea([P(0.45, 0.58), P(0.8, 0.55)], '#5c6579', 2);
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
    const brazoTonos = s => trazo([J['O' + s], J['E' + s]], TONO.brazo, W.br) + trazo([J['E' + s], J['W' + s]], TONO.ante, W.an) + trazo([J['W' + s], J['Mn' + s]], TONO.mano, W.mn);
    const unBrazo = (s, color) => ex.busto && (frente || !s) ? brazoTonos(s) : linea([J['O' + s], J['E' + s]], color, W.br) + linea([J['E' + s], J['W' + s]], color, ex.anchos && ex.anchos.an ? W.an : W.br) +
      (ex.manos ? linea([J['W' + s], J['Mn' + s]], color, W.mn || 13) + circulo(J['Mn' + s], (W.mn || 13) * 0.6, color) : '');
    let o = '';
    if (ver.includes('brazos') && !frente) o += unBrazo('2', lejos);
    if (ver.includes('pierna2')) o += pierna('2', frente ? '#7b859a' : lejos);
    if (ver.includes('tronco')) {
      const hw = (ex.hombros || 30) + 2;
      if (frente) o += `<path d="M${xy(mas(J.H, J.ancho, -14))}L${xy(mas(J.S, J.ancho, -hw))}L${xy(mas(J.S, J.ancho, hw))}L${xy(mas(J.H2, J.ancho, 14))}Z" fill="${cerca}" stroke="${cerca}" stroke-width="24" stroke-linejoin="round"/>`;
      else o += linea([J.M, J.S], cerca, W.tr);
    }
    if (ver.includes('pierna')) o += pierna('', cerca);
    const rc = ex.cabeza || 23;
    if (ver.includes('cabeza')) o += linea([J.S, J.C], cerca, rc * 0.95) + circulo(J.C, rc, cerca) + (ex.cara ? cara(J.C, rc, ex.cara) : '');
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
  const SEG = { tr: ['H', 'S'], mu: ['H', 'K'], pi: ['K', 'A'], pie: ['A', 'T'], dd: ['T', 'D'], pel: ['H', 'H2'],
    hom: ['O', 'S'], br: ['O', 'E'], an: ['E', 'W'], mn: ['W', 'Mn'], f1: ['Mn', 'F1'], f2: ['F1', 'F2'], f3: ['F2', 'F3'], g1: ['Mn2', 'G1'],
    p1: ['P0', 'P1'], p2: ['P1', 'P2'], p3: ['P2', 'P3'], hom2: ['O2', 'S'], br2: ['O2', 'E2'],
    q0: ['B0', 'Q0'], q1: ['B1', 'Q1'], q2: ['B2', 'Q2'], q3: ['B3', 'Q3'] };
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
    delante: J => banda([185, J.A[1] - 4], J.A) + texto(350, 40, 'Tumbado boca abajo · visión inferior (desde los pies)'),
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
  E.curlPuntaFuera = de(E.curlTumbado, { titulo: 'Curl femoral tumbado con la punta del pie hacia fuera',
    delante: J => E.curlTumbado.delante(J) + texto(560, 60, 'Punta del pie girada hacia fuera'),
    como: ['Túmbate boca abajo con el rodillo sobre el tobillo.', 'Gira la pierna para que la punta del pie mire hacia fuera.', 'Lleva el talón hacia el glúteo manteniendo ese giro.', 'Baja frenando.'] });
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
  const piePorArriba = (x, y, giro) => `<g transform="translate(${x} ${y})">${caja(-78, -112, 156, 172, '#222734')}<circle r="17" cy="22" fill="#8d97ab"/><g transform="translate(0 22) rotate(${giro.toFixed(1)})"><path d="M-15 0C-20 -45 -28 -85 -6 -100C20 -108 26 -75 18 -40L14 0Z" fill="#aab3c5"/></g>${texto(0, 52, 'Pie · visión superior', '#a3abba', 12)}</g>`;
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
  const talonesPuntas = (titulo, rotulo, puntas) => de(E.talonesPie, { titulo,
    delante: J => E.talonesPie.delante(J) + texto(590, 40, rotulo),
    como: ['Apoya el antepié en un escalón, ' + puntas + '.', 'Rodillas estiradas y una mano de apoyo.', 'Sube todo lo que puedas sin cambiar el giro de los pies.', 'Baja hasta estirar la pantorrilla.'] });
  E.talonesFuera = talonesPuntas('Elevación de talones con las puntas hacia fuera', 'Puntas de los pies hacia fuera', 'con las puntas de los pies giradas hacia fuera');
  E.talonesDentro = talonesPuntas('Elevación de talones con las puntas hacia dentro', 'Puntas de los pies hacia dentro', 'con las puntas de los pies giradas hacia dentro');
  E.talonesSentado = { titulo: 'Elevación de talones sentado (rodilla flexionada)', fondo: suelo() + caja(215, 280, 100, 18) + caja(228, 298, 16, 87) + caja(404, 377, 70, 8),
    base: { H: [270, 262], T: [420, 368], tr: -90, br: 75, an: 25 }, a: { K: [365, 268], A: [370, 362] }, b: { K: [362, 242], A: [386, 334] },
    delante: J => caja(J.K[0] - 34, J.K[1] - 42, 54, 22, '#6b7385'),
    dato: ['Elevación del talón', (p, J, k) => pct(k)], sigue: 'A',
    fases: ['Talones abajo', 'Sube los talones', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Siéntate con las rodillas a 90°.', 'Peso sobre los muslos, cerca de las rodillas.', 'Levanta los talones.', 'Baja hasta estirar.'] };
  const tobillo = { vista: 'frente', largos: { pi: 205 }, anchos: { pi: 54 }, partes: [], sinMuslo: true, tobillo: true,
    base: { A: [350, 196], K: [350, 14], H: [350, 14] } };
  E.eversion = de(tobillo, { titulo: 'Eversión del pie con banda', a: { gp: -10 }, b: { gp: 24 },
    delante: (J, p) => banda([590, 330], enPie(J.A, p.gp, -46, 70)) + texto(560, 60, 'Pierna derecha · visión anterior'),
    dato: ['Eversión', p => grados(p.gp + 10)],
    fases: ['Pie en posición neutra', 'Gira la planta hacia fuera', 'Mantén sin mover la pierna', 'Vuelve despacio'],
    como: ['Sentado con el talón sin apoyar el peso.', 'Banda en el antepié, anclada por dentro.', 'Lleva la planta hacia fuera sin girar la rodilla.', 'Vuelve despacio.'] });
  E.eversionPF = de(E.eversion, { titulo: 'Eversión con el pie en flexión plantar', como: ['Sentado con el pie apuntando hacia abajo (de puntillas).', 'Banda en el antepié, anclada por dentro.', 'Lleva la planta hacia fuera empujando también con la base del dedo gordo.', 'Vuelve despacio.'] });
  E.eversionDF = de(E.eversion, { titulo: 'Eversión con el pie en flexión dorsal', como: ['Sentado con la punta del pie levantada hacia la espinilla.', 'Banda en el antepié, anclada por dentro.', 'Lleva el borde externo hacia arriba y hacia fuera.', 'Vuelve despacio.'] });
  E.inversion = de(tobillo, { titulo: 'Inversión del pie con banda', a: { gp: 10 }, b: { gp: -28 },
    delante: (J, p) => banda([110, 330], enPie(J.A, p.gp, 44, 72)) + texto(560, 60, 'Pierna derecha · visión anterior'),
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

  // ───────── Miembro superior ─────────
  const mancuerna = (c, ang, m = 30) => {
    const u = dir(ang), n = [-u[1], u[0]], a = mas(c, u, -m), b = mas(c, u, m);
    return linea([a, b], '#c9d0dd', 9) + [a, b].map(q => linea([mas(q, n, -20), mas(q, n, 20)], '#6b7385', 16)).join('');
  };
  const polea = (desde, hasta) => linea([desde, hasta], '#c9d0dd', 3) + circulo(hasta, 11, '#262b36', 'stroke="#6b7385" stroke-width="5"');
  // Busto (de cintura para arriba), más grande que la figura entera, con brazos de tres tonos y cara.
  const busto = { largos: { tr: 200, br: 105, an: 95, mn: 30 }, anchos: { tr: 80, br: 32, an: 27, mn: 24 }, partes: ['brazos', 'tronco', 'cabeza'],
    manos: true, busto: true, cabeza: 38, cuello: 62, caida: 22, hombros: 62 };
  const bustoLado = de(busto, { cara: 'lado', vision: ['lateral', 'lado derecho del cuerpo'], ancla: ['S', [300, 120]], base: { tr: -90, br: 90, an: 90, br2: 94, an2: 94 } });
  const bustoFrente = de(busto, { cara: 'frente', vision: ['anterior', 'tronco y brazos'], vista: 'frente', ancla: ['S', [350, 150]], base: { tr: -90, sep: 70 } });
  const pesaLado = J => circulo(J.Mn, 22, '#262b36', 'stroke="#6b7385" stroke-width="6"');
  // Rótulos de un brazo de la figura (lado '' o '2') en una columna de texto.
  const rotBrazo = (J, s, x, y, paso = 34, ancla = 'start') => rotulo(mezcla(J['O' + s], J['E' + s], 0.45), x, y, 'brazo', ancla) + rotulo(J['E' + s], x, y + paso, 'codo', ancla) +
    rotulo(mezcla(J['E' + s], J['W' + s], 0.5), x, y + 2 * paso, 'antebrazo', ancla) + rotulo(mezcla(J['W' + s], J['Mn' + s], 0.5), x, y + 3 * paso, 'mano', ancla);
  const curl = de(bustoLado, { a: { an: 88 }, b: { an: -58 }, sigue: 'Mn',
    dato: ['Flexión de codo', p => grados(90 - p.an)],
    fases: ['Abajo: codo estirado', 'Sube flexionando el codo', 'Arriba: aprieta', 'Baja despacio'] });
  E.curl = de(curl, { titulo: 'Curl de bíceps con mancuerna', delante: J => pesaLado(J) + rotBrazo(J, '', 480, 120) + rotulo(mas(J.Mn, [0, 1], 22), 480, 256, 'mancuerna'),
    como: ['De pie, codo pegado al costado.', 'Palma mirando hacia delante (supinación).', 'Sube la mancuerna flexionando solo el codo.', 'Baja hasta estirar el brazo sin balancearte.'] });
  E.curlInvertido = de(curl, { titulo: 'Curl invertido (agarre prono)', delante: J => pesaLado(J) + rotBrazo(J, '', 480, 120) + rotulo(mas(J.Mn, [0, 1], 22), 480, 256, 'mancuerna'),
    como: ['De pie, codo pegado al costado.', 'Agarra la barra o la mancuerna con la palma hacia abajo (pronación).', 'Sube flexionando el codo sin girar la muñeca.', 'Baja despacio.'] });
  E.curlMartillo = de(curl, { titulo: 'Curl martillo', delante: J => mancuerna(J.Mn, atan2g(J.W, J.Mn) + 90) + rotBrazo(J, '', 480, 120) + rotulo(mas(J.Mn, unidad(J.W, J.Mn), 8), 480, 256, 'mancuerna (agarre neutro)'),
    como: ['De pie, codo pegado al costado.', 'Pulgar hacia arriba (agarre neutro, semipronación).', 'Sube flexionando el codo.', 'Baja despacio.'] });
  // Cabeza larga: curl inclinado (brazo colgando por detrás del tronco, la cabeza larga queda estirada).
  const respaldo = J => { const u = unidad(J.H, J.S), n = [u[1], -u[0]], a = mas(mas(J.S, n, 50), u, 40), b = mas(J.H, n, 50), c = mas(J.H, n, 50);
    return linea([a, b], '#4a5265', 22) + linea([mas(b, [1, 0], -10), mas(b, [1, 0], 170)], '#4a5265', 22) + linea([mas(c, [1, 0], 90), [c[0] + 90, 385]], '#3b4252', 14) + suelo(); };
  E.curlInclinado = de(curl, { titulo: 'Curl inclinado con mancuerna', base: { tr: -116, br: 90, an: 90, br2: 94, an2: 94 }, ancla: ['S', [300, 110]],
    a: { an: 88 }, b: { an: -50 }, detras: J => respaldo(J),
    delante: J => pesaLado(J) + rotBrazo(J, '', 520, 100) + rotulo(mas(J.Mn, [0, 1], 22), 520, 236, 'mancuerna') + rotulo(mezcla(J.S, J.H, 0.75), 520, 300, 'banco inclinado'),
    como: ['Sentado en un banco inclinado (unos 45-60°), espalda apoyada.', 'Brazo colgando por detrás del cuerpo, palma hacia delante.', 'Sube la mancuerna flexionando solo el codo, sin adelantar el brazo.', 'Baja hasta estirar del todo.'] });
  // Cabeza corta: curl en banco Scott (brazo apoyado por delante del cuerpo).
  const atril = J => { const u = unidad(J.O, J.E), n = [-u[1], u[0]], a = mas(mas(J.O, n, 36), u, 18), b = mas(mas(J.E, n, 36), u, 16);
    return linea([b, [b[0] + 6, 385]], '#3b4252', 14) + linea([a, b], '#4a5265', 26); };
  E.curlScott = de(curl, { titulo: 'Curl en banco Scott (predicador)', base: { tr: -96, br: 42, an: 42, br2: 46, an2: 46 }, ancla: ['S', [260, 130]],
    a: { an: 38, an2: 40 }, b: { an: -92, an2: -90 }, fondo: suelo(),
    dato: ['Flexión de codo', p => grados(42 - p.an)],
    fases: ['Abajo: codo casi estirado', 'Sube flexionando el codo', 'Arriba: aprieta', 'Baja despacio'],
    delante: J => atril(J) + pesaLado(J) + rotBrazo(J, '', 520, 120) + rotulo(mas(J.Mn, [0, -1], 22), 520, 256, 'mancuerna') + rotulo(mas(mezcla(J.O, J.E, 0.75), [-unidad(J.O, J.E)[1], unidad(J.O, J.E)[0]], 36), 520, 300, 'banco Scott (atril)'),
    como: ['Sentado en el banco Scott, axila pegada al borde del atril.', 'Brazo apoyado por delante del cuerpo, palma hacia arriba.', 'Sube la mancuerna flexionando el codo.', 'Baja despacio sin estirar de golpe.'] });
  E.extNuca = de(bustoLado, { titulo: 'Extensión de tríceps por encima de la cabeza', ancla: ['S', [300, 262]], base: { tr: -90, br: -80, br2: 94, an2: 94 },
    a: { an: -232 }, b: { an: -80 }, sigue: 'Mn', delante: J => pesaLado(J) + rotBrazo(J, '', 480, 150) + rotulo(mas(J.Mn, [0, -1], 22), 480, 286, 'mancuerna'),
    dato: ['Flexión de codo', p => grados(p.an + 80)],
    fases: ['Abajo: mancuerna detrás de la cabeza', 'Estira el codo hacia arriba', 'Arriba: codo estirado', 'Baja despacio detrás de la cabeza'],
    como: ['De pie o sentado, brazo vertical junto a la cabeza.', 'Mancuerna detrás de la nuca, codo flexionado.', 'Estira el codo sin mover el brazo.', 'Baja despacio: el brazo arriba estira la cabeza larga.'] });
  E.jalonTriceps = de(bustoLado, { titulo: 'Extensión de codo en polea alta', base: { tr: -90, br: 96, br2: 94, an2: 94 }, a: { an: -12 }, b: { an: 86 }, sigue: 'Mn',
    fondo: caja(470, 0, 14, 385, '#3b4252'),
    delante: J => polea(J.Mn, [462, 24]) + caja(J.Mn[0] - 6, J.Mn[1] - 16, 12, 32, '#6b7385') + rotBrazo(J, '', 520, 150) + rotulo(mezcla(J.Mn, [462, 24], 0.5), 520, 110, 'cable de la polea'),
    dato: ['Extensión de codo', p => grados(p.an + 12)],
    fases: ['Inicio: antebrazo horizontal', 'Empuja hacia abajo estirando el codo', 'Abajo: codo estirado, aprieta', 'Sube despacio'],
    como: ['De pie frente a la polea alta.', 'Codos pegados al cuerpo.', 'Estira los codos hasta el final.', 'Sube sin separar los codos.'] });
  // Variantes de la polea alta según el agarre (cabeza lateral y medial del tríceps).
  const jalonAgarre = (titulo, agarre, como) => de(E.jalonTriceps, { titulo, como,
    delante: J => E.jalonTriceps.delante(J) + rotulo(mas(J.Mn, [0, 1], 16), 520, 300, agarre) });
  E.jalonProno = jalonAgarre('Extensión de codo en polea alta con agarre prono', 'agarre prono (palmas abajo)',
    ['De pie frente a la polea alta, con una barra recta.', 'Agarre prono: palmas hacia abajo.', 'Codos pegados al cuerpo; estíralos hasta el final.', 'Sube sin separar los codos.']);
  E.jalonSupino = jalonAgarre('Extensión de codo en polea alta con agarre supino', 'agarre supino (palmas arriba)',
    ['De pie frente a la polea alta, con una barra recta.', 'Agarre supino: palmas hacia arriba.', 'Codos pegados al cuerpo; estíralos hasta el final.', 'Sube despacio sin separar los codos.']);
  const mancuernasFrente = J => [J.Mn, J.Mn2].map(c => circulo(c, 20, '#262b36', 'stroke="#6b7385" stroke-width="6"')).join('');
  E.elevLateral = de(bustoFrente, { titulo: 'Elevaciones laterales con mancuernas', a: { br: 98, an: 98, br2: 82, an2: 82 }, b: { br: 182, an: 178, br2: -2, an2: 2 },
    delante: J => mancuernasFrente(J) + rotBrazo(J, '', 40, 300, 28) + rotulo(mas(J.Mn2, [0, 1], 20), 560, 380, 'mancuerna'),
    sigue: 'Mn',
    dato: ['Abducción del hombro', p => grados(p.br - 90)],
    fases: ['Abajo: brazos junto al cuerpo', 'Separa los brazos hacia los lados', 'Arriba: brazos horizontales', 'Baja despacio'],
    como: ['De pie con una mancuerna en cada mano.', 'Codos casi estirados.', 'Separa los brazos hasta la horizontal.', 'Baja sin dejarlos caer.'] });
  E.elevCorta = de(E.elevLateral, { titulo: 'Elevación lateral corta (0-30°)', a: { br: 92, an: 92, br2: 88, an2: 88 }, b: { br: 122, an: 122, br2: 58, an2: 58 },
    fases: ['Abajo: brazos junto al cuerpo', 'Separa los brazos solo unos 30°', 'Mantén arriba', 'Baja despacio'],
    como: ['De pie con mancuernas ligeras.', 'Separa los brazos solo los primeros 30°: es el tramo donde más trabaja el supraespinoso.', 'Sin encoger los hombros.', 'Baja despacio y repite.'] });
  E.cruce = de(bustoFrente, { titulo: 'Cruce de poleas', a: { br: 202, an: 192, br2: -22, an2: -12 }, b: { br: 72, an: 62, br2: 108, an2: 118 }, sigue: 'Mn',
    fondo: caja(16, 0, 14, 385, '#3b4252') + caja(670, 0, 14, 385, '#3b4252'),
    delante: J => polea(J.Mn, [38, 24]) + polea(J.Mn2, [662, 24]) + rotBrazo(J, '', 50, 300, 28) + rotulo(mezcla(J.Mn2, [662, 24], 0.4), 560, 300, 'cable'),
    dato: ['Recorrido', (p, J, k) => pct(k)],
    fases: ['Inicio: brazos abiertos y arriba', 'Lleva las manos hacia abajo y hacia dentro', 'Manos cruzadas: aprieta', 'Vuelve despacio'],
    como: ['De pie entre dos poleas altas.', 'Codos ligeramente flexionados y fijos.', 'Lleva los brazos hacia delante y hacia dentro hasta cruzar las manos.', 'Vuelve controlando.'] });
  E.jalon = de(bustoFrente, { titulo: 'Jalón al pecho', cara: 'detras', vision: ['posterior', 'espalda y brazos'], ancla: ['S', [350, 232]],
    a: { br: -112, an: -98, br2: -68, an2: -82 }, b: { br: -242, an: -100, br2: 62, an2: -80 }, sigue: 'E2',
    detras: J => linea([[350, 0], mezcla(J.Mn, J.Mn2, 0.5)], '#c9d0dd', 3) + linea([mas(J.Mn, unidad(J.Mn2, J.Mn), 30), mas(J.Mn2, unidad(J.Mn, J.Mn2), 30)], '#6b7385', 10),
    delante: J => rotBrazo(J, '2', 560, 290, 28) + rotulo(mas(J.Mn, unidad(J.Mn2, J.Mn), 26), 40, 300, 'barra'),
    dato: ['Recorrido', (p, J, k) => pct(k)],
    fases: ['Arriba: brazos estirados', 'Baja la barra llevando los codos hacia abajo', 'Barra al pecho: aprieta', 'Sube despacio'],
    como: ['Sentado, muslos sujetos bajo el rodillo.', 'Agarre algo más ancho que los hombros.', 'Lleva la barra al pecho bajando los codos hacia los costados.', 'Sube despacio hasta estirar los brazos.'] });
  // Rotación del hombro vista desde arriba (codo pegado al costado).
  const rotacion = { cerca: 'arriba', largos: { an: 125 }, vision: ['superior', 'hombros y brazo derecho'], contexto: CTX.codo90 };
  const rotArriba = J => rotulo(J.nar[1], 60, 30, 'nariz (hacia delante)') + rotulo(J.O, 560, 330, 'hombro y brazo') + rotulo(mezcla(J.E, J.W, 0.5), 560, 360, 'antebrazo') + rotulo(J.Mn, 560, 390, 'mano') +
    rotulo(J.cu, 60, 360, 'tronco');
  E.rotExterna = de(rotacion, { titulo: 'Rotación externa con goma', a: { an: -112 }, b: { an: -18 }, sigue: 'Mn',
    delante: J => banda([150, 70], J.Mn) + rotArriba(J) + rotulo(mezcla([150, 70], J.Mn, 0.3), 60, 120, 'goma'),
    dato: ['Rotación externa', p => grados(p.an + 112)],
    fases: ['Inicio: mano delante del abdomen', 'Gira el brazo llevando la mano hacia fuera', 'Fuera: mantén', 'Vuelve despacio'],
    como: ['De pie, codo a 90° pegado al costado (puedes poner una toalla).', 'Goma anclada por el lado contrario.', 'Lleva la mano hacia fuera sin separar el codo.', 'Vuelve despacio.'] });
  E.rotInterna = de(rotacion, { titulo: 'Rotación interna con goma', a: { an: -32 }, b: { an: -152 }, sigue: 'Mn',
    delante: J => banda([640, 90], J.Mn) + rotArriba(J) + rotulo(mezcla([640, 90], J.Mn, 0.3), 560, 150, 'goma'),
    dato: ['Rotación interna', p => grados(-32 - p.an)],
    fases: ['Inicio: mano hacia fuera', 'Lleva la mano hacia el abdomen', 'Dentro: mantén', 'Vuelve despacio'],
    como: ['De pie, codo a 90° pegado al costado.', 'Goma anclada por el mismo lado del brazo que trabaja.', 'Lleva la mano hacia el abdomen sin separar el codo.', 'Vuelve despacio.'] });
  E.rotTumbado = de(rotacion, { titulo: 'Rotación externa tumbado de lado', giro: -90, escala: 0.8, centro: [350, 250], largos: { an: 110 },
    vision: ['inferior', 'tumbado de lado (desde los pies)'], contexto: CTX.tumbado,
    fondo: caja(120, 372, 470, 14, '#3b4252'), a: { an: -150 }, b: { an: -12 }, sigue: 'Mn',
    delante: J => circulo(J.Mn, 18, '#262b36', 'stroke="#6b7385" stroke-width="6"') + rotulo(J.nar[1], 60, 200, 'nariz (delante)') + rotulo(J.O, 520, 130, 'hombro derecho (arriba)') +
      rotulo(mezcla(J.E, J.W, 0.5), 520, 170, 'antebrazo') + rotulo(mas(J.Mn, [0, -1], 18), 520, 60, 'mancuerna') + rotulo(J.O2, 520, 340, 'hombro izquierdo (apoyado)') + rotulo([200, 386], 60, 420, 'suelo'),
    dato: ['Rotación externa', p => grados(p.an + 150)],
    fases: ['Inicio: mancuerna junto al abdomen', 'Sube la mancuerna girando el brazo', 'Arriba: mantén', 'Baja despacio'],
    como: ['Túmbate sobre el lado contrario al brazo que trabaja.', 'Codo a 90° pegado al costado.', 'Sube la mancuerna girando el brazo hacia fuera, sin separar el codo.', 'Baja despacio.'] });

  // Antebrazo y mano de cerca (dibujo detallado).
  const banco = (x, y, w, nombre = 'banco') => caja(x, y, w, 30, '#4a5265') + caja(x + 20, y + 30, 16, 385 - y - 30) + suelo() +
    `<text x="${x + w / 2}" y="${y + 20}" fill="#2b3140" font-size="14" font-weight="600" text-anchor="middle" font-family="Segoe UI, sans-serif">${nombre}</text>`;
  // Rótulos comunes del antebrazo horizontal (codo a la izquierda).
  const rotAnte = (J, ex, mano, pulgar) => rotulo(mas(J.E, [0, 1], 28), 96, 372, 'codo') + (ex.brazo !== undefined ? rotulo(mas(J.E, dir(ex.brazo), 50), 228, 160, 'brazo') : '') +
    rotulo(mas(J.W, [0, -1], 18), 330, 200, 'muñeca', 'end') + rotulo(mano, 600, 226, 'mano') + (pulgar ? rotulo(pulgar, 600, 258, 'pulgar') : '');
  const antebrazoBanco = { cerca: 'lado', detalle: true, brazo: -100, largoBrazo: 60, largos: { an: 230 }, fondo: banco(60, 303, 330), sigue: 'Pu',
    vision: ['lateral', 'antebrazo derecho'] };
  const munecaPalmaArriba = de(antebrazoBanco, { puno: true, base: { E: [170, 270], an: 0, palma: -1 }, contexto: (x, y) => CTX.sentado(x, y, 'pesa') });
  E.curlMuneca = de(munecaPalmaArriba, { titulo: 'Curl de muñeca', a: { mu: 52 }, b: { mu: -48 },
    detras: J => mancuernaLejos(J),
    delante: (J, p) => { const m = puntosMano(J); return rotAnte(J, E.curlMuneca, m.g(40, -8), m.pulgar) + rotulo(mas(m.lejos, [1, 0], 36), 600, 290, 'mancuerna'); },
    dato: ['Muñeca', p => p.mu <= 0 ? 'flexión ' + grados(p.mu) : 'extensión ' + grados(p.mu)],
    fases: ['Abajo: muñeca extendida', 'Sube la mancuerna flexionando la muñeca', 'Arriba: aprieta', 'Baja despacio'],
    como: ['Sentado, antebrazo apoyado en el banco o el muslo, palma hacia arriba.', 'La mano sobresale del borde.', 'Sube la mancuerna doblando solo la muñeca.', 'Baja hasta estirar.'] });
  E.flexPalma = de(munecaPalmaArriba, { titulo: 'Flexión de muñeca apretando la palma', puno: false, a: { mu: 40, d1: 8, d2: 10, d3: 6 }, b: { mu: -38, d1: 28, d2: 34, d3: 24 },
    contexto: (x, y) => CTX.sentado(x, y, 'goma'), sigue: 'Mn',
    delante: J => { const m = puntosMano(J); return banda([560, 400], J.Mn) + rotAnte(J, E.flexPalma, m.g(45, 0), J.P3) + rotulo(J.F3, 600, 290, 'dedos') + rotulo(mezcla([560, 400], J.Mn, 0.45), 600, 330, 'goma'); },
    dato: ['Muñeca', p => p.mu <= 0 ? 'flexión ' + grados(p.mu) : 'extensión ' + grados(p.mu)],
    fases: ['Abajo: muñeca extendida', 'Flexiona la muñeca ahuecando la palma', 'Arriba: aprieta la palma', 'Baja despacio'],
    como: ['Antebrazo apoyado, palma hacia arriba, goma sujeta por debajo.', 'Junta la base del pulgar y del meñique (ahueca la palma).', 'Flexiona la muñeca contra la goma manteniendo la palma ahuecada.', 'Baja despacio.'] });
  const barraDedos = J => mas(mezcla(J.F2, J.Mn, 0.4), J.nP, 18);
  E.curlDedos = de(munecaPalmaArriba, { titulo: 'Curl de dedos con barra', puno: false, a: { mu: 22, d1: -22, d2: -8, d3: -4 }, b: { mu: -6, d1: 78, d2: 92, d3: 58 },
    sigue: 'F2', contexto: (x, y) => CTX.sentado(x, y, 'pesa'),
    delante: J => { const m = puntosMano(J); return circulo(barraDedos(J), 13, '#c9d0dd', 'stroke="#6b7385" stroke-width="4"') + rotAnte(J, E.curlDedos, m.g(45, 0), J.P3) +
      rotulo(J.F3, 600, 290, 'dedos') + rotulo(barraDedos(J), 600, 330, 'barra'); },
    dato: ['Flexión de los dedos', (p, J, k) => pct(k)],
    fases: ['Barra en la punta de los dedos', 'Enrolla la barra cerrando los dedos', 'Puño cerrado: aprieta', 'Abre despacio'],
    como: ['Sentado, antebrazos apoyados y palmas hacia arriba.', 'Deja rodar la barra hasta la punta de los dedos.', 'Ciérralos para subirla hasta la palma.', 'La muñeca apenas se mueve.'] });
  const barraColgado = J => mas(mas(J.Mn, unidad(J.W, J.Mn), 18), J.nP, 26);
  E.colgarse = { titulo: 'Colgarse de la barra', cerca: 'lado', detalle: true, largos: { an: 250 }, vision: ['lateral', 'mano derecha'], contexto: CTX.colgado,
    base: { E: [300, 440], an: -90, mu: -90, palma: 1, t0: 30, t1: 20, t2: 10 }, a: { d1: 38, d2: 40, d3: 30 }, b: { d1: 74, d2: 82, d3: 66 },
    detras: J => linea([barraColgado(J), mas(barraColgado(J), [26, -18])], '#9aa4b8', 30) + circulo(mas(barraColgado(J), [26, -18]), 15, '#9aa4b8'),
    delante: J => circulo(barraColgado(J), 16, '#c9d0dd', 'stroke="#6b7385" stroke-width="4"') + rotulo(barraColgado(J), 500, 60, 'barra') +
      rotulo(J.F3, 500, 110, 'dedos') + rotulo(J.P3, 160, 120, 'pulgar', 'end') + rotulo(mezcla(J.W, J.Mn, 0.5), 160, 160, 'mano', 'end') + rotulo(mezcla(J.E, J.W, 0.75), 160, 270, 'antebrazo', 'end'),
    dato: ['Fuerza de agarre', (p, J, k) => pct(k)],
    fases: ['Agárrate a la barra', 'Recoge los pies y cuélgate', 'Aguanta colgado', 'Apoya los pies'],
    como: ['Agarra una barra alta con las palmas hacia delante.', 'Recoge los pies y quédate colgado.', 'Aprieta con todos los dedos, hasta las puntas.', 'Aguanta 20-40 segundos.'] };
  E.pinza = { titulo: 'Pinza con disco', cerca: 'lado', detalle: true, largos: { an: 200 }, vision: ['lateral', 'mano derecha'], contexto: (x, y) => CTX.colgando(x, y, 'disco'),
    base: { E: [300, 40], an: 90, mu: 90, palma: 1, d1: 2, d2: 2, d3: 2 }, a: { t0: 26, t1: 6, t2: 4 }, b: { t0: 6, t1: -4, t2: 26 },
    detras: J => caja(J.Mn[0] - 27, J.Mn[1] + 10, 16, 150, '#6b7385'),
    delante: J => rotulo(mas(J.Mn, [-19, 130]), 160, 400, 'disco (de canto)', 'end') + rotulo(J.P3, 160, 330, 'pulgar', 'end') + rotulo(J.F3, 480, 400, 'dedos') +
      rotulo(mezcla(J.W, J.Mn, 0.5), 480, 270, 'mano') + rotulo(mezcla(J.E, J.W, 0.5), 480, 150, 'antebrazo'),
    dato: ['Fuerza de pinza', (p, J, k) => pct(k)],
    fases: ['Dedos junto al disco', 'Pinza el disco con el pulgar', 'Mantén apretando la punta del pulgar', 'Suelta despacio'],
    como: ['Coge un disco por el borde, sin la palma.', 'Pulgar por un lado y los demás dedos por el otro.', 'Aprieta doblando la punta del pulgar.', 'Aguanta 15-30 segundos.'] };
  // Martillo agarrado con el puño neutro: lado = -1 si la cabeza sale por el lado del pulgar, 1 si sale por el del meñique.
  const martilloPuno = (J, lado, largo) => { const m = puntosMano(J), d = mas([0, 0], m.n, lado), cab = mas(m.mango, d, largo);
    return linea([mas(m.mango, d, -42), cab], '#c9d0dd', 12) + linea([mas(cab, d, -4), mas(cab, d, 22)], '#6b7385', 34); };
  const rotMartillo = (titulo, brazo, a, b, palma) => ({ titulo, cerca: 'lado', detalle: true, puno: 'martillo', palmaVista: palma, brazo, largoBrazo: brazo === -90 ? 230 : 140, largos: { an: 260 },
    fondo: brazo === -90 ? banco(60, 300, 330) : banco(0, 300, 400),
    vision: ['lateral', 'antebrazo derecho'], contexto: (x, y) => CTX.sentado(x, y, 'pesa'),
    base: { E: [130, 266], an: 0, mu: 0, palma: 1 }, a: { g: a }, b: { g: b }, ladoTexto: 14,
    detras: (J, p) => martilloPuno(J, -1, 140 * Math.cos(rad(p.g))),
    delante: (J, p) => { const m = puntosMano(J); return giroFrente(600, 300, p.g) + rotulo(m.mango, 470, 60, 'martillo') + rotulo(mezcla(J.W, J.Mn, 0.3), 330, 200, 'mano', 'end') +
      rotulo(mas(J.E, [0, 1], 28), 96, 380, 'codo'); },
    dato: [b < a ? 'Pronación' : 'Supinación', p => grados(p.g - a)] });
  E.pronMartillo = de(rotMartillo('Pronación con martillo', -90, 0, -75), {
    fases: ['Martillo vertical (pulgar arriba)', 'Gira el antebrazo hacia la palma abajo', 'Mantén', 'Vuelve despacio'],
    como: ['Sentado, codo flexionado a 90° y apoyado.', 'Agarra el martillo por el mango, con la cabeza hacia arriba.', 'Gira el antebrazo hacia dentro (palma hacia abajo).', 'Vuelve despacio a la vertical.'] });
  E.pronRecto = de(rotMartillo('Pronación con el codo estirado', 180, 0, -75), {
    fases: ['Martillo vertical (pulgar arriba)', 'Gira el antebrazo hacia la palma abajo', 'Mantén', 'Vuelve despacio'],
    como: ['Brazo estirado y apoyado en el banco.', 'Con el codo estirado el pronador redondo trabaja menos y el cuadrado se nota más.', 'Gira el antebrazo hacia la palma abajo.', 'Vuelve despacio.'] });
  E.supMartillo = de(rotMartillo('Supinación con martillo', 180, -70, 70), {
    fases: ['Inicio: palma hacia abajo', 'Gira el antebrazo hacia la palma arriba', 'Mantén', 'Vuelve despacio'],
    como: ['Brazo estirado y apoyado: así el bíceps ayuda poco.', 'Agarra el martillo con la palma hacia abajo.', 'Gira el antebrazo hasta la palma hacia arriba.', 'Vuelve despacio.'] });
  const colgando = { cerca: 'lado', detalle: true, puno: 'martillo', largos: { an: 210 }, base: { E: [330, 40], an: 90, palma: -1 }, sigue: 'Pu',
    vision: ['lateral', 'brazo derecho colgando'], contexto: (x, y) => CTX.colgando(x, y, 'martillo') };
  const rotColgando = J => rotulo(mezcla(J.E, J.W, 0.4), 520, 120, 'antebrazo') + rotulo(J.W, 520, 170, 'muñeca') + rotulo(mezcla(J.W, J.Mn, 0.45), 520, 220, 'mano');
  E.desvCubital = de(colgando, { titulo: 'Desviación cubital con martillo', a: { mu: 82 }, b: { mu: 112 },
    detras: (J, p) => martilloPuno(J, 1, 130),
    delante: J => rotColgando(J) + rotulo(mas(puntosMano(J).mango, puntosMano(J).n, 120), 60, 370, 'martillo (cabeza detrás)'),
    dato: ['Desviación cubital', p => grados(p.mu - 82)],
    fases: ['Martillo detrás, cabeza abajo', 'Sube la cabeza del martillo hacia atrás', 'Arriba: mantén', 'Baja despacio'],
    como: ['De pie con el brazo colgando.', 'Agarra el mango con la cabeza del martillo detrás de la mano.', 'Sube la cabeza llevando la muñeca hacia el lado del meñique.', 'El brazo no se mueve.'] });
  E.desvRadial = de(colgando, { titulo: 'Desviación radial con martillo', a: { mu: 100 }, b: { mu: 66 },
    detras: (J, p) => martilloPuno(J, -1, 130),
    delante: J => rotColgando(J) + rotulo(mas(puntosMano(J).mango, puntosMano(J).n, -120), 640, 370, 'martillo (cabeza delante)', 'end'),
    dato: ['Desviación radial', p => grados(100 - p.mu)],
    fases: ['Martillo delante, cabeza abajo', 'Sube la cabeza del martillo hacia delante', 'Arriba: mantén', 'Baja despacio'],
    como: ['De pie con el brazo colgando.', 'Agarra el mango con la cabeza del martillo delante de la mano.', 'Sube la cabeza llevando la muñeca hacia el lado del pulgar.', 'El brazo no se mueve.'] });
  const munecaPalmaAbajo = de(antebrazoBanco, { puno: true, base: { E: [170, 270], an: 0, palma: 1 }, ladoTexto: 14, a: { mu: 52 }, b: { mu: -42 },
    contexto: (x, y) => CTX.sentado(x, y, 'pesa'), detras: J => mancuernaLejos(J),
    delante: J => { const m = puntosMano(J); return rotAnte(J, munecaPalmaAbajo, m.g(40, -8), m.pulgar) + rotulo(mas(m.lejos, [1, 0], 36), 600, 290, 'mancuerna'); },
    dato: ['Muñeca', p => p.mu <= 0 ? 'extensión ' + grados(p.mu) : 'flexión ' + grados(p.mu)],
    fases: ['Abajo: muñeca flexionada', 'Sube la mancuerna extendiendo la muñeca', 'Arriba: aprieta', 'Baja despacio'] });
  E.extMuneca = de(munecaPalmaAbajo, { titulo: 'Extensión de muñeca con mancuerna',
    como: ['Sentado, antebrazo apoyado con la palma hacia abajo.', 'La mano sobresale del borde.', 'Sube la mancuerna extendiendo la muñeca.', 'Baja despacio.'] });
  E.extMunecaCubital = de(munecaPalmaAbajo, { titulo: 'Extensión de muñeca hacia el lado cubital',
    como: ['Sentado, antebrazo apoyado con la palma hacia abajo.', 'Agarra la mancuerna por el lado del meñique.', 'Sube extendiendo la muñeca y llevándola hacia el meñique.', 'Baja despacio.'] });
  // Dedos de cerca: mano apoyada en la mesa, palma abajo.
  const dedoArriba = de(antebrazoBanco, { fondo: banco(60, 303, 600, 'mesa'), ladoTexto: 14, contexto: (x, y) => CTX.sentado(x, y, null),
    base: { E: [170, 270], an: 0, mu: 8, palma: 1, o1: 4, o2: 4, o3: 2, t0: 6, t1: 2, t2: 2 }, a: { d1: 8, d2: 4, d3: 2 }, b: { d1: -30, d2: -4, d3: -2 }, sigue: 'F3',
    dato: ['Extensión del dedo', p => grados(8 - p.d1)],
    fases: ['Dedos apoyados', 'Levanta el dedo contra la goma', 'Arriba: mantén', 'Baja despacio'] });
  const rotDedo = (J, nombre, pulgar) => { const m = puntosMano(J); return banda([660, 303], J.F3) + rotAnte(J, dedoArriba, m.g(45, -10), pulgar ? J.P2 : null) +
    rotulo(mezcla(J.F2, J.F3, 0.5), 470, 170, nombre) + rotulo(mezcla([660, 303], J.F3, 0.5), 600, 190, 'goma'); };
  E.extIndice = de(dedoArriba, { titulo: 'Extensión del índice con goma', delante: J => rotDedo(J, 'índice', true),
    como: ['Mano apoyada en la mesa, palma abajo.', 'Goma alrededor del índice, sujeta por delante.', 'Levanta solo el índice.', 'Baja despacio.'] });
  E.extMenique = de(dedoArriba, { titulo: 'Extensión del meñique con goma', sinPulgar: true, vision: ['medial', 'mano derecha'], delante: J => rotDedo(J, 'meñique', false),
    como: ['Mano apoyada en la mesa, palma abajo.', 'Goma alrededor del meñique, sujeta por delante.', 'Levanta solo el meñique (sepáralo un poco del anular).', 'Baja despacio.'] });
  E.pulgarAtras = de(dedoArriba, { titulo: 'Pulgar hacia atrás con goma', fondo: banco(60, 303, 330, 'mesa'), base: { E: [170, 270], an: 0, mu: 4, palma: 1, d1: 8, d2: 4, d3: 2 },
    a: { t0: 34, t1: 18, t2: 18 }, b: { t0: -38, t1: -8, t2: -12 }, sigue: 'P3',
    delante: J => { const m = puntosMano(J); return banda([520, 405], J.P3) + rotAnte(J, dedoArriba, m.g(45, -10), J.P2) + rotulo(mezcla([520, 405], J.P3, 0.5), 600, 330, 'goma'); },
    dato: ['Pulgar hacia atrás', (p, J, k) => pct(k)],
    fases: ['Pulgar junto a la palma', 'Lleva el pulgar hacia atrás y arriba', 'Arriba: mantén', 'Vuelve despacio'],
    como: ['Mano apoyada en el borde de la mesa, palma abajo.', 'Goma en la punta del pulgar, sujeta por debajo.', 'Lleva el pulgar hacia atrás (hacia el dorso), estirándolo entero.', 'Vuelve despacio.'] });
  // Mano vista por el dorso (pulgar a la izquierda).
  const dorso = { cerca: 'frente', largos: { an: 230 }, base: { W: [350, 300] }, vision: ['posterior', 'mano derecha (dorso)'], contexto: CTX.manoArriba };
  const rotDorso = J => rotulo(J.P3, 120, 120, 'pulgar', 'end') + rotulo(mezcla(J.B0, J.Q0, 0.8), 150, 40, 'índice', 'end') + rotulo(mezcla(J.B3, J.Q3, 0.8), 560, 60, 'meñique') +
    rotulo(mezcla(J.W, J.B2, 0.5), 560, 250, 'dorso de la mano') + rotulo(mas(J.W, [27, 0]), 560, 300, 'muñeca') + rotulo(mas(J.W, [30, 70]), 560, 350, 'antebrazo');
  const anillo = (a, b) => linea([a, b], '#3fbf8f', 6) + circulo(a, 6, '#3fbf8f') + circulo(b, 6, '#3fbf8f');
  E.abrirDedos = de(dorso, { titulo: 'Abrir los dedos contra una goma', a: { sep: 0 }, b: { sep: 13 },
    delante: J => linea([0, 1, 2, 3].map(i => mezcla(J['B' + i], J['Q' + i], 0.7)), '#3fbf8f', 6) + rotDorso(J) + rotulo(mezcla(J.B3, J.Q3, 0.7), 560, 110, 'goma'),
    dato: ['Apertura de los dedos', (p, J, k) => pct(k)],
    fases: ['Dedos juntos y rectos', 'Abre y estira los dedos contra la goma', 'Abiertos: mantén', 'Cierra despacio'],
    como: ['Pon una goma alrededor de los cinco dedos estirados.', 'Ábrelos todo lo que puedas, manteniéndolos estirados.', 'Mantén un segundo.', 'Cierra despacio.'] });
  E.separarPulgar = de(dorso, { titulo: 'Separar el pulgar con goma', a: { ta: -102, tb: 8, tc: 6 }, b: { ta: -168, tb: 4, tc: 4 }, sigue: 'P3',
    delante: J => anillo(mezcla(J.B0, J.Q0, 0.35), mezcla(J.P1, J.P2, 0.6)) + rotDorso(J) + rotulo(mezcla(mezcla(J.B0, J.Q0, 0.35), mezcla(J.P1, J.P2, 0.6), 0.5), 150, 190, 'goma', 'end'),
    dato: ['Separación del pulgar', (p, J, k) => pct(k)],
    fases: ['Pulgar junto al índice', 'Separa el pulgar contra la goma', 'Separado: mantén', 'Vuelve despacio'],
    como: ['Goma alrededor del pulgar y del índice.', 'Separa el pulgar de la mano, alejándolo del índice.', 'Mantén un segundo.', 'Vuelve despacio.'] });
  E.extPulgar = de(dorso, { titulo: 'Extender el pulgar con goma', a: { ta: -112, tb: 46, tc: 20 }, b: { ta: -128, tb: 0, tc: 2 }, sigue: 'P3',
    delante: J => anillo(mezcla(J.B0, J.Q0, 0.35), mezcla(J.P2, J.P3, 0.4)) + rotDorso(J) + rotulo(mezcla(mezcla(J.B0, J.Q0, 0.35), mezcla(J.P2, J.P3, 0.4), 0.5), 150, 190, 'goma', 'end'),
    dato: ['Extensión del pulgar', (p, J, k) => pct(k)],
    fases: ['Pulgar doblado hacia la palma', 'Estira el pulgar contra la goma', 'Estirado: mantén', 'Vuelve despacio'],
    como: ['Goma alrededor del pulgar y del índice.', 'Parte con el pulgar doblado por su base.', 'Estíralo hacia fuera, sobre todo desde la base.', 'Vuelve despacio.'] });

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
    bicfemlarga: M('rumano', 17, 'largo', [['tr', 0.02, -12], ['mu', 0.4, 16], ['mu', 0.82, 15], ['pi', 0.12, 8]], 'La cabeza larga cruza la cadera: bajar con la espalda recta la estira y subir es <b>extensión de cadera</b>, su función en la cadera.', 'Forma parte del bíceps femoral. Trabajan a la vez el semitendinoso y el semimembranoso.'),
    bicfemcorta: M('curlPuntaFuera', 15, 'largo', [['mu', 0.38, 13], ['mu', 0.62, 16], ['mu', 0.9, 13], ['pi', 0.12, 8]], 'La cabeza corta solo cruza la rodilla: hace la <b>flexión de rodilla</b>, y con la punta del pie hacia fuera (<b>rotación externa</b>) trabaja más que los otros isquiotibiales.', 'Forma parte del bíceps femoral. Queda por debajo de la cabeza larga.', true),
    popliteo: M('rotTibial', 14, 'abanico', [['mu', 0.93, 7], ['pi', 0.05, 12], ['pi', 0.2, 3]], 'Gira la tibia hacia dentro con la rodilla flexionada: <b>rotación interna de rodilla</b>.', 'Ayudan semitendinoso y semimembranoso. Está detrás de la rodilla, en profundidad.', true),
    tibant: M('tibAnt', 36, 'penna', [['pi', 0.03, -20], ['pi', 0.32, -38], ['pi', 0.7, -27], ['pi', 0.98, -30], ['pie', 0.36, -15]], '<b>Flexión dorsal</b> del tobillo contra el peso del cuerpo: es el principal flexor dorsal.', 'Ayudan los extensores de los dedos.'),
    extlargodedos: M('dorsiBanda', 26, 'penna', [['pi', 0.05, -14], ['pi', 0.4, -30], ['pi', 0.97, -26], ['pie', 0.5, -18], ['dd', 0.8, -8]], '<b>Extiende los dedos 2-5</b> a la vez que hace <b>flexión dorsal y eversión</b>.', 'Ayudan tibial anterior y tercer peroneo.'),
    extlargo1: M('extGordo', 22, 'penna', [['pi', 0.2, -24], ['pi', 0.97, -34], ['pie', 0.55, -24], ['dd', 0.85, -11]], '<b>Extensión del dedo gordo</b> contra resistencia, en sus dos articulaciones.', DEDO),
    extcortodedos: M('extCortos', 24, 'largo', [['pie', 0.06, -22], ['pie', 0.45, -28], ['dd', 0.4, -12]], '<b>Flexión dorsal de los dedos 2-4</b> contra resistencia.', DEDO),
    extcorto1: M('extGordoCorto', 20, 'largo', [['pie', 0.08, -22], ['pie', 0.55, -26], ['dd', 0.3, -12]], '<b>Flexión dorsal del primer dedo</b> desde su base.', DEDO),
    gastromed: M('talonesFuera', 22, 'penna', [['mu', 0.88, 12], ['pi', 0.2, 17], ['pi', 0.5, 12], ['pi', 0.98, 9], ['pie', -0.2, 3]], '<b>Flexión plantar</b> con la rodilla estirada (el gastrocnemio está largo); con las puntas hacia fuera la cabeza medial hace más parte del trabajo.', 'Forma parte del gastrocnemio. En esta vista lateral queda por el otro lado de la pierna. Ayuda el sóleo.', true),
    gastrolat: M('talonesDentro', 22, 'penna', [['mu', 0.88, 12], ['pi', 0.2, 17], ['pi', 0.45, 12], ['pi', 0.98, 9], ['pie', -0.2, 3]], '<b>Flexión plantar</b> con la rodilla estirada (el gastrocnemio está largo); con las puntas hacia dentro la cabeza lateral hace más parte del trabajo.', 'Forma parte del gastrocnemio. Ayuda el sóleo.'),
    soleo: M('talonesSentado', 22, 'bipenna', [['pi', 0.1, 10], ['pi', 0.45, 17], ['pi', 0.97, 9], ['pie', -0.2, 3]], '<b>Flexión plantar</b> con la rodilla flexionada: el gastrocnemio queda acortado y el sóleo hace casi todo el trabajo.', 'El sóleo no cruza la rodilla, por eso no pierde fuerza al flexionarla.'),
    plantar: M('talonesPie', 8, 'largo', [['mu', 0.85, 8], ['pi', 0.12, 13], ['pi', 0.6, 14], ['pi', 0.98, 8], ['pie', -0.2, 2]], 'Participa en la <b>flexión plantar</b> junto al tríceps sural.', 'Según los apuntes su flexión plantar es <b>muy poco significativa</b>: no existe un ejercicio que lo entrene como músculo principal.', true),
    perlargo: M('eversionPF', 22, 'penna', [['pi', 0.02, 22], ['pi', 0.45, 32], ['pi', 0.98, 26], ['pf', -48, 66], ['pf', 22, 92]], '<b>Eversión con flexión plantar</b>. Su tendón cruza la planta hasta la base del primer dedo.', 'Ayuda el peroneo corto.'),
    percorto: M('eversion', 20, 'penna', [['pi', 0.42, 25], ['pi', 0.75, 31], ['pi', 0.98, 24], ['pf', -44, 48], ['pf', -54, 70]], '<b>Eversión</b> del pie contra la banda.', 'Ayuda el peroneo largo.'),
    pertercero: M('eversionDF', 15, 'penna', [['pi', 0.62, 14], ['pi', 0.92, 9], ['pf', -22, 32], ['pf', -48, 64]], '<b>Eversión con flexión dorsal</b>: las dos funciones de este músculo.', 'Ayuda el extensor largo de los dedos.'),
    tibpost: M('inversion', 18, 'bipenna', [['pi', 0.15, -5], ['pi', 0.6, -16], ['pi', 0.98, -26], ['pf', 42, 40], ['pf', 18, 64]], '<b>Inversión</b> del pie: es el principal inversor junto con el tibial anterior, y en flexión plantar trabaja sobre todo él.', 'Está en profundidad, detrás de la tibia.', true),
    flexlargodedos: M('toalla', 22, 'penna', [['pi', 0.25, 20], ['pi', 0.95, 26], ['pie', 0.12, 22], ['pie', 0.9, 20], ['dd', 0.92, 9]], '<b>Flexiona los dedos</b> incluida la falange distal, donde se inserta.', 'Trabaja junto con el flexor corto de los dedos.'),
    flexlargo1: M('gordoBanda', 20, 'penna', [['pi', 0.4, 18], ['pi', 0.95, 26], ['pie', 0.15, 22], ['pie', 0.95, 18], ['dd', 0.9, 9]], '<b>Flexión del dedo gordo</b> hasta la falange distal, que solo él puede mover.', 'Ayuda el flexor corto del primer dedo.'),
    flexcortodedos: M('dedosCortos', 26, 'largo', [['pie', -0.14, 24], ['pie', 0.48, 29], ['dd', 0.45, 11]], '<b>Flexión plantar de los dedos 2-5</b> desde la planta del pie.', 'El flexor largo de los dedos también actúa; no se pueden separar del todo.'),
    flexcorto1: M('gordoSuelo', 22, 'largo', [['pie', 0.36, 25], ['pie', 0.7, 25], ['dd', 0.15, 10]], '<b>Flexión plantar del primer dedo</b> por su base, sin doblar la punta.', 'El flexor largo del primer dedo también ayuda.'),

    // Miembro superior
    deltoides: M('elevLateral', 42, 'abanico', [['br', 0.5, 2], ['br', 0.22, 16], ['br', -0.02, 20], ['hom', 0.3, -10]], 'Separar el brazo es <b>abducción</b>, la función de la porción acromial, que es la que más trabaja aquí.', 'Ayuda el supraespinoso, sobre todo al principio del movimiento.'),
    supraesp: M('elevCorta', 18, 'abanico', [['hom', 0.85, -6], ['hom', 0.45, -12], ['br', 0.04, 10]], 'Inicia la <b>abducción</b>: en los primeros grados trabaja más que el deltoides.', 'El deltoides trabaja a la vez. Está debajo del trapecio y del acromion.', true),
    infraesp: M('rotExterna', 30, 'abanico', [['hom', 0.62, -44], ['hom', 0.3, -40], ['hom', 0.04, -16]], 'Llevar la mano hacia fuera con el codo pegado es <b>rotación externa</b>, su función.', 'Ayudan el redondo menor y la porción espinal del deltoides.'),
    redmenor: M('rotTumbado', 18, 'largo', [['hom', 0.42, -56], ['hom', 0.2, -46], ['hom', 0.02, -20]], 'Subir la mancuerna con el codo pegado es <b>rotación externa</b> contra la gravedad.', 'El infraespinoso trabaja a la vez; no se pueden separar del todo.'),
    subesc: M('rotInterna', 26, 'abanico', [['hom', 0.6, -22], ['hom', 0.3, -10], ['hom', 0.02, 10]], 'Llevar la mano hacia el abdomen con el codo pegado es <b>rotación interna</b>, su función.', 'Está entre la escápula y las costillas. Ayudan el redondo mayor y el dorsal ancho.', true),
    redmayor: M('jalon', 22, 'largo', [['hom2', 0.4, -82], ['hom2', 0.12, -52], ['br2', 0.16, 6]], 'Bajar los brazos desde arriba hacia el costado es <b>aducción y extensión</b>, dos de sus funciones.', 'Trabaja junto con el dorsal ancho, que hace el mismo movimiento.'),
    coracobr: M('cruce', 14, 'largo', [['hom', 0.22, 14], ['br', 0.22, -8], ['br', 0.5, -7]], 'Llevar el brazo hacia delante y hacia dentro es <b>flexión y aducción</b>, sus funciones.', 'El pectoral mayor hace casi todo el trabajo. El coracobraquial está en profundidad.', true),
    bicepslarga: M('curlInclinado', 20, 'largo', [['br', -0.06, -10], ['br', 0.45, -17], ['br', 0.95, -12], ['an', 0.14, -8]], 'Con el brazo por detrás del cuerpo la cabeza larga, que cruza el hombro, está estirada al empezar: hace la <b>flexión y supinación</b> del codo desde una posición larga.', 'Forma parte del bíceps braquial: la cabeza corta también trabaja.'),
    bicepscorta: M('curlScott', 18, 'largo', [['br', 0.06, -16], ['br', 0.5, -19], ['br', 0.95, -13], ['an', 0.14, -9]], 'Con el brazo apoyado por delante del cuerpo la cabeza larga queda floja y la corta hace más parte de la <b>flexión del codo</b>.', 'Forma parte del bíceps braquial. En esta vista lateral queda por dentro, detrás de la cabeza larga.', true),
    braquial: M('curlInvertido', 22, 'largo', [['br', 0.45, -8], ['br', 0.92, -12], ['an', 0.1, -7]], 'Con la palma hacia abajo el bíceps queda en desventaja y el <b>braquial</b> hace la mayor parte de la <b>flexión de codo</b>.', 'Ayuda el braquiorradial. Queda debajo del bíceps.', true),
    tricepslarga: M('extNuca', 22, 'penna', [['br', -0.08, 12], ['br', 0.45, 17], ['br', 0.95, 11], ['an', 0.04, 7]], '<b>Extensión de codo</b> con el brazo arriba: así la cabeza larga, la única que cruza el hombro, queda estirada y es la que más trabaja.', 'Forma parte del tríceps braquial: la cabeza lateral y la medial también trabajan.'),
    tricepslat: M('jalonProno', 18, 'penna', [['br', 0.14, 15], ['br', 0.55, 19], ['br', 0.95, 12], ['an', 0.04, 7]], '<b>Extensión de codo</b> con el brazo abajo y agarre prono: la cabeza larga está floja y la lateral hace más parte del trabajo.', 'Forma parte del tríceps braquial: trabaja junto con la cabeza medial.'),
    tricepsmed: M('jalonSupino', 15, 'penna', [['br', 0.5, 9], ['br', 0.76, 12], ['br', 0.97, 10], ['an', 0.04, 7]], 'La cabeza medial trabaja en toda <b>extensión de codo</b>; con agarre supino y el brazo pegado al cuerpo es donde más se nota.', 'Forma parte del tríceps braquial. Es la más profunda: queda debajo de la cabeza larga y la lateral.', true),
    anconeo: M('jalonTriceps', 14, 'abanico', [['an', 0.24, 7], ['an', 0.04, 9], ['br', 0.94, 9]], '<b>Extensión de codo</b>: al final del recorrido ayuda al tríceps.', 'El tríceps hace casi todo el trabajo; el ancóneo es pequeño y no se puede aislar.'),
    pronredondo: M('pronMartillo', 22, 'largo', [['an', -0.04, 14], ['an', 0.22, 6], ['an', 0.46, -6]], 'Girar el antebrazo hacia la palma abajo es <b>pronación</b>. Con el codo flexionado trabaja más.', 'Ayuda el pronador cuadrado.'),
    palmarmayor: M('curlMuneca', 22, 'penna', [['an', 0.0, -16], ['an', 0.45, -22], ['an', 0.92, -14], ['mn', 0.3, -12]], 'Subir la mancuerna con la palma arriba es <b>flexión de muñeca</b>.', 'Trabajan a la vez el palmar menor y el cubital anterior.'),
    palmarmenor: M('flexPalma', 12, 'largo', [['an', 0.0, -14], ['an', 0.4, -20], ['an', 0.9, -14], ['mn', 0.55, -16]], '<b>Flexión de muñeca</b> tensando la aponeurosis palmar, que es donde se inserta.', 'No todo el mundo lo tiene. Trabajan a la vez los demás flexores de la muñeca.'),
    cubant: M('desvCubital', 22, 'penna', [['an', -0.02, 18], ['an', 0.45, 22], ['an', 0.95, 18], ['mn', 0.2, 16]], 'Llevar la muñeca hacia el meñique es <b>desviación cubital</b>, una de sus funciones.', 'Ayuda el cubital posterior.'),
    flexsup: M('curlDedos', 24, 'penna', [['an', 0.02, -16], ['an', 0.5, -24], ['an', 0.96, -16], ['mn', 0.55, -14], ['f1', 0.6, -9], ['f2', 0.3, -7]], 'Cerrar los dedos sobre la barra es <b>flexión</b> de muñeca, metacarpofalángicas e interfalángicas proximales.', 'El flexor profundo trabaja a la vez.'),
    flexprof: M('colgarse', 22, 'penna', [['an', 0.06, 15], ['an', 0.45, 19], ['an', 0.95, 13], ['mn', 0.5, 13], ['f1', 0.5, 8], ['f3', 0.3, 6]], 'Colgarse exige apretar <b>hasta la punta de los dedos</b>: solo el flexor profundo flexiona las falanges distales.', 'Trabaja junto con el flexor superficial. Está en profundidad.', true),
    flexlargopulgar: M('pinza', 16, 'penna', [['an', 0.3, 14], ['an', 0.85, 12], ['mn', 0.12, 16], ['p1', 0.5, 8], ['p3', 0.4, 6]], 'Apretar con la punta del pulgar es <b>flexión</b> de su interfalángica, que solo mueve este músculo.', 'Está en profundidad, en la cara anterior del antebrazo.', true),
    proncuadrado: M('pronRecto', 34, 'paralelo', [['an', 0.85, 26], ['an', 0.85, 0], ['an', 0.85, -26]], 'Girar la palma hacia abajo es <b>pronación</b>. Con el codo estirado el pronador redondo pierde ventaja.', 'Trabaja a la vez el pronador redondo. Está en profundidad, junto a la muñeca.', true),
    braquiorradial: M('curlMartillo', 20, 'largo', [['br', 0.62, -2], ['br', 0.95, -12], ['an', 0.45, -10], ['an', 0.96, -6]], 'Con el pulgar hacia arriba (semipronación) la <b>flexión de codo</b> carga mucho al braquiorradial.', 'Ayudan el bíceps y el braquial.'),
    primerradial: M('extMuneca', 20, 'largo', [['an', -0.06, -16], ['an', 0.4, -22], ['an', 0.92, -14], ['mn', 0.18, -12]], 'Subir la mancuerna con la palma abajo es <b>extensión de muñeca</b>.', 'Trabajan a la vez el segundo radial y el cubital posterior.'),
    segundoradial: M('desvRadial', 20, 'largo', [['an', 0.0, -18], ['an', 0.45, -24], ['an', 0.95, -16], ['mn', 0.25, -12]], 'Llevar la muñeca hacia el pulgar es <b>desviación radial</b>, junto con la extensión.', 'Ayudan el primer radial y el palmar mayor.'),
    supinador: M('supMartillo', 22, 'paralelo', [['an', -0.02, -18], ['an', 0.1, 0], ['an', 0.22, 18]], 'Girar la palma hacia arriba con el codo estirado es <b>supinación</b> sin ayuda del bíceps.', 'Con el codo flexionado el bíceps haría casi todo. Está en profundidad.', true),
    extcomun: M('abrirDedos', 30, 'penna', [['an', 0.05, 4], ['an', 0.55, 0], ['an', 0.98, -2], ['mn', 0.55, 0], ['q1', 0.6, 0]], 'Abrir y estirar los dedos es <b>extensión y abducción</b> de los dedos 2.º a 5.º', 'Ayudan el extensor del índice y el del meñique.'),
    extmenique: M('extMenique', 14, 'largo', [['an', 0.04, -16], ['an', 0.5, -20], ['an', 0.95, -16], ['mn', 0.6, -14], ['f1', 0.5, -8], ['f2', 0.6, -6]], 'Levantar el meñique es <b>extensión</b> de sus articulaciones.', 'El extensor común de los dedos trabaja a la vez.'),
    cubpost: M('extMunecaCubital', 20, 'penna', [['an', 0.02, -14], ['an', 0.5, -20], ['an', 0.95, -14], ['mn', 0.3, -12]], 'Extender la muñeca hacia el meñique une sus dos funciones: <b>extensión y desviación cubital</b>.', 'Ayudan los radiales y el extensor común.'),
    ablargopulgar: M('separarPulgar', 22, 'penna', [['an', 0.3, 10], ['an', 0.65, -4], ['an', 0.96, -22], ['p1', 0.1, -2]], 'Separar el pulgar es la <b>abducción</b> de su articulación en silla de montar.', 'Ayuda el extensor corto del pulgar.'),
    extcortopulgar: M('extPulgar', 16, 'largo', [['an', 0.55, 2], ['an', 0.9, -16], ['p1', 0.3, -6], ['p2', 0.1, -4]], 'Estirar el pulgar desde la base es <b>extensión</b> de la silla de montar y la metacarpofalángica.', 'El extensor largo del pulgar trabaja a la vez.'),
    extlargopulgar: M('pulgarAtras', 16, 'largo', [['an', 0.35, -16], ['an', 0.85, -18], ['mn', 0.08, -18], ['p1', 0.6, -7], ['p3', 0.3, -5]], 'Llevar el pulgar hacia atrás estirándolo entero es <b>extensión</b> de la metacarpofalángica y la interfalángica.', 'Ayuda el extensor corto del pulgar.'),
    extindice: M('extIndice', 14, 'largo', [['an', 0.5, -14], ['an', 0.92, -18], ['mn', 0.5, -14], ['f1', 0.5, -8], ['f2', 0.6, -6]], 'Levantar el índice es <b>extensión</b> de sus articulaciones.', 'El extensor común de los dedos trabaja a la vez.')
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
    $('ejgSvg').setAttribute('viewBox', ex.vision ? '0 -172 700 612' : '0 0 700 440');
    if (ex.vision) o += franja(ex);
    o += ex.fondo || '';
    if (ex.detras) o += ex.detras(J, p, k);
    if (ex.tobillo) o += linea([J.K, J.A], '#8d97ab', ex.anchos.pi) + pieDeFrente(J, p.gp);
    else if (ex.cerca) o += figuraMano(J, p, ex);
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
    tiene: id => id === 'gmax' || !!MUSCULO[id],
    titulo: id =>id === 'gmax' ? 'hip thrust' : E[MUSCULO[id].ex].titulo.toLowerCase(),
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
