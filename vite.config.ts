import { defineConfig, type Plugin } from 'vite';
import fs from 'fs';
import path from 'path';

function serveAndCopyData(): Plugin {
  return {
    name: 'serve-and-copy-data',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const rawUrl = req.url?.split('?')[0];
        if (rawUrl === '/taxonomy.json') {
          res.setHeader('Content-Type', 'application/json');
          return fs.createReadStream(path.resolve('taxonomy.json')).pipe(res);
        }
        if (rawUrl?.startsWith('/data/')) {
          const filePath = path.resolve(rawUrl.slice(1));
          if (fs.existsSync(filePath) && fs.statSync(filePath).isFile()) {
            res.setHeader('Content-Type', 'application/json');
            return fs.createReadStream(filePath).pipe(res);
          }
        }
        next();
      });
    },
    closeBundle() {
      const dist = path.resolve('dist');
      if (fs.existsSync(dist)) {
        fs.copyFileSync(path.resolve('taxonomy.json'), path.join(dist, 'taxonomy.json'));
        fs.cpSync(path.resolve('data'), path.join(dist, 'data'), { recursive: true });
      }
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [serveAndCopyData()],
  build: {
    target: 'es2022',
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three'],
        },
      },
    },
  },
});
