import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// base './' (rutas relativas): funciona en GitHub Pages sea cual sea el nombre
// del repositorio (usuario.github.io/<repo>/) y, con HashRouter, no necesita
// configuración de rutas en el servidor.
export default defineConfig({
  base: './',
  plugins: [react()],
})
