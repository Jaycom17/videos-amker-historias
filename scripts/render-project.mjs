import {spawn} from 'node:child_process';
import {readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');

const run = (command, args, options = {}) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, {
      cwd: root,
      stdio: 'inherit',
      shell: process.platform === 'win32',
      ...options,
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

const active = JSON.parse(
  await readFile(path.join(root, 'projects', 'active.json'), 'utf8'),
).project;
const project = active || 'herencia';

await run('pnpm', ['--filter', '@vf/schema', 'build']);
await run('node', ['scripts/sync-project.mjs']);
await run('pnpm', [
  '--filter',
  '@vf/studio',
  'exec',
  'remotion',
  'render',
  'StoryVideo',
  `out/${project}.mp4`,
  '--gl=angle',
  '--concurrency=2',
]);

console.log(`[render] out/${project}.mp4`);
