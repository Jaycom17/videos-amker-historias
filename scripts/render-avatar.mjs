import {spawn} from 'node:child_process';
import {copyFile, mkdir} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const run = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
    });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`${command} salió con código ${code}`));
      }
    });
  });

await run('pnpm', ['--filter', '@vf/schema', 'build']);
await run('pnpm', [
  '--filter',
  '@vf/studio',
  'exec',
  'remotion',
  'still',
  'Avatar',
  'out/avatar.png',
  '--gl=angle',
]);

const target = path.join(root, 'brand');
await mkdir(target, {recursive: true});
await copyFile(
  path.join(root, 'apps', 'studio', 'out', 'avatar.png'),
  path.join(target, 'avatar-hf.png'),
);
console.log('[avatar] brand/avatar-hf.png');
