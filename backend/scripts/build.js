const esbuild = require('esbuild');
const path = require('path');
const fs = require('fs');

const outdir = path.join(__dirname, '../dist');

if (fs.existsSync(outdir)) {
  fs.rmSync(outdir, { recursive: true });
}

esbuild.buildSync({
  entryPoints: [path.join(__dirname, '../src/index.js')],
  bundle: true,
  platform: 'node',
  target: 'node20',
  outfile: path.join(outdir, 'index.js'),
  external: ['sql.js'],
  minify: true,
  sourcemap: false,
  define: {
    'process.env.NODE_ENV': '"production"'
  }
});

console.log('Build completed successfully!');
