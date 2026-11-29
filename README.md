# Anatomía del miembro inferior

App web para estudiar los 40 músculos del miembro inferior: dónde se originan y se insertan (en 3D), qué función tienen y un ejercicio animado que los trabaja.

**Abrir la app:** `index.html` (en GitHub Pages, la dirección del sitio). También funciona sin internet: descarga la carpeta y haz doble clic en `index.html`.

## Cómo se usa

**Portada**
- Pincha un grupo muscular para ver sus músculos (solo se abre un grupo a la vez).
- Pincha un músculo para abrir su ficha.

**Ficha del músculo (vista 3D)**
- La animación empieza sola: huesos → **origen (azul)** → **inserción (amarillo)** → el músculo crece con sus fibras. **Ver animación** la repite.
- Arrastra con el botón izquierdo para girar, usa la rueda para acercar y arrastra con el botón derecho para desplazar.
- Botones de vista: Posterior, Lateral, Anterior, Medial, Superior e Inferior.
- En el panel de la derecha están el origen, la inserción y la función.
- Casillas de **Ver**: ocultar el músculo, tendones y fascias, ver las zonas a través del hueso, huesos translúcidos y opacidad.
- Color liso: zona que trae el modelo 3D. Rayado: zona marcada a mano, con límites aproximados.

**Ejercicio**
- **▶ Ver ejercicio** abre una animación con el músculo resaltado, una barra de trabajo, cómo se hace y por qué trabaja ese músculo.
- Tiene **Pausa** y **Cámara lenta**. Se cierra con **Volver a la anatomía** o con Escape.

**Volver a la portada:** **← Grupos musculares** o el botón "atrás" del navegador.

## Contenido

| Archivo | Qué es |
|---|---|
| `index.html` | Página de la app |
| `portada.js` | Portada con los grupos y paso entre pantallas |
| `visor.js` | Vista 3D (origen, inserción, fibras, etiquetas) |
| `ejercicios.js`, `ejercicio-gluteo-mayor.js` | Animaciones de los ejercicios |
| `datos/musculos.js` | Origen, inserción y función de cada músculo |
| `datos/mallas.js` | Modelos 3D de huesos, músculos y zonas |
| `lib/three.min.js` | Librería Three.js para el 3D |

## Notas

- Origen, inserción y función siguen los apuntes del Tema 13 (Musculatura del miembro inferior).
- Los ejercicios y sus figuras son esquemáticos; el color y la barra de trabajo son orientativos, no una medición.
- Algunas zonas (rayadas) se han marcado a mano porque el modelo 3D no las trae.

## Créditos y licencias

- **Modelos 3D:** [Z-Anatomy](https://www.z-anatomy.com/) (CC BY-SA 4.0), derivado de [BodyParts3D](https://lifesciencedb.jp/bp3d/) © The Database Center for Life Science (DBCLS). Para esta app se han convertido, reducido al lado derecho, coloreado y completado con zonas de origen e inserción.
- **Three.js:** © 2010-2023 Three.js Authors, licencia MIT.
- El resto de la app se comparte con la misma licencia que los modelos, **CC BY-SA 4.0**. Ver [LICENCIA.md](LICENCIA.md).
