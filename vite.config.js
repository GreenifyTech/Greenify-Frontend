import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// https://vite.dev/config/
export default defineConfig(({ command }) => {
  // The API URL is baked in at build time. Without it the build silently points
  // at localhost, which looks like a working site that can never load data.
  if (command === 'build' && !process.env.VITE_API_URL) {
    console.warn(
      '\n[greenify] VITE_API_URL is not set for this build. The bundle will call ' +
      'http://localhost:8000/api. Set it to the deployed API before shipping.\n'
    );
  }

  return {
    plugins: [
      react(),
      tailwindcss(),
    ],
    server: {
      port: 5173,
      strictPort: true,
    },
  };
});
