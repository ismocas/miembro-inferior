// Portada (grupos que se despliegan) y paso de una pantalla a otra.
(function () {
  const $ = id => document.getElementById(id);
  const porId = Object.fromEntries(MUSCULOS.map(m => [m.id, m]));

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
    @media (max-width:900px) { .columnas { grid-template-columns:1fr; } }
    @media (prefers-reduced-motion:reduce) { .despliegue, .flecha { transition:none; } }
  `;
  document.head.appendChild(estilo);

  function cajaGrupo(nombre, i) {
    const lista = MUSCULOS.filter(m => m.g === i);
    return `<div class="grupoCaja">
      <button class="cabecera" aria-expanded="false" aria-controls="lista${i}">
        <span class="numero">${i + 1}</span>
        <span class="nombre">${nombre}<small>${lista.length} músculos</small></span>
        <span class="flecha" aria-hidden="true">▼</span>
      </button>
      <div class="despliegue" id="lista${i}" inert><div><ul>${lista.map(m =>
        `<li><button class="musculo" data-ir="${m.id}"><span>${m.n}</span><span class="estado">Ver →</span></button></li>`).join('')}</ul></div></div>
    </div>`;
  }

  const portada = document.createElement('div');
  portada.id = 'portada';
  portada.hidden = true;
  const cajas = GRUPOS.map(cajaGrupo);
  portada.innerHTML = `<div class="caja">
    <h1>Anatomía del miembro inferior</h1>
    <p class="sub">Elige un grupo muscular y después un músculo. ${MUSCULOS.length} músculos.</p>
    <div class="columnas">
      <div class="columna">${cajas.slice(0, 4).join('')}</div>
      <div class="columna">${cajas.slice(4).join('')}</div>
    </div>
    <footer>Origen, inserción y función: apuntes del Tema 13. Modelos 3D: Z-Anatomy (CC BY-SA 4.0), derivado de BodyParts3D © The Database Center for Life Science.</footer>
  </div>`;
  document.body.appendChild(portada);

  const grupos = [...portada.querySelectorAll('.grupoCaja')];
  function abrirGrupo(grupo, abrir) {
    grupo.classList.toggle('abierto', abrir);
    grupo.querySelector('.cabecera').setAttribute('aria-expanded', abrir);
    grupo.querySelector('.despliegue').inert = !abrir;
  }
  // Solo hay un grupo desplegado a la vez.
  grupos.forEach(g => g.querySelector('.cabecera').addEventListener('click', () => {
    const abrir = !g.classList.contains('abierto');
    grupos.forEach(otro => abrirGrupo(otro, otro === g && abrir));
  }));
  portada.querySelectorAll('[data-ir]').forEach(b => b.addEventListener('click', () => { location.hash = b.dataset.ir; }));
  $('volverPortada').addEventListener('click', () => { location.hash = ''; });

  // Ficha del músculo
  const texto = v => Array.isArray(v) ? '<ul>' + v.map(t => `<li>${t}</li>`).join('') + '</ul>' : `<p>${v}</p>`;
  let elegido = null;
  function ficha(m) {
    elegido = m;
    $('miga').textContent = `Grupo ${m.g + 1} · ${GRUPOS[m.g]} · lado derecho`;
    $('nombre').textContent = m.n;
    $('verEjercicio').textContent = '▶ Ver ejercicio: ' + Ejercicios.titulo(m.id);
    $('txtOrigen').innerHTML = texto(m.o);
    $('txtInsercion').innerHTML = texto(m.i);
    $('txtFuncion').innerHTML = texto(m.f);
    $('avisos').innerHTML = m.avisos.map(a => `<p>⚠ ${a}</p>`).join('');
    document.querySelector('aside').scrollTop = 0;
    document.title = 'Anatomía · ' + m.n;
  }
  $('verEjercicio').addEventListener('click', () => Ejercicios.abrir(elegido));

  // Sin nada detrás de "#" se ve la portada; con "#gmed" (por ejemplo), ese músculo. Así funciona "atrás".
  function mostrar() {
    const m = porId[location.hash.slice(1).split('&')[0]];
    Ejercicios.cerrar();
    portada.hidden = !!m;
    document.querySelector('main').inert = !m;
    if (m) { ficha(m); Visor.mostrar(m); }
    else {
      document.title = 'Anatomía · Miembro inferior';
      if (elegido) abrirGrupo(grupos[elegido.g], true);
    }
    return m;
  }
  addEventListener('hashchange', mostrar);
  const m = mostrar();

  // Solo para comprobaciones: #portada=1 despliega un grupo; #gmed&t=10&vista=lateral&ej=3 fija instantes.
  const ajustes = new URLSearchParams(location.hash.slice(1));
  if (grupos[ajustes.get('portada') - 1]) abrirGrupo(grupos[ajustes.get('portada') - 1], true);
  if (m && ajustes.has('t')) Visor.fijar(Number(ajustes.get('t')), ajustes.get('vista'));
  if (m && ajustes.has('ej')) Ejercicios.fijar(m, Number(ajustes.get('ej')));
})();
