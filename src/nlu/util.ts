export function normalize(s: string) {
  return s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
}

export function levenshtein(a: string, b: string) {
  const m = a.length, n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      dp[i][j] = Math.min(
        dp[i - 1][j] + 1,
        dp[i][j - 1] + 1,
        dp[i - 1][j - 1] + cost
      );
    }
  }
  return dp[m][n];
}

//
export function bestFuzzyMatch(query: string, candidates: string[]): { name: string; score: number } | null {
  if (!candidates.length) return null;
  const qn = normalize(query);
  let best = { name: candidates[0], score: 1e9 };
  for (const c of candidates) {
    const cn = normalize(c);
    const d = levenshtein(qn, cn);
    if (d < best.score) best = { name: c, score: d };
  }
  return best;
}
