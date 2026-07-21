import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import path from 'node:path';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, path.resolve(__dirname, '../..'), 'VITE_');

  return {
    plugins: [react()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, './src'),
        '@learnverse/types': path.resolve(__dirname, '../../packages/types/src'),
        '@learnverse/utils': path.resolve(__dirname, '../../packages/utils/src'),
        '@learnverse/ui': path.resolve(__dirname, '../../packages/ui/src'),
        '@learnverse/visualization': path.resolve(__dirname, '../../packages/visualization/src'),
        '@learnverse/content-engine': path.resolve(__dirname, '../../packages/content-engine/src'),
        '@learnverse/playground': path.resolve(__dirname, '../../packages/playground/src'),
      },
    },
    server: {
      port: 5173,
      host: true,
      proxy: {
        '/api': {
          // Always proxy to the API process; do not use empty VITE_API_URL as target.
          target: env.VITE_PROXY_TARGET || 'http://localhost:3001',
          changeOrigin: true,
        },
      },
    },
    build: {
      sourcemap: true,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (id.includes('node_modules/react/') || id.includes('node_modules/react-dom/')) {
              return 'vendor-react';
            }
            if (id.includes('node_modules/react-router')) {
              return 'vendor-router';
            }
            if (id.includes('@tanstack/react-query')) {
              return 'vendor-query';
            }
            if (id.includes('framer-motion')) {
              return 'vendor-motion';
            }
            if (id.includes('monaco-editor') || id.includes('@monaco-editor')) {
              return 'vendor-monaco';
            }
            if (id.includes('recharts')) {
              return 'vendor-charts';
            }
            // Keep optional visualization engines isolated. Grouping these
            // together made a single diagram download Mermaid + XYFlow + D3.
            if (id.includes('node_modules/mermaid')) {
              return 'vendor-mermaid';
            }
            if (id.includes('@xyflow/react')) {
              return 'vendor-flow';
            }
            if (id.includes('node_modules/d3')) {
              return 'vendor-d3';
            }
          },
        },
      },
    },
  };
});
