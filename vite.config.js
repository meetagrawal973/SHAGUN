import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { defineConfig } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export default defineConfig({
  base: './',
  publicDir: false,
  plugins: [
    // Copy static folders (/assets, /css, /js) and .nojekyll into dist/ so all relative paths
    // work identically when opened locally, on GitHub Pages (root or subpath), Vercel, or Vite preview.
    {
      name: 'copy-static-site-folders',
      apply: 'build',
      closeBundle(error) {
        if (error) return;
        const distDir = path.resolve(__dirname, 'dist');
        const foldersToCopy = ['assets', 'css', 'js'];
        for (const folder of foldersToCopy) {
          const srcPath = path.resolve(__dirname, folder);
          const destPath = path.resolve(distDir, folder);
          if (fs.existsSync(distDir) && fs.existsSync(srcPath)) {
            fs.cpSync(srcPath, destPath, { recursive: true, force: true });
          }
        }
        const nojekyllSrc = path.resolve(__dirname, '.nojekyll');
        const nojekyllDest = path.resolve(distDir, '.nojekyll');
        if (fs.existsSync(distDir) && fs.existsSync(nojekyllSrc)) {
          fs.copyFileSync(nojekyllSrc, nojekyllDest);
        }
      },
    },
  ],
  build: {
    rollupOptions: {
      input: {
        main: path.resolve(__dirname, 'index.html'),
        products: path.resolve(__dirname, 'pages/products.html'),
        about: path.resolve(__dirname, 'pages/about.html'),
        contact: path.resolve(__dirname, 'pages/contact.html'),
      },
    },
  },
  server: {
    hmr: process.env.DISABLE_HMR !== 'true',
    watch: process.env.DISABLE_HMR === 'true' ? null : {},
  },
});
