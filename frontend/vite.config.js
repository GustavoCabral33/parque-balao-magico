import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Em desenvolvimento, chamadas a /api são encaminhadas para o backend (sem problemas de CORS).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    proxy: { '/api': 'http://localhost:3001' },
  },
});
