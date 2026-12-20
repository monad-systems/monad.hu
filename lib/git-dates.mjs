import { execFileSync } from 'node:child_process';

// The date (YYYY-MM-DD) of the last commit that touched a file, or null when
// git cannot tell. A shallow clone would give every file the date of its one
// commit, so it counts as "cannot tell": the deploy workflow checks out the
// full history for this.
const runGit = (args) => {
  try {
    return execFileSync('git', args, {
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
  } catch {
    return '';
  }
};

let historyAvailable;
const hasFullHistory = () => {
  if (historyAvailable === undefined) {
    historyAvailable = runGit(['rev-parse', '--is-shallow-repository']) === 'false';
    if (!historyAvailable) {
      console.warn(
        'git history unavailable or shallow: post modification dates fall back to the publish date.',
      );
    }
  }
  return historyAvailable;
};

export const getLastCommitDate = (filePath) => {
  if (!hasFullHistory()) return null;
  const date = runGit(['log', '-1', '--format=%cs', '--', filePath]);
  return /^\d{4}-\d{2}-\d{2}$/.test(date) ? date : null;
};

// A post is never modified before it is published: a file committed ahead of
// its front-matter date keeps the publish date.
export const getModifiedDate = (publishDate, filePath) => {
  const committed = getLastCommitDate(filePath);
  if (!committed) return publishDate || null;
  if (!publishDate) return committed;
  return committed > publishDate ? committed : publishDate;
};
