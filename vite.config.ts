import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Single base switch: change to '/' when extracting any module into its own custom domain repo.
export default defineConfig({
  base: '/Brgerrrr/',
  plugins: [react(), tailwindcss()],
  build: {
    sourcemap: false, // AYM Security: prevent source map exposure in production
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks: {
          vendor: ['react', 'react-dom', 'zustand'],
          motion: ['gsap', '@gsap/react', 'lenis', 'motion'],
          icons: ['lucide-react'],
        },
      },
    },
  },
});
