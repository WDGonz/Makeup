# Sitio web de Adriana Bordón

Sitio web de presentación profesional para Adriana Bordón, maquilladora. Permite mostrar trabajos por temática, describir servicios y facilitar consultas y propuestas laborales.

## Características

- Diseño adaptable a pantallas móviles y de escritorio.
- Navegación móvil desplegable, cabecera que se compacta al hacer scroll y enlace activo según la sección.
- Animaciones de aparición al hacer scroll, barra de progreso y botón "volver arriba" (respetan `prefers-reduced-motion`).
- Portfolio con filtros por categoría (con animación y aviso cuando una categoría no tiene trabajos).
- Carrusel independiente en cada tarjeta del portfolio, con fundido suave; solo rota cuando la tarjeta está visible.
- Lightbox para ampliar las fotos (teclado: `Esc`, `←`, `→`; en móvil, deslizar con el dedo).
- Accesibilidad: enlace "saltar al contenido", etiquetas en el formulario, foco visible y contrastes AA.
- Formulario de contacto con Netlify Forms.

## Estructura del proyecto

    ├── index.html      Página principal
    ├── gracias.html    Página de confirmación tras enviar el formulario
    ├── styles.css      Estilos y animaciones
    ├── script.js       Menú, filtros, carruseles, lightbox y efectos
    └── Images/         Fotos del portfolio y de portada

## Requisitos

No se necesitan dependencias. Para probar el sitio, se puede abrir `index.html` en un navegador. Las tipografías (Cormorant Garamond y Jost) se cargan desde Google Fonts; sin conexión se usan Georgia y Arial.

## Imágenes del portfolio

Cada tarjeta define sus fotos en el atributo `data-images` de `index.html`, separadas por comas:

    <div class="gallery-item reveal" data-category="social"
         data-images="Images/foto1.jpeg,Images/foto2.jpeg,Images/foto3.jpeg">

La primera imagen debe coincidir con el `src` del `<img>` de la tarjeta. Las categorías disponibles en los filtros están en `data-filter` (`social`, `novias`, `quinceaneras`, `editorial`, `artistico`, `madrinas`, `egresadas`).

## Personalización

- Textos, categorías y enlaces: `index.html`.
- Colores, tipografías y diseño adaptable: variables al comienzo de `styles.css`.
- Menú, filtros, carruseles, lightbox y efectos: `script.js`.
- Redes sociales: actualizar los enlaces de Instagram y WhatsApp en el pie de página de `index.html` (hoy apuntan a las portadas generales de cada servicio).

## Formulario de contacto en Netlify

El formulario usa Netlify Forms (`data-netlify="true"`) y redirige a `gracias.html` después de un envío exitoso. Tras publicar o volver a desplegar el sitio, confirmar que Netlify detectó el formulario `contacto` en **Forms** y configurar una notificación por correo en la configuración del sitio para recibir un aviso de cada envío. El registro de envíos también queda disponible en el panel de Netlify. El formulario no abre el programa de correo del visitante.

## Licencia

No se especifica una licencia.

Technologies That I used👨🏻‍💻
[![My Skills](https://skillicons.dev/icons?i=html,css,js,git,github,vscode)](https://skillicons.dev)
