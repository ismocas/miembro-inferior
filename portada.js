// Página principal (miembro inferior / superior), grupos que se despliegan y paso de una pantalla a otra.
(function () {
  const $ = id => document.getElementById(id);
  const REGIONES = [
    { id: 'inferior', n: 'Musculatura del miembro inferior', grupos: GRUPOS, musculos: MUSCULOS },
    { id: 'superior', n: 'Musculatura del miembro superior', grupos: GRUPOS_SUPERIOR, musculos: MUSCULOS_SUPERIOR },
  ];
  REGIONES.forEach(r => r.musculos.forEach(m => { m.region = r; }));
  const listo = m => !!m.o && !!m.fib;   // el músculo ya tiene su ficha y su modelo 3D
  const porId = Object.fromEntries(REGIONES.flatMap(r => r.musculos).filter(listo).map(m => [m.id, m]));
  const porRegion = Object.fromEntries(REGIONES.map(r => [r.id, r]));

  const estilo = document.createElement('style');
  estilo.textContent = `
    #portada { position:fixed; inset:0; z-index:20; overflow-y:auto; background:var(--fondo); padding:36px 24px; }
    #portada[hidden] { display:none; }
    #portada .caja { max-width:1100px; margin:0 auto; }
    #portada h1 { font-size:34px; }
    #portada .sub { color:var(--suave); margin:6px 0 26px; }
    #portada footer { margin-top:30px; }
    .columnas { display:grid; grid-template-columns:repeat(auto-fit, minmax(420px, 1fr)); gap:14px; align-items:start; }
    .columna { display:flex; flex-direction:column; gap:14px; }
    .grupoCaja { background:var(--panel); border:1px solid var(--linea); border-radius:12px; overflow:hidden; }
    .grupoCaja.abierto { border-color:var(--musculo); }
    #portada .cabecera { display:flex; align-items:center; gap:14px; width:100%; min-height:84px; padding:14px 18px;
                         background:none; border:0; border-radius:12px; text-align:left; }
    #portada .cabecera:hover { background:#232835; }
    #portada .cabecera:focus-visible { outline-offset:-3px; }
    .numero { flex:none; width:38px; height:38px; border-radius:50%; display:grid; place-items:center; background:var(--musculo); font-weight:700; }
    .nombre { flex:1; font-size:17px; font-weight:600; line-height:1.3; }
    .nombre small { display:block; font-size:13px; font-weight:400; color:var(--suave); margin-top:2px; }
    .flecha { flex:none; color:var(--suave); transition:transform .3s; }
    .abierto .flecha { transform:rotate(180deg); }
    .despliegue { display:grid; grid-template-rows:0fr; transition:grid-template-rows .3s; }
    .abierto .despliegue { grid-template-rows:1fr; }
    .despliegue > div { overflow:hidden; min-height:0; }
    .despliegue ul { list-style:none; margin:0; padding:2px 14px 14px; display:flex; flex-direction:column; gap:6px; }
    #portada .musculo { display:flex; justify-content:space-between; align-items:center; gap:10px; width:100%;
                        text-align:left; padding:9px 14px; background:var(--fondo); font-weight:600; }
    #portada .musculo:hover { background:var(--musculo); border-color:var(--musculo); }
    .estado { flex:none; font-size:12px; font-weight:400; }
    #portada .musculo:disabled { opacity:.55; cursor:default; }
    #portada .musculo:disabled:hover { background:var(--fondo); border-color:var(--linea); }
    .regiones { display:grid; grid-template-columns:repeat(auto-fit, minmax(320px, 1fr)); gap:18px; }
    #portada .region { display:flex; flex-direction:column; align-items:flex-start; gap:8px; min-height:150px; padding:26px 26px;
                       text-align:left; background:var(--panel); border:1px solid var(--linea); border-radius:14px; }
    #portada .region:hover { border-color:var(--musculo); background:#232835; }
    .region b { font-size:22px; line-height:1.25; }
    .region span { color:var(--suave); font-size:14px; }
    .region .ir { margin-top:auto; font-weight:600; }
    .region img { align-self:center; height:300px; width:auto; margin:14px 0 8px; pointer-events:none; }
    #volverInicio { margin-bottom:14px; }
    @media (max-width:900px) { .columnas { grid-template-columns:1fr; } }
    @media (max-width:600px) { #portada { padding:22px 14px; } #portada h1 { font-size:26px; } .regiones { grid-template-columns:1fr; } .region img { height:220px; } }
    @media (prefers-reduced-motion:reduce) { .despliegue, .flecha { transition:none; } }
  `;
  document.head.appendChild(estilo);

  const PIE = '<footer>Origen, inserción y función: apuntes de los Temas 13 y 16. Modelos 3D: Z-Anatomy (CC BY-SA 4.0), derivado de BodyParts3D © The Database Center for Life Science.</footer>';

  function cajaGrupo(r, nombre, i) {
    const lista = r.musculos.filter(m => m.g === i);
    return `<div class="grupoCaja">
      <button class="cabecera" aria-expanded="false" aria-controls="lista${i}">
        <span class="numero">${i + 1}</span>
        <span class="nombre">${nombre}<small>${lista.length} músculos</small></span>
        <span class="flecha" aria-hidden="true">▼</span>
      </button>
      <div class="despliegue" id="lista${i}" inert><div><ul>${lista.map(m => listo(m)
        ? `<li><button class="musculo" data-ir="${m.id}"><span>${m.n}</span><span class="estado">Ver →</span></button></li>`
        : `<li><button class="musculo" disabled><span>${m.n}</span><span class="estado">En preparación</span></button></li>`).join('')}</ul></div></div>
    </div>`;
  }

  const portada = document.createElement('div');
  portada.id = 'portada';
  portada.hidden = true;
  document.body.appendChild(portada);
  const caja = document.createElement('div');
  caja.className = 'caja';
  portada.appendChild(caja);

  // Pantalla de inicio: las dos regiones.
  function pintarInicio() {
    caja.innerHTML = `<h1>Anatomía</h1>
      <p class="sub">Elige una región.</p>
      <div class="regiones">${REGIONES.map(r => `<button class="region" data-region="${r.id}">
        <b>${r.n}</b><span>${r.grupos.length} grupos musculares · ${r.musculos.length} músculos</span>
        <img src="img/${r.id}.png?v=1" alt=""><span class="ir">Entrar →</span>
      </button>`).join('')}</div>
      ${PIE}`;
    caja.querySelectorAll('[data-region]').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.region; }));
  }

  // Pantalla de una región: sus grupos, que se despliegan.
  let grupos = [];
  function pintarRegion(r) {
    const cajas = r.grupos.map((n, i) => cajaGrupo(r, n, i));
    const mitad = Math.ceil(cajas.length / 2);
    caja.innerHTML = `<button id="volverInicio">← Inicio</button>
      <h1>${r.n}</h1>
      <p class="sub">Elige un grupo muscular y después un músculo. ${r.musculos.length} músculos.</p>
      <div class="columnas">
        <div class="columna">${cajas.slice(0, mitad).join('')}</div>
        <div class="columna">${cajas.slice(mitad).join('')}</div>
      </div>
      ${PIE}`;
    $('volverInicio').addEventListener('click', () => { location.hash = ''; });
    grupos = [...caja.querySelectorAll('.grupoCaja')];
    // Solo hay un grupo desplegado a la vez.
    grupos.forEach(g => g.querySelector('.cabecera').addEventListener('click', () => {
      const abrir = !g.classList.contains('abierto');
      grupos.forEach(otro => abrirGrupo(otro, otro === g && abrir));
    }));
    caja.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.ir; }));
  }
  function abrirGrupo(grupo, abrir) {
    grupo.classList.toggle('abierto', abrir);
    grupo.querySelector('.cabecera').setAttribute('aria-expanded', abrir);
    grupo.querySelector('.despliegue').inert = !abrir;
  }

  // Ficha del músculo
  const texto = v => Array.isArray(v) ? '<ul>' + v.map(t => `<li>${t}</li>`).join('') + '</ul>' : `<p>${v}</p>`;
  let elegido = null;
  function ficha(m) {
    elegido = m;
    $('miga').textContent = `Grupo ${m.g + 1} · ${m.region.grupos[m.g]} · lado derecho`;
    $('nombre').textContent = m.n;
    $('verEjercicio').hidden = !Ejercicios.tiene(m.id);
    if (Ejercicios.tiene(m.id)) $('verEjercicio').textContent = '▶ Ver ejercicio: ' + Ejercicios.titulo(m.id);
    $('txtOrigen').innerHTML = texto(m.o);
    $('txtInsercion').innerHTML = texto(m.i);
    $('txtFuncion').innerHTML = texto(m.f);
    document.querySelector('aside').scrollTop = 0;
    document.title = 'Anatomía · ' + m.n;
  }
  $('verEjercicio').addEventListener('click', () => Ejercicios.abrir(elegido));
  $('volverPortada').addEventListener('click', () => { location.hash = elegido ? elegido.region.id : ''; });

  // "#" vacío: inicio. "#inferior" / "#superior": esa región. "#gmed" (por ejemplo): ese músculo. Así funciona "atrás".
  let pintada = null;
  function mostrar() {
    const clave = location.hash.slice(1).split('&')[0];
    const m = porId[clave];
    Ejercicios.cerrar();
    portada.hidden = !!m;
    document.querySelector('main').inert = !m;
    if (m) { ficha(m); Visor.mostrar(m); return m; }
    const r = porRegion[clave] || null;
    if (r !== pintada || !caja.firstChild) {
      if (r) pintarRegion(r); else pintarInicio();
      pintada = r;
    }
    portada.scrollTop = 0;
    document.title = r ? 'Anatomía · ' + r.n : 'Anatomía';
    if (r && elegido && elegido.region === r) abrirGrupo(grupos[elegido.g], true);
    return null;
  }
  addEventListener('hashchange', mostrar);
  const m = mostrar();

  // Solo para comprobaciones: #inferior&portada=1 despliega un grupo; #gmed&t=10&vista=lateral&ej=3 fija instantes.
  const ajustes = new URLSearchParams(location.hash.slice(1));
  if (!m && grupos[ajustes.get('portada') - 1]) abrirGrupo(grupos[ajustes.get('portada') - 1], true);
  if (m && ajustes.has('t')) Visor.fijar(Number(ajustes.get('t')), ajustes.get('vista'));
  if (m && ajustes.has('ej')) Ejercicios.fijar(m, Number(ajustes.get('ej')));
})();

