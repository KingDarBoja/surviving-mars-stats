import { spawnSync } from 'node:child_process';
import {
  cpSync,
  existsSync,
  mkdirSync,
  mkdtempSync,
  readdirSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';

const MAX_ATTEMPTS = 6;

const publishDirInput = process.env.PUBLISH_DIR;
const commitMessage = process.env.COMMIT_MESSAGE;
const destinationDirInput = (process.env.DESTINATION_DIR ?? '').trim();
const keepFiles = (process.env.KEEP_FILES ?? 'false').toLowerCase() === 'true';
const publishBranch = (process.env.PUBLISH_BRANCH ?? 'gh-pages').trim();
const githubToken = process.env.GITHUB_TOKEN ?? '';

if (!publishDirInput) {
  throw new Error('PUBLISH_DIR environment variable is required.');
}
if (!commitMessage) {
  throw new Error('COMMIT_MESSAGE environment variable is required.');
}

const publishDir = path.resolve(publishDirInput);
if (!existsSync(publishDir) || !statSync(publishDir).isDirectory()) {
  throw new Error(`PUBLISH_DIR does not exist or is not a directory: ${publishDir}`);
}

let destinationDir = '';
if (destinationDirInput) {
  if (path.isAbsolute(destinationDirInput)) {
    throw new Error(`DESTINATION_DIR must be relative: ${destinationDirInput}`);
  }
  const normalized = path.posix.normalize(
    destinationDirInput.replaceAll('\\', '/'),
  );
  if (
    normalized === '..' ||
    normalized.startsWith('../') ||
    normalized.includes('/../')
  ) {
    throw new Error(`DESTINATION_DIR must not traverse upward: ${destinationDirInput}`);
  }
  destinationDir = normalized === '.' ? '' : normalized;
}

function getRemoteUrl() {
  if (process.env.REMOTE_URL) {
    return process.env.REMOTE_URL.trim();
  }
  const res = spawnSync('git', ['config', '--get', 'remote.origin.url'], {
    encoding: 'utf8',
  });
  if (res.status !== 0 || !res.stdout.trim()) {
    throw new Error('Unable to determine remote.origin.url.');
  }
  return res.stdout.trim();
}

const remoteUrl = getRemoteUrl();
const authArgs = [];
if (githubToken && remoteUrl.startsWith('https://github.com/')) {
  const encoded = Buffer.from(`x-access-token:${githubToken}`).toString(
    'base64',
  );
  authArgs.push(
    '-c',
    `http.https://github.com/.extraheader=AUTHORIZATION: basic ${encoded}`,
  );
}

function runGit(args, options = {}) {
  const { cwd, allowFailure = false, useAuth = false } = options;
  const fullArgs = useAuth ? [...authArgs, ...args] : args;
  const res = spawnSync('git', fullArgs, {
    cwd,
    encoding: 'utf8',
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  if (!allowFailure && res.status !== 0) {
    const commandLabel = `git ${args[0] ?? ''}`.trim();
    const stderr = (res.stderr ?? '')
      .replaceAll(githubToken || '\0', '[REDACTED]')
      .trim();
    throw new Error(
      `${commandLabel} failed (exit ${res.status})${stderr ? `: ${stderr}` : ''}`,
    );
  }
  return res;
}

function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function syncFiles(workDir) {
  const targetDir = destinationDir
    ? path.join(workDir, destinationDir)
    : workDir;

  if (!keepFiles) {
    if (destinationDir) {
      rmSync(targetDir, { recursive: true, force: true });
      mkdirSync(targetDir, { recursive: true });
    } else {
      for (const entry of readdirSync(workDir)) {
        if (entry === '.git') {
          continue;
        }
        rmSync(path.join(workDir, entry), { recursive: true, force: true });
      }
    }
  } else {
    mkdirSync(targetDir, { recursive: true });
  }

  cpSync(publishDir, targetDir, { recursive: true, force: true });
  writeFileSync(path.join(workDir, '.nojekyll'), '', 'utf8');
}

async function main() {
  const workDir = mkdtempSync(path.join(tmpdir(), 'sms-gh-pages-'));
  try {
    const lsRemote = runGit(
      ['ls-remote', '--exit-code', '--heads', remoteUrl, publishBranch],
      { allowFailure: true, useAuth: true },
    );

    if (lsRemote.status === 0) {
      runGit(
        ['clone', '--depth', '1', '--branch', publishBranch, remoteUrl, workDir],
        { useAuth: true },
      );
    } else {
      runGit(['init'], { cwd: workDir });
      runGit(['checkout', '--orphan', publishBranch], { cwd: workDir });
      runGit(['remote', 'add', 'origin', remoteUrl], { cwd: workDir });
    }

    runGit(['config', 'user.name', '🤖 Deploy Bot'], { cwd: workDir });
    runGit(
      ['config', 'user.email', 'github-actions[bot]@users.noreply.github.com'],
      { cwd: workDir },
    );

    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      syncFiles(workDir);
      runGit(['add', '--all'], { cwd: workDir });

      const diffCheck = runGit(['diff', '--cached', '--quiet'], {
        cwd: workDir,
        allowFailure: true,
      });
      if (diffCheck.status === 0) {
        console.log('No changes to publish.');
        return;
      }

      runGit(['commit', '-m', commitMessage], { cwd: workDir });

      const pushRes = runGit(['push', 'origin', `HEAD:${publishBranch}`], {
        cwd: workDir,
        allowFailure: true,
        useAuth: true,
      });

      if (pushRes.status === 0) {
        console.log(
          `Published ${publishDirInput} to ${publishBranch}${destinationDir ? `/${destinationDir}` : ''} on attempt ${attempt}.`,
        );
        return;
      }

      if (attempt === MAX_ATTEMPTS) {
        const stderr = (pushRes.stderr ?? '')
          .replaceAll(githubToken || '\0', '[REDACTED]')
          .trim();
        throw new Error(
          `Failed to push to ${publishBranch} after ${MAX_ATTEMPTS} attempts${stderr ? `: ${stderr}` : ''}`,
        );
      }

      const delayMs = attempt * 2000 + Math.floor(Math.random() * 2000);
      console.warn(
        `Push conflict on attempt ${attempt}/${MAX_ATTEMPTS}; retrying in ${delayMs}ms...`,
      );
      await sleep(delayMs);

      runGit(['fetch', '--depth', '1', 'origin', publishBranch], {
        cwd: workDir,
        useAuth: true,
      });
      runGit(['reset', '--hard', 'FETCH_HEAD'], { cwd: workDir });
      runGit(['clean', '-fd'], { cwd: workDir });
    }
  } finally {
    rmSync(workDir, { recursive: true, force: true });
  }
}

await main();
