import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './app/App'

// --- AQUÍ ESTÁ EL TRUCO: Importar los estilos ---
import './styles/tailwind.css'  // Carga Tailwind (la estructura)
import './styles/theme.css'     // Carga tus colores y tema
import './styles/index.css'     // Carga ajustes finales

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
)