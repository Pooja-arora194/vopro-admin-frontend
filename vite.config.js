// import { defineConfig } from 'vite';
// import react from '@vitejs/plugin-react';

// export default defineConfig({
//   base: '/admin/',
//   plugins: [react()],
//   server: {
//     port: 5181,
//     proxy: {
//       '/api': {
//         target: 'http://localhost:5050',
//         changeOrigin: true,
//         secure: false
//       },
//       '/uploads': {
//         target: 'http://localhost:5050',
//         changeOrigin: true,
//         secure: false
//       }
//     }
//   }
// });

import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  base: '/admin/',
  plugins: [react()],
  server: {
    port: 5181,
    proxy: {
      '/api': {
        target: 'http://localhost:5050',
        changeOrigin: true,
        secure: false
      },
      '/uploads': {
        target: 'http://localhost:5050',
        changeOrigin: true,
        secure: false
      }
    }
  },
  build: {
    minify: false,
    sourcemap: false
  }
});