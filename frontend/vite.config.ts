import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
// VITE_BASE: set to "/<repo-name>/" for GitHub Pages; leave "/" for Vercel/Netlify.
export default defineConfig({ plugins: [react()], base: process.env.VITE_BASE || '/' })
