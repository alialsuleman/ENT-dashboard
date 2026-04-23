
import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      "/entelaka": {
        target: "",
        changeOrigin: true,
        secure: false,
      },
    },
  },
});