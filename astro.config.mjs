import { defineConfig } from 'astro/config';

export default defineConfig({
  site: 'https://monsalves.github.io',
  base: process.env.DATA_LENS_BASE || '/data-lens',
  trailingSlash: 'always',
  redirects: { '/entregables/': '/data-lens/' }
});
