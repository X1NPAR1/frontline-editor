import * as esbuild from 'esbuild'; import fs from 'node:fs'
const watch = process.argv.includes('--watch'), o = { bundle: true, sourcemap: 'linked', logLevel: 'warning', minify: !watch && !process.argv.includes('--dev') }
fs.mkdirSync('dist', { recursive: true }); fs.copyFileSync('src/ui/index.html', 'dist/index.html')
await Promise.all([
  esbuild.build({ ...o, entryPoints: ['src/main/main.ts'], outfile: 'dist/main.cjs', platform: 'node', format: 'cjs', external: ['electron'], target: 'node22' }),
  ...['work', 'sealwork'].map(n => esbuild.build({ ...o, entryPoints: [`src/main/${n}.ts`], outfile: `dist/${n}.cjs`, platform: 'node', format: 'cjs', target: 'node22' })),
  esbuild.build({ ...o, entryPoints: ['src/main/bridge.ts'], outfile: 'dist/bridge.cjs', platform: 'node', format: 'cjs', target: 'node22' }),
  esbuild.build({ ...o, entryPoints: ['src/main/preload.ts'], outfile: 'dist/preload.cjs', platform: 'node', format: 'cjs', external: ['electron'] }),
  esbuild.build({ ...o, entryPoints: ['src/ui/app.tsx'], outfile: 'dist/app.js', platform: 'browser', format: 'iife', target: 'chrome130', jsx: 'automatic', assetNames: 'fonts/[name]', define: { 'process.env.NODE_ENV': '"production"' }, loader: { '.svg': 'text', '.woff2': 'file' } }),
])
fs.copyFileSync('node_modules/@fontsource-variable/sofia-sans/LICENSE', 'dist/fonts/LICENSE.txt')
