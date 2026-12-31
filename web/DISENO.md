# Sistema visual: Button, Card y Badge

Especificación acordada e implementada el 2026-12-20. Tokens en `src/index.css`; componentes en `src/components/ui/` (Button, Card, Badge) y `src/components/Etiquetas.tsx` (GradoOficial, Opinion, Personal).

Principios: pensado primero para el celular y para usar con una mano, con áreas táctiles de 44 px como mínimo. Tiene que leerse al sol y verse igual de bien en modo claro y oscuro. El significado nunca depende solo del color. Sin decoración de más. Se mantiene la identidad actual (Barlow Condensed, naranja de marca).

## 1. Colores (tokens)

| Token | Claro | Oscuro | Uso |
|---|---|---|---|
| `fondo` | `#f3f0eb` | `#161412` | Fondo de la página |
| `superficie` | `#ffffff` | `#24211d` | Tarjetas, diálogos, barras |
| `texto` | `#1d1b18` | `#d6d0c7` | Texto principal (17:1 · 12:1). En oscuro no es casi blanco a propósito: encandilaba |
| `texto-suave` | `#6f6a62` | `#a29c92` | Texto secundario (4,7:1 · 5,9:1) |
| `relleno-gris` | `#efebe5` | `#2e2a25` | Botón gris, etiqueta informativa |
| `borde` | `#d9d4cc` | `#3a3630` | Botón con borde, campos |
| `separador` | `#ebe6df` | `#2e2a25` | Líneas entre filas de un bloque |
| `acento` | `#ea580d` | `#ea580d` | Solo acciones principales. Mismo valor en los dos modos (blanco encima: 3,6:1, solo para texto grande o en negrita) |
| `elegido` | `#1d1b18` | `#d6d0c7` | Opción elegida (relleno invertido, texto en `superficie`) |
| `enlace` | `#c2410c` | `#fb8a4a` | Links dentro de un texto (5,2:1 · 6,7:1). El `acento` no se usa en letra chica |
| `ok` | `#2b8a3e` | `#40a957` | Tilde de «Hice top» / «Encadenada» (solo ícono) |
| `estrella` | `#b87f00` | `#d39a1c` | Estrella de Proyecto y puntaje (3,5:1 sobre blanco: solo el ícono; el número va en `texto`) |

- Todos los grises son cálidos. No se usan los neutros fríos de shadcn.
- Sin sombras en ninguno de los dos modos. Las superficies se separan por contraste con el fondo; los botones que flotan sobre el contenido (héroe y Proyecto) llevan un anillo de 4 px del color del `fondo`. Los menús desplegables son la excepción.
- Los colores de los grados de Realization salen de `config.colores` de cada gimnasio. Ninguna otra etiqueta usa rojo, verde, azul o amarillo de fondo, para no confundirse con un grado.

## 2. Tipografía

| Rol | Fuente |
|---|---|
| Títulos, botón héroe y todo botón naranja con texto | Barlow Condensed 800 en mayúscula (20 px en los botones) |
| Grado | Barlow Condensed 800, sin mayúscula forzada («6b») |
| Los demás botones de 44 px | Geist 500, 15 px |
| Etiquetas | Geist 500, 11 px, en minúscula normal |
| Texto de tarjetas | Geist 400, 14 px. Secundario de 12 px en `texto-suave` |

## 3. Espacios y radios

| | Valor |
|---|---|
| Margen interno de tarjeta | 12 px |
| Separación entre tarjetas | 8 px |
| Separación entre secciones | 20 px |
| Foto de la lista | 84 × 84 px |
| Radio de tarjeta | 14 px |
| Radio de botón y campos | 10 px |
| Radio de pastilla de datos (grado, etiquetas) | 6 px |
| Filtros | Píldora |
| Botones sobre la foto | Círculo de 44 px |

## 4. Button

### Tamaños

| Tamaño | Alto | Uso |
|---|---|---|
| Héroe | 56 px | Uno por pantalla: «La encadené» / «Hice top», «Guardar vía», «Mandar sugerencia». Barlow Condensed 800 en mayúscula, ~20 px |
| Normal | 44 px | Todo lo demás. Los botones de solo ícono son de 44 × 44 |
| Filtro | 36 px visibles, 44 de área táctil | Filtros de la lista |

### Variantes (un significado cada una)

| Variante | Aspecto | Para qué |
|---|---|---|
| Principal | Fondo `acento`, texto blanco | La acción de la pantalla (héroe, o de 44 en diálogos) |
| Borde | `superficie` + borde `borde` | Alternativas: Proyecto, Sacar foto, Galería |
| Gris | `relleno-gris` | Cerrar o descartar: Cancelar (conserva el fondo) |
| Sin fondo | Transparente | Íconos en filas (compartir, editar), Volver, Marcar como desmontada, Salir de la cuenta |
| Rojo | Fondo rojo suave, texto rojo oscuro | Solo para lo que no se puede deshacer. Hoy no hay ningún caso |

### Estados

- **Elegido:** relleno `elegido` con texto invertido, sin tilde. El naranja nunca marca selección. «Mis proyectos» conserva la estrella y deja de usar el ámbar como relleno.
- **Ordenar:** botón con borde y un punto naranja cuando no está en el orden por defecto.
- **Selector de formato al compartir:** sigue siendo un control segmentado.
- **Grados del formulario:** ninguno viene resaltado; arriba dice «Está marcada como» con la pastilla del grado oficial. El elegido va en `elegido`.
- **Cargando:** mantiene el color pleno, suma una ruedita y cambia el texto («Guardando…», «Enviando…», «Armando imagen…»). Bloquea un segundo toque.
- **Deshabilitado:** casi nunca. El botón queda activo y al tocarlo avisa qué falta.
- **Proyecto:** cambia al instante (optimista) y nunca muestra «Guardando». Si la base falla, vuelve atrás y avisa con un toast.
- **Al apretar:** se hunde 1 px (`translate-y-px`) y se oscurece un poco.
- **Con teclado:** anillo naranja.

### Íconos y ancho

- El ícono va a la izquierda del texto: 18 px en botones de 44 y 20 px en el héroe.
- Los botones de solo ícono llevan siempre `aria-label`.
- El héroe ocupa todo el ancho, salvo cuando comparte fila con Proyecto.
- En el pie de los formularios, Cancelar ocupa su ancho y la acción principal el resto.

## 5. Card

| Tipo | Regla |
|---|---|
| Tarjeta con foto (vía de la lista) | Foto de 84 px a la izquierda. Sobre la foto, solo el grado: la pastilla mediana (en Realization, con el nombre y un punto del color de la dificultad, para no confundirla con el color de presa del título). El estado y el veredicto van en la columna de texto. Toda la tarjeta se toca y al apretarla se hunde. Sin flechita |
| Tarjeta informativa (Sobre la vía, La gente dice, formulario) | Fondo `superficie`, margen de 12, sin borde ni sombra |
| Tarjeta principal | Igual que las demás. Se destaca con el número grande (Barlow Condensed) y la etiqueta del veredicto con ícono y texto. Sin fondo de color ni franja lateral. En el histograma, la barra del consenso va en `texto` |
| Totales (Mi escalada) | Tres iguales, en `superficie`, con el número en Barlow Condensed grande. El máximo grado va en su pastilla. Ninguno relleno de naranja |
| Bloque de lista (encadenes, proyectos) | Una sola tarjeta con separadores entre filas. Filas de 44 px como mínimo. En «Tus tops», debajo del nombre va la pastilla del grado (18 px), y en boulder el sector; en Realization y modo oscuro, en vez de la pastilla van solo el punto de color y el nombre en letra común («● Amarillo · Placa · ayer»); ahí no va el punto del color de las presas, para que no se confunda con la dificultad |
| Vacío («Todavía no marcaste…») | Tarjeta `superficie` con texto en `texto-suave`, sin borde punteado |

## 6. Badge

### Grado

| | V11 | Realization |
|---|---|---|
| Oficial | Pastilla llena `elegido` (negra en claro, crema en oscuro) | Pastilla blanca con un punto del color del grado y su nombre, también en la lista |
| Opinión de una persona | La misma pastilla, solo con borde de 1,5 px en `texto` | Borde, con flecha y sensación: «↑ Duro», «– Normal», «↓ Suave» |

- **Tamaños:** chico de 20 px (filas, proyectos), mediano de 24 (foto de la lista y la galería; con color, chico en la lista y mediano en «Máximo», para que entre «Amarillo») y grande de 36 (foto de la vía).
- **Forma:** Barlow Condensed 800 y radio de 6 px.
- **Letra en Realization:** `#1d1b18` sobre blanco, igual en todos los colores. En modo oscuro, fuera de las fotos («Mi escalada», formulario), va `texto` sobre `relleno-gris`, porque el blanco encandila; el punto lleva un aro fino claro para que se vea «Negro». El color va solo en el punto (10, 12 y 16 px según el tamaño). Fuera de las fotos lleva un borde interno fino para no perderse sobre `superficie`.
- **Sobre una foto:** anillo blanco de 2 px.

### Etiquetas

| Variante | Aspecto | Casos |
|---|---|---|
| Informativa | Fondo `relleno-gris`, texto `texto`, ícono a la izquierda | Nueva (destellos), veredicto (↑ más dura · ↓ más blanda · ✓ bien graduada), Sin opiniones (en `texto-suave`), estilo («De primero»), cantidad («28»), Desmontada (ícono de archivo) |
| Personal | Sin fondo, texto en negrita 12 px con un ícono de 15 px de color | ✓ Hice top / Encadenada (`ok`), ★ Proyecto (`estrella`) |

- **Medida:** 20 px de alto, 6 px de margen a los costados, radio de 6, letra de 11 px en minúscula normal.
- **Veredicto en la lista:** versión corta, solo el ícono y la frase («↑ Parece más dura», «✓ Bien graduada»). El grado de consenso y la cantidad de opiniones se ven en la pantalla de la vía.
- **En gimnasios por sensación** (Realization) se avisa solo lo que no es normal: «↑ Duro para ser azul», «↓ Suave para ser azul». Si a la gente le parece normal, no hay etiqueta en la lista ni recuadro «La gente dice». Sin opiniones, se dice como siempre.
- **Sector:** texto común, sin etiqueta.
- **Color de las presas en boulder:** «Tomas negras», para que no se confunda con la dificultad, que también es un color. Las que se conocen por la marca van con su nombre: Blocar, Arrampicata, Tenaci.

### Galería (vista alternativa de la lista)

- Cuadrícula de fotos **cuadradas** (las fotos son casi todas verticales 3:4; el recorte cuadrado pierde poco arriba y abajo): 2 columnas en el celular, 3 desde 640 px (cada foto queda de unos 190–200 px).
- Sin fondo de tarjeta: foto con `rounded-xl` y el nombre debajo, en una línea con `truncate` (con el punto del color de presa).
- Sobre la foto, lo mismo que en la fila: la pastilla del grado abajo a la derecha.
- Lo tuyo («Encadenada» / «Hice top», «Proyecto») va como un círculo chico `bg-card/90` arriba a la izquierda, con el ícono de color y el texto solo para lectores de pantalla.
- En boulder el sector va en un segundo renglón, chico y en `texto-suave`: al lado de «Tomas amarillas» quedaría cortado.
- Se oculta lo secundario: armador (y en vías, el sector) como subtítulo, «Nueva», el veredicto y las estrellas.
- Se elige con un botón de ícono al lado de Ordenar (muestra la vista a la que se pasa) y se recuerda en el celular (`vista`). No cambia filtros ni orden.

## 7. Comportamiento común

Para que se sienta una sola app, estas reglas valen en todas las pantallas:

- **Volver** (`useVolver`) va a la pantalla anterior; si se entró por un link directo, a la lista (o a «Mi escalada», desde Sugerencias).
- **Posición** (`useRecordarPosicion`): la lista y «Mi escalada» quedan donde estaban al ir y volver. Las demás pantallas abren desde arriba. Tocar la sección en la que ya se está sube al principio.
- **Nada para mostrar** (`Aviso`): sin resultados, sin conexión, no encontrado y sin permiso usan el mismo aviso: la presa atenuada, un título en Barlow Condensed y un botón con la salida.
- **Filtros activos:** el título cuenta lo que se ve, y una línea nombra todos los filtros puestos, con «Limpiar».
- **Deshacer:** lo que se hace en un toque y se puede revertir (desmontar) no pide confirmación; el aviso ofrece «Deshacer».
- **Desmontar un sector entero** (solo admins, donde el gimnasio lo tiene habilitado): aparece arriba de la lista al elegir un sector, sin fondo, con el ícono de archivo. Como afecta a muchos, pregunta antes diciendo el sector y la cantidad, y además ofrece «Deshacer». No es rojo porque se puede revertir.
- **Opinar** (cargar o editar la opinión) ocupa toda la pantalla: arriba, qué vía es (foto chica, nombre y grado), y el formulario. No se ve nada de lo que opinó el resto. «Volver», «Cancelar» y el «atrás» del celular llevan a la vía, donde estaba.
- **Editar** lo cargado usa el mismo formulario que cargar, ya completo. El botón (sin fondo, con lápiz) va al pie de la vía, al lado de desmontar, y solo lo ven los administradores del gimnasio.
- **Nombre repetido** (sin cuenta): un aviso gris debajo del nombre, sin rojo ni íconos. Si no se sabe de quién es la opinión, pregunta «¿La hiciste vos?»; si es de otra persona, sugiere cómo distinguirse. Aparece al dejar de escribir, no con cada letra.
- **Borrar mi opinión** va al pie de «Editar tu opinión» (sin fondo, con tacho). Como no se puede deshacer, pregunta antes en un diálogo: «Cancelar» gris y «Sí, borrar» con borde y texto rojo.
- **Errores:** en español, diciendo qué hacer. Lo escrito en un formulario no se pierde si falla el envío.

## 8. Usos correctos e incorrectos

| ✓ Correcto | ✗ Incorrecto |
|---|---|
| Un solo héroe naranja por pantalla | Dos botones naranjas compitiendo |
| Proyecto con borde al lado del héroe | Proyecto en gris, igual que Cancelar |
| Filtro elegido en negro | Filtro elegido en naranja o amarillo |
| «6b» oficial lleno y «6b+» opinado con borde | Opinión y grado oficial con la misma pastilla |
| Veredicto con flecha y texto | Veredicto distinguido solo por color de fondo |
| «Hice top» con tilde verde junto a un bloque rojo | Etiqueta roja de «más dura» junto a un bloque rojo de Realization |
| Total destacado por el tamaño del número | Total relleno de naranja (parece botón) |
| Estado al costado de la foto | Etiqueta de estado tapando la presa de salida |
| Veredicto corto en la lista | Veredicto con grado, votos y estrellas apretados en la tarjeta |
| Ruedita y «Guardando…» con color pleno | Botón atenuado sin explicación |

## Pendientes observados en el boceto

- «Nueva» aparece en todas las tarjetas cuando todo el gimnasio es nuevo (hoy, Realization). A evaluar: mostrarla solo los primeros días o solo en las vías que no escalaste.
- En modo oscuro la pastilla crema del grado es lo más brillante de la pantalla. Se aceptó así.
