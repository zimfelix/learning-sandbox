import { defineConfig, type Plugin } from 'vite';
import { resolve } from 'node:path';
import { writeFileSync } from 'node:fs';

/** Nur im Dev-Server: nimmt gerenderte Sprites von render.html an und legt sie als PNG ab. */
function spriteSaver(): Plugin {
  return {
    name: 'sprite-saver',
    configureServer(server) {
      server.middlewares.use('/__sprite', (req, res) => {
        let raw = '';
        req.on('data', (chunk) => { raw += chunk; });
        req.on('end', () => {
          const { name, data } = JSON.parse(raw) as { name: string; data: string };
          if (!/^[a-z]+-\d$/.test(name) || !data.startsWith('data:image/png;base64,')) {
            res.statusCode = 400;
            return res.end('ungültig');
          }
          const file = resolve(import.meta.dirname, 'public/assets/animals', `${name}.png`);
          writeFileSync(file, Buffer.from(data.split(',')[1], 'base64'));
          res.end('ok');
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [spriteSaver()],
  build: {
    rollupOptions: {
      input: {
        game: resolve(import.meta.dirname, 'index.html'),
        gallery: resolve(import.meta.dirname, 'assets.html'),
      },
    },
  },
});
