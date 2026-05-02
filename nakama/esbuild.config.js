const esbuild = require('esbuild');
const isWatch = process.argv.includes('--watch');

const buildOptions = {
  entryPoints: ['src/index.ts'],
  bundle: true,
  platform: 'node',
  target: 'es2016',
  outfile: 'dist/index.js',
  external: ['nakama-runtime'],  // provided by Nakama JS runtime at execution time
  sourcemap: true,
  logLevel: 'info',
};

if (isWatch) {
  esbuild.context(buildOptions).then(ctx => ctx.watch());
} else {
  esbuild.build(buildOptions).catch(() => process.exit(1));
}
