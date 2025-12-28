import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig(({ mode }) => {
  return {
    plugins: [react()],
    // No need to define process.env.API_KEY here anymore.
    // The key is accessed securely in the serverless function (api/tryon.js).
  }
})