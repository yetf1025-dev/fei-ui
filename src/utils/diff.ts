export interface DiffLine {
  type: 'same' | 'add' | 'del';
  oldLine?: number;
  newLine?: number;
  text: string;
}

export interface DiffResult {
  lines: DiffLine[];
  added: number;
  removed: number;
}

export function computeLineDiff(oldText: string, newText: string): DiffResult {
  const a = oldText.replace(/\r\n/g, '\n').split('\n');
  const b = newText.replace(/\r\n/g, '\n').split('\n');
  const m = a.length;
  const n = b.length;

  // Guard huge inputs by falling back to linear comparison if m*n > 250000
  if (m * n > 250000) {
    const lines: DiffLine[] = [];
    const maxLen = Math.max(m, n);
    let added = 0;
    let removed = 0;
    for (let i = 0; i < maxLen; i++) {
      if (i < m && i < n && a[i] === b[i]) {
        lines.push({ type: 'same', oldLine: i + 1, newLine: i + 1, text: a[i] });
      } else {
        if (i < m) {
          lines.push({ type: 'del', oldLine: i + 1, text: a[i] });
          removed++;
        }
        if (i < n) {
          lines.push({ type: 'add', newLine: i + 1, text: b[i] });
          added++;
        }
      }
    }
    return { lines, added, removed };
  }

  const dp: Uint32Array[] = Array.from({ length: m + 1 }, () => new Uint32Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) {
        dp[i][j] = dp[i + 1][j + 1] + 1;
      } else {
        dp[i][j] = dp[i + 1][j] >= dp[i][j + 1] ? dp[i + 1][j] : dp[i][j + 1];
      }
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  let oldLn = 1;
  let newLn = 1;
  let added = 0;
  let removed = 0;

  while (i < m && j < n) {
    if (a[i] === b[j]) {
      lines.push({ type: 'same', oldLine: oldLn++, newLine: newLn++, text: a[i] });
      i++;
      j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      lines.push({ type: 'del', oldLine: oldLn++, text: a[i] });
      removed++;
      i++;
    } else {
      lines.push({ type: 'add', newLine: newLn++, text: b[j] });
      added++;
      j++;
    }
  }

  while (i < m) {
    lines.push({ type: 'del', oldLine: oldLn++, text: a[i++] });
    removed++;
  }
  while (j < n) {
    lines.push({ type: 'add', newLine: newLn++, text: b[j++] });
    added++;
  }

  return { lines, added, removed };
}
