
<p align="center">
  <img
    src="images/banner-amigo-invisible.png"
    alt="Amigo Invisible Live - El secreto está en tus manos"
    width="100%"
  />
</p>


<div align="center">

### 🎁 Organiza tu Amigo Invisible de forma fácil y secreta

Un único móvil, todos los participantes y un sorteo secreto.  
Cada persona descubre a quién tiene que regalar sin que los demás vean su resultado.

<br>

<a href="https://tamorillo.github.io/Juego_Amigo_Invisible/">
  <img src="https://img.shields.io/badge/🎁_ABRIR_APLICACIÓN-246B45?style=for-the-badge" alt="Abrir aplicación">
</a>

<br><br>

🔒 **Privado** &nbsp; · &nbsp; 📱 **Instalable** &nbsp; · &nbsp; 🌐 **Offline** &nbsp; · &nbsp; 🎲 **Sorteo justo**

<br>

*Gratis · Sin registros · Sin servidores*

</div>



## 📸 Vista previa

<p align="center">
  <img src="images/01-bienvenida.png" height="280" alt="Pantalla de bienvenida" />
  &nbsp;&nbsp;
  <img src="images/02-configuracion.png" height="280" alt="Configuración del sorteo" />
  &nbsp;&nbsp;
  <img src="images/03-revelacion-secreta.png" height="280" alt="Revelación del Amigo Invisible" />
</p>



## 🎮 ¿Cómo funciona?

El sorteo se realiza en cinco sencillos pasos:

### 1. Bienvenida

Al abrir la aplicación encontrarás una pequeña explicación de su funcionamiento. Pulsa **«Entendido, ¡empezar!»** para continuar.

### 2. Configurar el sorteo

Introduce los nombres de todos los participantes (mínimo 3).

- Puedes separar los nombres mediante comas (`David, María, Carlos`) o escribir uno por línea.
- Si existen nombres duplicados, la aplicación te avisará para que los diferencies mediante apellidos o iniciales.
- Opcionalmente, puedes añadir las normas del juego: presupuesto máximo, fecha de entrega, temática del regalo, etc.

Cuando esté todo preparado, pulsa **«🎁 Iniciar Sorteo»**.

### 3. Pasar el móvil por turnos

El teléfono pasa de mano en mano.

Cada participante debe:

1. Buscar su propio nombre en el desplegable.
2. Pulsar **«👁️ Ver mi Amigo Invisible»**.
3. Comprobar que el turno corresponde a su nombre.

Si alguien se equivoca al seleccionar su nombre, puede volver atrás antes de revelar el resultado, sin alterar el sorteo.

### 4. Descubrir el resultado en secreto

El destinatario aparecerá oculto y desenfocado.

Cuando nadie esté mirando la pantalla, el participante puede tocar el recuadro para revelar su Amigo Invisible.

Una vez memorizado el nombre, deberá pulsar **«🧹 Borrar y pasar al siguiente»**.

Por seguridad, este botón permanece deshabilitado hasta que se haya revelado el resultado.

Al continuar, la asignación se elimina de la memoria y el participante desaparece de la lista de turnos pendientes.

### 5. ¡Sorteo completado!

Cuando el último participante haya descubierto su resultado, aparecerá una pantalla de confirmación indicando que el sorteo ha terminado y que los datos se han eliminado.

Desde ahí podréis empezar una nueva partida.

---

## ✨ Características principales

### 🔒 Privacidad por diseño

- Sin cuentas de usuario.
- Sin servidores ni bases de datos.
- Sin cookies ni `localStorage`.
- Los emparejamientos se mantienen únicamente en la memoria de la sesión.
- El destinatario permanece oculto hasta que el participante decide revelarlo.
- Cada asignación se elimina de memoria al finalizar su turno.

*Nota de seguridad: como cualquier aplicación ejecutada en un navegador, la memoria de la sesión podría inspeccionarse mediante herramientas de desarrollo. Está diseñada para un uso presencial y amistoso, no como un sistema de seguridad criptográfica.*

### 🎲 Sorteo justo y seguro

- Algoritmo **Fisher-Yates**.
- Aleatoriedad criptográfica mediante `crypto.getRandomValues()`.
- Verificación de *derangement* para garantizar que nadie se regale a sí mismo.
- Validación de nombres duplicados.
- Mínimo de tres participantes.

### 📱 Aplicación instalable (PWA)

- Instalable en Android y iOS.
- Funciona a pantalla completa.
- Compatible con funcionamiento sin conexión tras la primera carga y almacenamiento en caché de los recursos.
- Interfaz adaptada a dispositivos móviles.

### 🎨 Diseño y accesibilidad

- Diseño *mobile-first*.
- Tema oscuro con estética navideña.
- Sin frameworks ni dependencias externas.
- Soporte para `prefers-reduced-motion`.
- Interfaz sencilla e intuitiva.



## 📲 Instalar en el móvil

Puedes instalar Amigo Invisible Live como si fuera una aplicación nativa.

**Android (Chrome / Edge)**

1. Abre la aplicación desde el navegador.
2. Pulsa el menú de los tres puntos (⋮).
3. Selecciona «Instalar aplicación» o «Añadir a pantalla de inicio».
4. ¡Listo! Ya puedes acceder desde tu pantalla de inicio.

**iPhone / iPad (Safari)**

1. Abre la aplicación desde Safari.
2. Pulsa el botón «Compartir».
3. Selecciona «Añadir a pantalla de inicio».
4. Confirma la instalación.

> **Importante:** La instalación PWA y el funcionamiento offline requieren HTTPS. GitHub Pages proporciona HTTPS automáticamente.




## 🛠️ Tecnologías utilizadas

| Tecnología     | Utilidad                               |
| -------------- | -------------------------------------- |
| HTML5          | Estructura de la aplicación            |
| CSS3           | Diseño, animaciones y adaptación móvil |
| JavaScript     | Lógica del sorteo y gestión de turnos  |
| Web Crypto API | Aleatoriedad criptográfica             |
| PWA            | Instalación y funcionamiento offline   |
| Service Worker | Caché y gestión de recursos            |
| GitHub Pages   | Publicación y alojamiento              |

**Sin frameworks, sin dependencias externas y sin procesos de compilación.**



## 📁 Estructura del proyecto

```text
amigo-invisible-live/
│
├── index.html              # Estructura y pantallas
├── styles.css              # Estilos y animaciones
├── app.js                  # Lógica y algoritmo del sorteo
├── manifest.json           # Configuración PWA
├── sw.js                   # Service Worker
│
├── icon-*.png              # Iconos de la aplicación
├── apple-touch-icon.png    # Icono para dispositivos Apple
│
└── images/
    ├── banner-amigo-invisible.png
    ├── 01-bienvenida.png
    ├── 02-configuracion.png
    └── 03-revelacion-secreta.png
```



## 🎁 ¿Te gusta el proyecto?

Si te resulta útil, puedes darle una ⭐ al repositorio en GitHub y compartirlo con amigos y familiares.

¡Que empiece el sorteo y que nadie descubra antes de tiempo a quién le toca regalar! 🎄

---

<p align="center">
&#x20; Hecho con ❤️ para disfrutar del sorteo del Amigo Invisible.
</p>
