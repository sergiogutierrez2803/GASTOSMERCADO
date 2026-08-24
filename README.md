# 🛒 Control de Mercado

Aplicación web progresiva (PWA) para gestionar el presupuesto mensual de mercado de **Paola** y **Sergio**, con $500.000 cada uno.

---

## ✨ Características

- 📊 Tarjetas individuales con presupuesto, total gastado y saldo disponible
- 📈 Barras de progreso visuales con colores por nivel de gasto
- ➕ Formulario para registrar gastos con descripción opcional
- 📋 Historial de gastos con filtros por persona
- 🗑 Eliminar gastos individuales
- 🔄 Botón "Reiniciar mes" para volver a $500.000
- 💾 Persistencia con LocalStorage (sin base de datos)
- 📱 Diseño mobile-first, funciona en Android e iPhone
- 🔌 Funciona sin conexión (modo offline)
- 📲 Instalable como app en el celular

---

## 🚀 Uso local

Simplemente abre `index.html` en tu navegador. No requiere instalación de dependencias ni servidor.

> **Nota:** Para que el Service Worker funcione correctamente, sirve la app desde un servidor local (no desde `file://`).
> Puedes usar la extensión **Live Server** de VS Code o ejecutar:
> ```bash
> npx serve .
> ```

---

## 📲 Instalar como app en el celular

### Android (Chrome)
1. Abre la URL de la app en Chrome.
2. Toca el menú de 3 puntos (⋮) en la esquina superior derecha.
3. Selecciona **"Añadir a pantalla de inicio"**.
4. Confirma el nombre y toca **"Añadir"**.
5. La app aparece en tu pantalla de inicio como una app nativa.

### iPhone / iPad (Safari)
1. Abre la URL en Safari (no en Chrome).
2. Toca el botón de compartir (📤) en la barra inferior.
3. Desplázate y selecciona **"Añadir a pantalla de inicio"**.
4. Escribe el nombre y toca **"Añadir"**.
5. La app queda en tu pantalla de inicio.

---

## 🐙 Subir el proyecto a GitHub

### Paso 1 — Crear repositorio en GitHub
1. Ve a [github.com](https://github.com) e inicia sesión.
2. Haz clic en **"New repository"** (botón verde `+`).
3. Escribe el nombre: `control-de-mercado`
4. Déjalo en **Public** (necesario para GitHub Pages gratis).
5. **NO** marques "Initialize this repository" (ya tienes los archivos).
6. Haz clic en **"Create repository"**.

### Paso 2 — Subir los archivos

Abre una terminal en la carpeta del proyecto y ejecuta:

```bash
# Inicializar git
git init

# Agregar todos los archivos
git add .

# Primer commit
git commit -m "feat: primer commit - Control de Mercado PWA"

# Conectar con tu repositorio (reemplaza TU_USUARIO con tu usuario de GitHub)
git remote add origin https://github.com/TU_USUARIO/control-de-mercado.git

# Subir los archivos
git branch -M main
git push -u origin main
```

---

## 🌐 Publicar con GitHub Pages (gratis)

1. En tu repositorio de GitHub, haz clic en la pestaña **"Settings"**.
2. En el menú izquierdo, busca y haz clic en **"Pages"**.
3. En **"Source"**, selecciona **"Deploy from a branch"**.
4. En **"Branch"**, selecciona `main` y la carpeta `/ (root)`.
5. Haz clic en **"Save"**.
6. Espera 1-2 minutos y recarga la página.
7. Verás el enlace de tu app: `https://TU_USUARIO.github.io/control-de-mercado/`

¡Eso es todo! Ahora puedes compartir el enlace y cualquier persona puede usar la app desde su celular.

---

## 📁 Estructura del proyecto

```
control-de-mercado/
├── index.html          # Estructura HTML de la app
├── styles.css          # Estilos mobile-first
├── app.js              # Lógica de la aplicación
├── manifest.json       # Configuración PWA
├── service-worker.js   # Caché offline
├── icons/
│   ├── icon-192.svg    # Ícono 192x192
│   └── icon-512.svg    # Ícono 512x512
└── README.md           # Este archivo
```

---

## 🛠 Tecnologías

| Tecnología | Uso |
|---|---|
| HTML5 | Estructura semántica |
| CSS3 | Diseño mobile-first, variables CSS |
| JavaScript Vanilla | Lógica de negocio |
| LocalStorage | Persistencia de datos |
| PWA / Service Worker | Instalación y modo offline |
| GitHub Pages | Hosting gratuito |

---

## ✏️ Personalización

Para cambiar el presupuesto mensual, edita la constante en `app.js`:

```javascript
const PRESUPUESTO_INICIAL = 500000; // Cambia este valor
```

Para cambiar los colores de Paola o Sergio, edita en `styles.css`:

```css
--paola-primary: #e91e8c;   /* Color Paola */
--sergio-primary: #00b4d8;  /* Color Sergio */
```

---

## 📝 Licencia

MIT — Libre para uso personal y educativo.
