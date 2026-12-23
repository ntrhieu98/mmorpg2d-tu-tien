import { defineConfig } from 'vite';

const target = 'http://localhost:2567';
export default defineConfig({
  server: {
    proxy: {
      '/matchmake': target, '/api': target, '/health': target,
      // Colyseus opens ws://host/<processId>/<roomId>?sessionId=…; Vite's own HMR socket must not match.
      '^/[\\w-]+/[\\w-]+\\?.*sessionId=': { target, ws: true },
    },
  },
});
