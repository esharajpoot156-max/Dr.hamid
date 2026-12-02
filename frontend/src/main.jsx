// Import React's StrictMode (helps catch common bugs during development)
import { StrictMode } from 'react'

// Import the function that renders React into the HTML page
import { createRoot } from 'react-dom/client'

// BrowserRouter enables multiple pages (/ and /appointment)
import { BrowserRouter } from 'react-router-dom'

// Import global styles (colors, fonts, buttons, layout helpers)
import './index.css'

// Import the main App component
import App from './App.jsx'

// Find the <div id="root"> in index.html and render the app inside it
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>,
)