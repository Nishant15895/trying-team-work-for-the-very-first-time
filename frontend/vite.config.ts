// Import the React plugin for JSX and Fast Refresh support.
import react from '@vitejs/plugin-react'
// Import Vite's typed configuration helper.
import { defineConfig } from 'vite'

// Export the Vite development and build configuration.
export default defineConfig({
  // Configure optional Vite development tooling.
  devtools: {
    // Run devtools only for development-server mode.
    apply: 'serve',
  },
  // Enable React transformations in Vite.
  plugins: [react()],
  // Configure the local development server.
  server: {
    // Forward API requests to the Express backend.
    proxy: {
      '/api': 'http://localhost:5000',
    },
  },
})
