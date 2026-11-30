import { execFileSync } from 'node:child_process';
import { readFileSync, writeFileSync } from 'node:fs';

const messagePath = process.argv[2];
if (!messagePath) {
  console.error('커밋 메시지 파일 경로가 필요합니다.');
  process.exit(1);
}

const branch = execFileSync('git', ['branch', '--show-current'], {
  encoding: 'utf8',
}).trim();

// Deployment branches and detached HEAD leave commit messages unchanged.
const excludedBranches = new Set(['main', 'staging-release']);

if (branch && !excludedBranches.has(branch)) {
  const message = readFileSync(messagePath, 'utf8');
  const prefix = branch.toUpperCase();
  // Leave empty messages empty so Git can abort an accidental empty commit.
  const content = execFileSync('git', ['stripspace', '--strip-comments'], {
    input: message,
    encoding: 'utf8',
  });
  if (content.trim() && !message.startsWith(`${prefix} `)) {
    writeFileSync(messagePath, `${prefix} ${message}`);
  }
}
