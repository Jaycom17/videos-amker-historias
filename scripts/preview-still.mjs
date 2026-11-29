import {spawn} from 'node:child_process';
import {copyFile, mkdir, readFile} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, '..');
const frameArg = process.argv.find((arg) => arg.startsWith('--frame='))
  ?.slice('--frame='.length);
const frame = Number(frameArg) || 30;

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
  'still',
  'StoryVideo',
  `out/${project}-still.png`,
  '--gl=angle',
  `--frame=${frame}`,
]);

const target = path.join(root, 'renders', project);
await mkdir(target, {recursive: true});
await copyFile(
  path.join(root, 'apps', 'studio', 'out', `${project}-still.png`),
  path.join(target, 'poster.png'),
);
console.log(`[still] renders/${project}/poster.png`);
