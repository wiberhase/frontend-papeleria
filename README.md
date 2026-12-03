# Papelería · Frontend (React)

![React 18](https://img.shields.io/badge/React_18-20232A?style=flat&logo=react&logoColor=61DAFB) ![Vite](https://img.shields.io/badge/Vite-646CFF?style=flat&logo=vite&logoColor=white) ![Material UI](https://img.shields.io/badge/Material_UI-007FFF?style=flat&logo=mui&logoColor=white) ![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=flat&logo=tailwindcss&logoColor=white) ![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?style=flat&logo=typescript&logoColor=white)

Interfaz web del sistema de una **papelería**: tienda en línea con catálogo por categorías, búsqueda, recomendaciones y armado de kits. Desarrollada con **React + Vite**, **Material UI**, **Radix UI** y **Tailwind CSS**. Consume la [API en Laravel](https://github.com/wiberhase/backend-papeleria).

## Arquitectura

```mermaid
flowchart LR
  U["Cliente"] --> T["Tienda React<br/>catálogo · búsqueda · kits"]
  AD["Administrador"] --> P["Panel de administración"]
  T -->|"HTTP · JSON"| API["API Laravel + Sanctum<br/>backend-papeleria"]
  P -->|"inicio de sesión"| API
  API --> D[("MySQL")]
```

## Pantallas

- **Tienda (Storefront):** catálogo de productos.
- **Categorías** y **resultados de búsqueda**.
- **Recomendaciones** de productos.
- **Armador de kits (KitBuilder):** arma un paquete de productos y genera una cotización.
- **Página con código QR** para redes sociales.
- **Inicio de sesión** y **panel de administración** de productos.

## Tecnologías

- React 18 + Vite 6
- Material UI, Radix UI y Tailwind CSS 4
- Consumo de API REST (Laravel + Sanctum)

## Cómo ejecutarlo

```bash
npm install
# Crea un archivo .env con la URL de la API:
# VITE_API_LOCAL=http://localhost:8000/api
npm run dev
```

## Autor

**José Francisco Torres Blanquel** · Estudiante de Ingeniería en TI (UPVT) · [Portafolio](https://wiberhase.github.io) · [LinkedIn](https://www.linkedin.com/in/josefranciscotorresblanquel/)
