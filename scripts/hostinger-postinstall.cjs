// Hostinger may offer only "None" as a build command for an Other framework.
// Opt in on the website only when a normal build command cannot be selected.
// Local development and deployments with explicit build commands skip it.
const { spawnSync } = require('node:child_process');
const path = require('node:path');

const target = process.env.DEVCREATION_DEPLOY_TARGET;
const targets = { backend: 'build:backend', admin: 'build:admin', frontend: 'build:frontend' };
if (!target) {
  console.log('[deploy] Postinstall skipped (no automatic deployment target).');
  process.exit(0);
}
if (!Object.hasOwn(targets, target)) throw new Error(`Unknown DEVCREATION_DEPLOY_TARGET: ${target}`);

console.log(`[deploy] ${target} deployment target: preparing dependencies and compiling application.`);
if (process.argv.includes('--check')) process.exit(0);
const npmCli = process.env.npm_execpath;
if (!npmCli) throw new Error('Run this hook through npm install.');

const result = spawnSync(process.execPath, [npmCli, 'run', targets[target]], {
  cwd: path.resolve(__dirname, '..'),
  env: process.env,
  stdio: 'inherit',
});
if (result.error) throw result.error;
process.exit(result.status ?? 1);
