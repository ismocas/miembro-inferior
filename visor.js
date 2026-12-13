// Vista 3D de un músculo: huesos, origen, inserción, fibras y animación. Sirve para todos.
window.Visor = (function () {
  const $ = id => document.getElementById(id);
  const V3 = THREE.Vector3;
  const escena = $('escena'), fase = $('fase'), svg = $('lineas');
  const AZUL = 0x38a5ff, AMBAR = 0xffc32b;
  let renderer;
  try { renderer = new THREE.WebGLRenderer({ antialias: true }); }
  catch (e) { fase.textContent = 'Este navegador no puede mostrar gráficos 3D (WebGL).'; return { mostrar() {} }; }
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setClearColor(0x14171d);
  escena.prepend(renderer.domElement);

  const mundo = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(35, 1, 1, 2000);
  mundo.add(camara, new THREE.HemisphereLight(0xffffff, 0x404552, 0.75));
  const foco = new THREE.DirectionalLight(0xffffff, 0.55);
  foco.position.set(30, 40, 60);
  camara.add(foco);

  // ───────── Geometrías ─────────
  const cache = {};
  function geometria(id) {
    if (cache[id]) return cache[id];
    const bytes = b64 => { const s = atob(b64), a = new Uint8Array(s.length); for (let i = 0; i < s.length; i++) a[i] = s.charCodeAt(i); return a.buffer; };
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(bytes(MALLAS[id].p)), 3));
    g.setIndex(new THREE.BufferAttribute(new Uint32Array(bytes(MALLAS[id].i)), 1));
    g.computeVertexNormals();
    g.computeBoundingBox();
    g.computeBoundingSphere();
    return cache[id] = g;
  }
  const puntosDe = g => Array.from({ length: g.attributes.position.count }, (_, i) => new V3().fromBufferAttribute(g.attributes.position, i));
  const media = lista => lista.reduce((s, p) => s.add(p), new V3()).divideScalar(lista.length || 1);
  const pocos = (lista, n) => { const k = Math.max(1, Math.floor(lista.length / n)); return lista.filter((_, i) => i % k === 0); };
  const cerca = (p, lista) => Math.sqrt(lista.reduce((m, q) => Math.min(m, p.distanceToSquared(q)), Infinity));

  const matHueso = new THREE.MeshStandardMaterial({ color: 0xe6d9bc, roughness: 0.75, transparent: true });
  // Huesos de cada región. Los del miembro superior están en otro archivo, que se carga solo al abrir un músculo de esa región.
  const dedos5 = (fp, fm, fd) => [1, 2, 3, 4, 5].flatMap(d => [fp + d, ...(d > 1 ? [fm + d] : []), fd + d]);
  const REGION = {
    inferior: { texto: 'Huesos del miembro inferior derecho', huesos: ['coxal', 'sacro', 'coccix', 'l5', 'femur', 'rotula', 'tibia', 'perone', 'talo', 'calcaneo',
      'navicular', 'cuboides', 'cun1', 'cun2', 'cun3', 'sesamoideos', 'mt1', 'mt2', 'mt3', 'mt4', 'mt5', ...dedos5('fp', 'fm', 'fd')] },
    superior: { texto: 'Huesos del miembro superior derecho', archivo: 'datos/mallas-superior.js?v=2', prueba: 'humero',
      huesos: ['clavicula', 'escapula', 'humero', 'radio', 'cubito', 'escafoides', 'semilunar', 'piramidal', 'pisiforme', 'trapecio', 'trapezoide', 'grande', 'ganchoso',
        'mc1', 'mc2', 'mc3', 'mc4', 'mc5', ...dedos5('mfp', 'mfm', 'mfd')] },
  };
  const regionDe = m => REGION[m.region ? m.region.id : 'inferior'];
  function esqueleto(r) {
    if (!r.grupo) { r.grupo = new THREE.Group(); r.huesos.forEach(id => r.grupo.add(new THREE.Mesh(geometria(id), matHueso))); mundo.add(r.grupo); }
    Object.values(REGION).forEach(x => { if (x.grupo) x.grupo.visible = x === r; });
  }
  // Carga (una sola vez) el archivo de mallas de una región.
  function cargar(r) {
    if (!r.archivo || MALLAS[r.prueba]) return Promise.resolve();
    return r.cargando || (r.cargando = new Promise((bien, mal) => {
      const s = document.createElement('script');
      s.src = r.archivo; s.onload = bien;
      s.onerror = () => { r.cargando = null; s.remove(); mal(); };
      document.head.appendChild(s);
    }));
  }

  // ───────── Fibras ─────────
  // Ejes principales de una nube de puntos (iteración de potencias).
  function ejes(puntos) {
    const c = media(puntos.map(p => p.clone()));
    const quitar = [];
    const eje = semilla => {
      let v = semilla.clone();
      for (let k = 0; k < 40; k++) {
        const s = new V3(), d = new V3();
        for (const p of puntos) { d.subVectors(p, c); for (const q of quitar) d.addScaledVector(q, -d.dot(q)); s.addScaledVector(d, d.dot(v)); }
        if (s.lengthSq() < 1e-12) break;
        v = s.normalize();
      }
      quitar.push(v);
      return v;
    };
    const a = eje(new V3(0.2, 1, 0.1)), b = eje(new V3(1, 0.1, 0.3));
    return { c, a, b, n: new V3().crossVectors(a, b).normalize() };
  }

  // Glúteo mayor: líneas guía entre el borde de origen y el de inserción, vistas desde atrás.
  function guiasGluteo() {
    const origen = [[-6.4, 97], [-3.6, 93], [-3.1, 90], [-1.2, 87], [-0.2, 83], [-0.8, 80]];
    const fin = [[-14.2, 92], [-16.4, 86], [-15.6, 80], [-15, 75], [-14.6, 71]];
    function enLinea(linea, s) {
      const largos = linea.slice(1).map((q, i) => Math.hypot(q[0] - linea[i][0], q[1] - linea[i][1]));
      let d = s * largos.reduce((a, b) => a + b, 0), i = 0;
      while (i < largos.length - 1 && d > largos[i]) d -= largos[i++];
      const f = d / largos[i];
      return [linea[i][0] + (linea[i + 1][0] - linea[i][0]) * f, linea[i][1] + (linea[i + 1][1] - linea[i][1]) * f];
    }
    const guias = [];
    for (let k = 0; k <= 800; k++) { const s = -0.35 + 1.7 * k / 800; guias.push({ s, a: enLinea(origen, s), b: enLinea(fin, s) }); }
    return p => {
      const x = p.x - 0.6 * (p.z + 8), y = p.y;
      let mejor = Infinity, s = 0, v = 0;
      for (const g of guias) {
        const dx = g.b[0] - g.a[0], dy = g.b[1] - g.a[1];
        const t = ((x - g.a[0]) * dx + (y - g.a[1]) * dy) / (dx * dx + dy * dy);
        const tc = Math.max(-0.3, Math.min(1.3, t));
        const d = Math.hypot(x - g.a[0] - dx * tc, y - g.a[1] - dy * tc);
        if (d < mejor) { mejor = d; s = g.s; v = t; }
      }
      return [(s + 0.35) / 1.7 * 75, v * 22];
    };
  }

  // Calcula para cada vértice "qué fibra es" y cuánto ha avanzado. Devuelve el avance 0..1 (origen → inserción).
  function prepararFibras(g, tipo, origenes, inserciones, parte) {
    const pts = puntosDe(g), n = pts.length;
    const fib = new Float32Array(n * 4), tendon = new Float32Array(n), avance = new Float32Array(n);
    const cO = media(origenes.map(p => p.clone()));
    const cI = inserciones.length ? media(inserciones.map(p => p.clone())) : null;
    const porDistancia = () => {
      const d = pts.map(p => cerca(p, origenes));
      if (inserciones.length) pts.forEach((p, i) => { const b = cerca(p, inserciones); avance[i] = d[i] / (d[i] + b || 1); });
      else { const max = Math.max(...d) || 1; d.forEach((v, i) => avance[i] = v / max); }
    };
    let anillo = 0, modo = 0;

    if (tipo === 'gmax') {
      const f = guiasGluteo();
      pts.forEach((p, i) => { const [c, a] = f(p); fib.set([1, 0, c, a], i * 4); });
      porDistancia();
    } else if (tipo === 'abanicoI' || tipo === 'abanicoO' || tipo === 'paralelo') {
      const e = ejes(pts);
      const fin = cI || e.c.clone().multiplyScalar(2).sub(cO);
      if (tipo === 'paralelo') {
        const d = fin.clone().sub(cO).normalize();
        let trav = new V3().crossVectors(e.n, d);
        if (trav.lengthSq() < 0.05) trav = e.b.clone();
        trav.normalize();
        pts.forEach((p, i) => fib.set([1, 0, p.dot(trav) / 0.28 + 500, p.dot(d)], i * 4));
      } else {
        const punta = tipo === 'abanicoI' ? fin : cO;
        const u = e.c.clone().sub(punta).normalize();
        const w = new V3().crossVectors(e.n, u).normalize();
        const largo = Math.max(...pts.map(p => p.distanceTo(punta)));
        const d = new V3();
        pts.forEach((p, i) => { d.subVectors(p, punta); fib.set([1, 0, Math.atan2(d.dot(w), d.dot(u)) * largo * 0.65 / 0.28 + 500, d.length()], i * 4); });
      }
      porDistancia();
    } else {
      // Músculos alargados: eje central y ángulo alrededor de él.
      modo = tipo === 'bipenna' ? 2 : 1;
      const e = ejes(pts);
      const eje = e.a.clone();
      const ref = cI ? cI.clone().sub(cO) : new V3(0, -1, 0);
      if (eje.dot(ref) < 0) eje.negate();
      const proy = pts.map(p => p.dot(eje));
      const min = Math.min(...proy), max = Math.max(...proy), N = 28;
      const suma = Array.from({ length: N }, () => new V3()), cuantos = new Array(N).fill(0);
      pts.forEach((p, i) => {
        avance[i] = (proy[i] - min) / (max - min || 1);
        const k = Math.min(N - 1, Math.floor(avance[i] * N)); suma[k].add(p); cuantos[k]++;
      });
      let espina = suma.map((s, k) => cuantos[k] ? s.divideScalar(cuantos[k]) : null);
      for (let k = 0; k < N; k++) if (!espina[k]) {
        let a = k; while (a >= 0 && !espina[a]) a--;
        let b = k; while (b < N && !espina[b]) b++;
        espina[k] = (a < 0 ? espina[b] : b >= N ? espina[a] : espina[a].clone().lerp(espina[b], (k - a) / (b - a))).clone();
      }
      for (let v = 0; v < 2; v++) espina = espina.map((p, k) => k === 0 || k === N - 1 ? p : p.clone().multiplyScalar(2).add(espina[k - 1]).add(espina[k + 1]).divideScalar(4));
      const tang = espina.map((p, k) => espina[Math.min(N - 1, k + 1)].clone().sub(espina[Math.max(0, k - 1)]).normalize());
      const lado = [], recorrido = [0];
      let previo = new V3(0, 0, 1);
      for (let k = 0; k < N; k++) {
        const s = previo.clone().addScaledVector(tang[k], -previo.dot(tang[k]));
        if (s.lengthSq() < 1e-6) s.set(1, 0, 0).addScaledVector(tang[k], -tang[k].x);
        previo = s.normalize(); lado.push(previo);
        if (k) recorrido.push(recorrido[k - 1] + espina[k].distanceTo(espina[k - 1]));
      }
      const radio = new Array(N).fill(0), locales = [];
      pts.forEach((p, i) => {
        const pos = Math.max(0, Math.min(N - 1.001, avance[i] * N - 0.5)), k = Math.floor(pos), f = pos - k;
        const c = espina[k].clone().lerp(espina[k + 1], f), t = tang[k].clone().lerp(tang[k + 1], f).normalize();
        const e1 = lado[k].clone().lerp(lado[k + 1], f).normalize(), e2 = new V3().crossVectors(t, e1);
        const d = p.clone().sub(c), x = d.dot(e1), y = d.dot(e2), r = Math.hypot(x, y) || 1e-4;
        const b = Math.min(N - 1, Math.floor(avance[i] * N));
        radio[b] += r;
        locales.push({ x: x / r, y: y / r, axial: recorrido[k] + (recorrido[k + 1] - recorrido[k]) * f + d.dot(t), b });
      });
      for (let k = 0; k < N; k++) radio[k] = cuantos[k] ? radio[k] / cuantos[k] : 0;
      const grueso = Math.max(...radio);
      anillo = Math.max(10, Math.min(56, Math.round(2 * Math.PI * grueso / 0.3)));
      const inclinacion = tipo === 'largo' ? 0 : tipo === 'bipenna' ? 2.2 : (parte % 2 ? -1.8 : 1.8);
      const limite = Math.min(0.5, grueso * 0.38);
      locales.forEach((l, i) => {
        fib.set([l.x, l.y, l.axial * inclinacion, l.axial], i * 4);
        tendon[i] = Math.max(0, Math.min(1, (limite - radio[l.b]) / 0.12));
      });
    }
    g.setAttribute('aFib', new THREE.BufferAttribute(fib, 4));
    g.setAttribute('aTend', new THREE.BufferAttribute(tendon, 1));
    return { avance, anillo, modo };
  }

  function materialFibras(info) {
    const m = new THREE.MeshStandardMaterial({ color: 0xc4534a, roughness: 0.72, transparent: true, side: THREE.DoubleSide, depthWrite: false });
    m.onBeforeCompile = sh => {
      sh.uniforms.uAnillo = { value: info.anillo };
      sh.uniforms.uModo = { value: info.modo };
      sh.vertexShader = 'attribute vec4 aFib; attribute float aTend; varying vec4 vFib; varying float vTend;\n' +
        sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vFib = aFib; vTend = aTend;');
      sh.fragmentShader = 'uniform float uAnillo; uniform float uModo; varying vec4 vFib; varying float vTend;\n' +
        'float azarF(float n){ return fract(sin(n*12.9898)*43758.5453); }\n' +
        sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
          float c = vFib.z; float ancho = fwidth(vFib.z);
          if (uModo > 0.5) {
            float ang = atan(vFib.y, vFib.x);
            if (uModo > 1.5) ang = abs(ang);
            c += ang / 6.2831853 * uAnillo;
            ancho += length(fwidth(vFib.xy)) / 6.2831853 * uAnillo;
          }
          float idf = floor(c);
          if (uModo > 0.5 && uModo < 1.5 && abs(vFib.z) < 0.001) idf = mod(idf, uAnillo);
          float h = azarF(idf);
          float borde = fract(c);
          float nitidez = clamp(1.6 - ancho * 2.2, 0.0, 1.0);
          float surco = 1.0 - smoothstep(0.10, 0.10 + max(ancho, 0.05), min(borde, 1.0 - borde));
          float fina = azarF(floor(c * 4.0) + floor(vFib.w * 0.8 + h * 9.0) * 57.0) - 0.5;
          float tono = 1.0 + ((h - 0.5) * 0.45 + fina * 0.22) * nitidez - surco * 0.5 * nitidez;
          vec3 rojo = diffuseColor.rgb * tono;
          vec3 claro = vec3(0.80, 0.74, 0.66) * (1.0 + (tono - 1.0) * 0.4);
          diffuseColor.rgb = mix(rojo, claro, vTend);`);
    };
    return m;
  }

  // ───────── Zonas de origen e inserción ─────────
  const lisa = color => new THREE.MeshStandardMaterial({ color, emissive: color, emissiveIntensity: 0.35, side: THREE.DoubleSide,
    polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4 });
  const rayada = color => new THREE.ShaderMaterial({
    side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -4, polygonOffsetUnits: -4,
    uniforms: { brillo: { value: 0 }, color: { value: new THREE.Color(color) } },
    vertexShader: 'varying vec3 vP; void main() { vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: 'uniform float brillo; uniform vec3 color; varying vec3 vP; void main() { float r = step(0.5, fract((vP.x + vP.y + vP.z) * 1.9)); gl_FragColor = vec4(mix(color, color * 0.22, r) + brillo * 0.35, 1.0); }'
  });

  // ───────── Montaje del músculo elegido ─────────
  let actual = null;
  function montar(m) {
    if (actual) {
      mundo.remove(actual.grupo);
      actual.desechar.forEach(x => x.dispose());
      actual.etiquetas.forEach(e => { e.div.remove(); e.linea.remove(); e.marca.remove(); });
    }
    const grupo = new THREE.Group(), desechar = [];
    mundo.add(grupo);
    const poner = (g, mat, orden) => { const x = new THREE.Mesh(g, mat); if (orden) x.renderOrder = orden; grupo.add(x); desechar.push(mat); return x; };

    const zonas = { o: [], i: [] }, xray = [], mallasZona = {};
    for (const [clave, lado, color, mat] of [['o', 'o', AZUL, lisa], ['oa', 'o', AZUL, rayada], ['i', 'i', AMBAR, lisa], ['ia', 'i', AMBAR, rayada]]) {
      const id = clave + '_' + m.id;
      if (!MALLAS[id]) continue;
      const malla = poner(geometria(id), mat(color));
      zonas[lado].push(malla); mallasZona[clave] = malla;
      // Copia tenue que se ve a través del hueso y del músculo.
      const fantasma = poner(geometria(id), new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.2, depthTest: false, depthWrite: false, side: THREE.DoubleSide }), 10);
      xray.push({ fantasma, lado });
    }

    const estructuras = (m.est || []).map(e => {
      const x = poner(geometria(e.id), new THREE.MeshStandardMaterial({ color: e.id === 'tracto' ? 0xdfe6ee : 0xd9d2c3, roughness: 0.6,
        transparent: true, opacity: e.id === 'tracto' ? 0.4 : 0.8, depthWrite: false, side: THREE.DoubleSide }), 1);
      return { malla: x, def: e };
    });

    const nubeO = pocos(zonas.o.flatMap(z => puntosDe(z.geometry)), 160);
    let nubeI = pocos(zonas.i.flatMap(z => puntosDe(z.geometry)), 160);
    const ids = ['m_' + m.id];
    for (let k = 1; MALLAS['m_' + m.id + '_' + k]; k++) ids.push('m_' + m.id + '_' + k);
    if (!nubeI.length) {
      // Sin zona en el hueso (inserta en el tracto): se toma el extremo del músculo más alejado del origen.
      const todos = ids.flatMap(id => puntosDe(geometria(id))), cO = media(nubeO.map(p => p.clone()));
      nubeI = todos.sort((a, b) => b.distanceToSquared(cO) - a.distanceToSquared(cO)).slice(0, 60);
    }

    const musculos = ids.map((id, parte) => {
      const g = geometria(id).clone();
      const esTendon = (m.tendones || []).includes(parte);
      const tipo = m.id === 'admayor' && parte ? 'paralelo' : m.fib;
      const info = prepararFibras(g, tipo, nubeO.length ? nubeO : nubeI, nubeI, parte);
      if (esTendon) g.attributes.aTend.array.fill(1);
      // Triángulos ordenados de origen a inserción para "dibujar" el músculo.
      const idx = g.index.array, tris = [];
      for (let i = 0; i < idx.length; i += 3) tris.push([info.avance[idx[i]] + info.avance[idx[i + 1]] + info.avance[idx[i + 2]], idx[i], idx[i + 1], idx[i + 2]]);
      tris.sort((a, b) => a[0] - b[0]);
      tris.forEach((t, i) => idx.set([t[1], t[2], t[3]], i * 3));
      g.index.needsUpdate = true;
      desechar.push(g);
      const profundidad = poner(g, new THREE.MeshBasicMaterial({ colorWrite: false, transparent: true, side: THREE.DoubleSide }), 2);
      const malla = poner(g, materialFibras(info), 3);
      return { malla, profundidad, triangulos: idx.length / 3 };
    });

    // Resto del mismo músculo (otras cabezas), en gris translúcido para ver dónde está la elegida.
    const junto = (m.junto || []).flatMap(id => {
      const lista = [];
      for (let k = 0; MALLAS[k ? 'm_' + id + '_' + k : 'm_' + id]; k++)
        lista.push(poner(geometria(k ? 'm_' + id + '_' + k : 'm_' + id), new THREE.MeshStandardMaterial({ color: 0xa7afbd, roughness: 0.8,
          transparent: true, opacity: 0.32, depthWrite: false, side: THREE.DoubleSide }), 1));
      return lista;
    });

    if (m.puente && mallasZona.ia) {
      const pz = puntosDe(mallasZona.ia.geometry), c = media(pz.map(p => p.clone()));
      const destino = pz.reduce((a, b) => b.distanceToSquared(c) < a.distanceToSquared(c) ? b : a);
      const salida = puntosDe(musculos[0].malla.geometry).reduce((a, b) => b.distanceToSquared(destino) < a.distanceToSquared(destino) ? b : a);
      const g = new THREE.TubeGeometry(new THREE.LineCurve3(salida, destino), 8, 0.14, 8);
      desechar.push(g);
      poner(g, new THREE.MeshStandardMaterial({ color: 0xd9d2c3 }));
    }

    // Caja que hay que encuadrar.
    const caja = new THREE.Box3();
    [...musculos.map(x => x.malla), ...zonas.o, ...zonas.i].forEach(x => { x.geometry.computeBoundingBox(); caja.union(x.geometry.boundingBox); });

    // Etiquetas
    const etiquetas = [];
    function puntoDe(malla, filtro) {
      let pts = puntosDe(malla.geometry);
      if (filtro) { const f = pts.filter(filtro); if (f.length) pts = f; }
      const c = media(pts.map(p => p.clone()));
      return pts.reduce((a, b) => b.distanceToSquared(c) < a.distanceToSquared(c) ? b : a);
    }
    const nombreLado = { o: 'Origen', i: 'Inserción' };
    for (const lado of ['o', 'i']) {
      const texto = lado === 'o' ? m.eo : m.ei;
      const modelo = mallasZona[lado], anadida = mallasZona[lado + 'a'];
      if (texto && modelo) etiquetas.push(etiqueta(`${nombreLado[lado]} · ${texto}`, lado, puntoDe(modelo)));
      const textoAnadida = (lado === 'o' ? m.eoa : m.eia) || (m.id === 'gmax' ? 'sacro' : '4.º dedo');
      if (anadida && modelo) etiquetas.push(etiqueta(`${nombreLado[lado]} · ${textoAnadida}`, lado, puntoDe(anadida)));
      if (texto && !modelo && anadida) etiquetas.push(etiqueta(`${nombreLado[lado]} · ${texto}`, lado, puntoDe(anadida)));
    }
    (m.etiquetas || []).forEach(d => etiquetas.push(etiqueta(d.texto, d.zona, puntoDe(mallasZona[d.zona],
      p => (d.minY === undefined || p.y >= d.minY) && (d.maxY === undefined || p.y <= d.maxY)))));
    estructuras.filter(e => e.def.texto).forEach(e => {
      const pts = puntosDe(e.malla.geometry).filter(p => Math.abs(p.y - e.def.y) < 1.2);
      etiquetas.push(etiqueta(e.def.texto, 'i', media(pts), e.malla));
    });

    actual = { m, grupo, desechar, zonas, xray, estructuras, musculos, junto, etiquetas, caja };
  }

  function etiqueta(texto, lado, punto, de) {
    const color = lado === 'o' ? '#38a5ff' : '#ffc32b';
    const div = document.createElement('div');
    div.className = 'etiqueta'; div.textContent = texto; div.style.borderColor = color;
    escena.appendChild(div);
    const linea = document.createElementNS('http://www.w3.org/2000/svg', 'polyline');
    const marca = document.createElementNS('http://www.w3.org/2000/svg', 'circle');
    linea.setAttribute('fill', 'none'); linea.setAttribute('stroke', color); linea.setAttribute('stroke-width', '2');
    marca.setAttribute('r', '4'); marca.setAttribute('fill', color);
    svg.append(linea, marca);
    return { div, linea, marca, punto, lado, de, visible: false };
  }

  function pintarEtiquetas() {
    const w = escena.clientWidth, h = escena.clientHeight;
    for (const lado of ['o', 'i']) {
      const lista = actual.etiquetas.filter(e => e.lado === lado).map(e => {
        const p = e.punto.clone().project(camara);
        return { e, x: (p.x + 1) / 2 * w, y: (1 - p.y) / 2 * h };
      }).sort((a, b) => a.y - b.y);
      let libre = 12;
      lista.forEach((q, k) => {
        const tope = h - 130 - (lista.length - 1 - k) * 44;
        const arriba = Math.max(libre, Math.min(tope, q.y - 16));
        libre = arriba + 44;
        const { e, x, y } = q;
        const visible = e.visible && (!e.de || e.de.visible);
        const ancho = e.div.offsetWidth;
        const izq = lado === 'o' ? 18 : w - ancho - 18;
        e.div.style.left = izq + 'px'; e.div.style.top = arriba + 'px'; e.div.style.opacity = visible ? 1 : 0;
        e.linea.setAttribute('points', `${lado === 'o' ? izq + ancho : izq},${arriba + 16} ${x},${y}`);
        e.marca.setAttribute('cx', x); e.marca.setAttribute('cy', y);
        e.linea.style.opacity = e.marca.style.opacity = visible ? 1 : 0;
      });
    }
  }

  // ───────── Cámara ─────────
  const VISTAS = { posterior: [Math.PI, 0.06], lateral: [-Math.PI / 2, 0.06], anterior: [0, 0.06], medial: [Math.PI / 2, 0.06], superior: [Math.PI, 1.42], inferior: [0, -1.42] };
  const cam = { giro: Math.PI, alto: 0.06, distancia: 90, centro: new V3() };
  let destino = null;
  const direccion = (giro, alto) => new V3(Math.sin(giro) * Math.cos(alto), Math.sin(alto), Math.cos(giro) * Math.cos(alto));
  function distanciaPara(giro, alto) {
    const c = actual.caja.getCenter(new V3()), atras = direccion(giro, alto);
    const derecha = new V3().crossVectors(new V3(0, 1, 0), atras).normalize(), arriba = new V3().crossVectors(atras, derecha);
    let ancho = 0, alt = 0, fondo = 0;
    for (const x of [actual.caja.min.x, actual.caja.max.x]) for (const y of [actual.caja.min.y, actual.caja.max.y]) for (const z of [actual.caja.min.z, actual.caja.max.z]) {
      const d = new V3(x, y, z).sub(c);
      ancho = Math.max(ancho, Math.abs(d.dot(derecha))); alt = Math.max(alt, Math.abs(d.dot(arriba))); fondo = Math.max(fondo, Math.abs(d.dot(atras)));
    }
    const t = Math.tan(17.5 * Math.PI / 180), aspecto = (escena.clientWidth || 1000) / (escena.clientHeight || 800);
    return Math.max(22, Math.max(alt * 1.35 / t, ancho / (t * aspecto * 0.52)) + fondo * 0.6);
  }
  function irA(vista) {
    const [g, a] = VISTAS[vista];
    destino = { giro: cam.giro + Math.atan2(Math.sin(g - cam.giro), Math.cos(g - cam.giro)), alto: a, distancia: distanciaPara(g, a), centro: actual.caja.getCenter(new V3()) };
  }
  function colocarCamara() {
    camara.position.copy(direccion(cam.giro, cam.alto)).multiplyScalar(cam.distancia).add(cam.centro);
    camara.lookAt(cam.centro);
    camara.updateMatrixWorld();
  }
  // Ratón: arrastrar gira, botón derecho (o mayúsculas) desplaza. Táctil: un dedo gira; dos dedos acercan, alejan y desplazan.
  let arrastre = null;
  const dedos = new Map();
  const zoom = f => { cam.distancia = Math.max(12, Math.min(320, cam.distancia * f)); };
  function desplazar(dx, dy) {
    const k = cam.distancia * 0.0011;
    cam.centro.addScaledVector(new V3().setFromMatrixColumn(camara.matrixWorld, 0), -dx * k);
    cam.centro.addScaledVector(new V3().setFromMatrixColumn(camara.matrixWorld, 1), dy * k);
  }
  function pinza() {
    const [a, b] = [...dedos.values()];
    return { d: Math.hypot(a.x - b.x, a.y - b.y) || 1, x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }
  function empezar() {
    if (dedos.size >= 2) arrastre = { pinza: pinza() };
    else if (dedos.size === 1) { const p = [...dedos.values()][0]; arrastre = { x: p.x, y: p.y, mover: p.mover }; }
    else arrastre = null;
  }
  escena.addEventListener('pointerdown', e => {
    if (e.target.closest('button')) return;
    dedos.set(e.pointerId, { x: e.clientX, y: e.clientY, mover: e.button === 2 || e.shiftKey });
    destino = null;
    escena.setPointerCapture(e.pointerId);
    empezar();
  });
  escena.addEventListener('pointermove', e => {
    if (!arrastre || !dedos.has(e.pointerId)) return;
    const dedo = dedos.get(e.pointerId);
    dedo.x = e.clientX; dedo.y = e.clientY;
    if (arrastre.pinza) {
      if (dedos.size < 2) return;
      const ahora = pinza(), antes = arrastre.pinza;
      zoom(antes.d / ahora.d);
      desplazar(ahora.x - antes.x, ahora.y - antes.y);
      arrastre.pinza = ahora;
      return;
    }
    const dx = e.clientX - arrastre.x, dy = e.clientY - arrastre.y;
    arrastre.x = e.clientX; arrastre.y = e.clientY;
    if (arrastre.mover) desplazar(dx, dy);
    else {
      cam.giro -= dx * 0.008;
      cam.alto = Math.max(-1.45, Math.min(1.45, cam.alto + dy * 0.006));
    }
  });
  ['pointerup', 'pointercancel'].forEach(n => escena.addEventListener(n, e => { dedos.delete(e.pointerId); empezar(); }));
  escena.addEventListener('contextmenu', e => e.preventDefault());
  escena.addEventListener('wheel', e => {
    e.preventDefault(); destino = null;
    zoom(Math.exp(e.deltaY * 0.001));
  }, { passive: false });
  document.querySelectorAll('[data-vista]').forEach(b => b.addEventListener('click', () => actual && irA(b.dataset.vista)));

  // ───────── Animación: huesos → origen → inserción → músculo ─────────
  const casillas = { musculo: $('verMusculo'), estructuras: $('verEstructuras'), rayos: $('verRayos'), translucido: $('huesosClaros'), opacidad: $('opacidad') };
  let inicio = 0, fija = null;
  function repetir() { inicio = performance.now(); fija = null; casillas.musculo.checked = casillas.estructuras.checked = true; }
  $('repetir').addEventListener('click', () => { repetir(); irA(actual.m.vista); });

  function actualizar(s) {
    const pulso = 0.35 + 0.65 * Math.abs(Math.sin(s * 4));
    for (const [lado, desde, hasta] of [['o', 1, 3], ['i', 3, 5]]) {
      const brilla = s > desde && s < hasta;
      for (const z of actual.zonas[lado]) {
        z.visible = s > desde;
        if (z.material.uniforms) z.material.uniforms.brillo.value = brilla ? pulso - 0.35 : 0;
        else z.material.emissiveIntensity = brilla ? pulso : 0.35;
      }
      actual.etiquetas.filter(e => e.lado === lado).forEach(e => e.visible = s > desde);
    }
    actual.xray.forEach(x => x.fantasma.visible = casillas.rayos.checked && s > (x.lado === 'o' ? 1 : 3));
    actual.estructuras.forEach(e => e.malla.visible = casillas.estructuras.checked && s > 3);
    const crecido = Math.max(0, Math.min(1, (s - 5) / 3));
    for (const x of actual.musculos) {
      x.malla.visible = x.profundidad.visible = casillas.musculo.checked && crecido > 0;
      x.malla.material.opacity = casillas.opacidad.value / 100;
    }
    actual.junto.forEach(x => x.visible = casillas.musculo.checked && crecido > 0);
    // La geometría la comparten la pasada de profundidad y la de color.
    actual.musculos.forEach(x => x.malla.geometry.setDrawRange(0, Math.ceil(x.triangulos * crecido) * 3));
    matHueso.opacity = casillas.translucido.checked ? 0.38 : 1;
    matHueso.depthWrite = !casillas.translucido.checked;
    fase.textContent = s < 1 ? regionDe(actual.m).texto : s < 3 ? '1 · Origen' : s < 5 ? '2 · Inserción'
                     : s < 8 ? '3 · El músculo va del origen a la inserción' : actual.m.n + ': gíralo para explorarlo';
  }

  function ajustar() {
    const w = escena.clientWidth, h = escena.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h);
    camara.aspect = w / h;
    camara.updateProjectionMatrix();
  }
  addEventListener('resize', ajustar);
  ajustar();

  function cuadro() {
    if (!actual) return;
    if (destino) {
      for (const k of ['giro', 'alto', 'distancia']) cam[k] += (destino[k] - cam[k]) * 0.12;
      cam.centro.lerp(destino.centro, 0.12);
      if (Math.abs(destino.giro - cam.giro) < 0.002 && Math.abs(destino.distancia - cam.distancia) < 0.05) destino = null;
    }
    actualizar(fija !== null ? fija : (performance.now() - inicio) / 1000);
    colocarCamara();
    renderer.render(mundo, camara);
    pintarEtiquetas();
  }
  let pedido = null;   // músculo que se está cargando
  (function bucle() { if (!pedido && escena.offsetParent !== null && !document.querySelector('main').inert) cuadro(); requestAnimationFrame(bucle); })();

  function presentar(m) {
    ajustar();
    esqueleto(regionDe(m));
    montar(m);
    casillas.translucido.checked = !!m.translucido;
    const [g, a] = VISTAS[m.vista];
    cam.giro = g + 0.35; cam.alto = a; cam.distancia = distanciaPara(g, a); cam.centro.copy(actual.caja.getCenter(new V3()));
    destino = null;
    repetir();
    cuadro();
  }
  let fijarDespues = null;
  function fijar(t, vista) {
    fija = t;
    if (vista) { const [g, a] = VISTAS[vista]; cam.giro = g; cam.alto = a; cam.distancia = distanciaPara(g, a); }
    cuadro();
  }

  return {
    mostrar(m) {
      const r = regionDe(m);
      if (!r.archivo || MALLAS[r.prueba]) { pedido = null; presentar(m); return; }
      // Primera vez en esta región: se carga su archivo y mientras tanto no se dibuja nada.
      pedido = m;
      renderer.clear();
      if (actual) actual.etiquetas.forEach(e => { e.div.style.opacity = e.linea.style.opacity = e.marca.style.opacity = 0; });
      fase.textContent = 'Cargando el modelo 3D…';
      cargar(r).then(() => {
        if (pedido !== m) return;
        pedido = null; presentar(m);
        if (fijarDespues) { fijar(...fijarDespues); fijarDespues = null; }
      }, () => { if (pedido === m) fase.textContent = 'No se ha podido cargar el modelo 3D. Comprueba la conexión y vuelve a entrar.'; });
    },
    // Solo para comprobaciones: detiene la animación en un instante y una vista.
    fijar(t, vista) { if (pedido) fijarDespues = [t, vista]; else fijar(t, vista); }
  };
})();
