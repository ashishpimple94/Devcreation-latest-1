// Build Next.js in production even when a hosting platform injects NODE_ENV=development.
const { spawnSync } = require('node:child_process');
const { realpathSync } = require('node:fs');
const { createRequire } = require('node:module');

const env = { ...process.env, NODE_ENV: 'production' };
const nextRequire = createRequire(require.resolve('next/package.json'));
const domRequire = createRequire(require.resolve('react-dom/package.json'));
for (const name of ['react', 'react-dom']) {
  const local = realpathSync(require.resolve(`${name}/package.json`));
  const fromNext = realpathSync(nextRequire.resolve(`${name}/package.json`));
  const version = require(local).version;
  if (local !== fromNext || version !== '18.3.1') {
    throw new Error(`Inconsistent ${name} installation: ${local} vs ${fromNext} (${version})`);
  }
  if (name === 'react' && local !== realpathSync(domRequire.resolve('react/package.json'))) {
    throw new Error('react-dom resolves a different React installation');
  }
  console.log(`[build] ${name} ${version} (single resolved instance)`);
}
console.log(`[build] NODE_ENV=${env.NODE_ENV}`);
if (process.argv.includes('--check')) process.exit(0);

const result = spawnSync(process.execPath, [require.resolve('next/dist/bin/next'), 'build', ...process.argv.slice(2)], {
  cwd: __dirname,
  env,
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
