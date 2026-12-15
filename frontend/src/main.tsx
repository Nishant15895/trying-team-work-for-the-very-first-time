// Import React's development checks and warning tools.
import { StrictMode } from 'react'
// Import the API used to mount React into the browser DOM.
import { createRoot } from 'react-dom/client'
// Load the global styles for the whole application.
import './index.css'
// Load the main application component.
import App from './App.tsx'

// Find the root element and render the React application inside it.
createRoot(document.getElementById('root')!).render(
  // Enable additional development checks around the application.
  <StrictMode>
    {/* Render the main task manager component. */}
    <App />
  </StrictMode>,
)
