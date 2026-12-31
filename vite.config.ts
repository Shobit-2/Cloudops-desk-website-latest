import path from 'path';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Computed once per `vite` process; the browser and SSR builds run seconds apart.
const BUILD_YEAR = new Date().toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }).slice(0, 4);

export default defineConfig(({ isSsrBuild }) => {
    return {
      server: {
        port: 3000,
        host: '0.0.0.0',
      },
      plugins: [react()],
      define: {
        // The year for the footer, fixed when the site is built (India time) so the prerendered HTML and the
        // browser render the same text. new Date() in the component made them differ around New Year (React #418).
        __BUILD_YEAR__: JSON.stringify(BUILD_YEAR),
      },
      resolve: {
        alias: {
          '@': path.resolve(__dirname, '.'),
        }
      },
      build: {
        rollupOptions: {
          // manualChunks only applies to the browser bundle; the SSR prerender build keeps deps external.
          output: isSsrBuild ? {} : {
            manualChunks: {
              react: ['react', 'react-dom'],
              router: ['react-router-dom'],
              icons: ['lucide-react'],
              helmet: ['react-helmet-async'],
            }
          }
        },
        cssCodeSplit: true,
        minify: 'terser',
        terserOptions: {
          compress: {
            drop_console: true,
            passes: 2,
          }
        },
        target: 'es2020',
        reportCompressedSize: true,
      }
    };
});
