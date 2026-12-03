import { readdir, readFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
const urls = new Set();
async function collect(directory) {
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    if (entry.name === 'qa-report') continue;
    const path = join(directory, entry.name);
    if (entry.isDirectory()) await collect(path);
    else if (entry.name.endsWith('.html')) {
      const html = await readFile(path, 'utf8');
      for (const match of html.matchAll(/<a\b[^>]*\bhref="(https:\/\/[^"#]+)[^"]*"/g)) {
        const url = match[1].replaceAll('&amp;', '&');
        if (new URL(url).hostname !== 'samiaco99.github.io') urls.add(url);
      }
    }
  }
}
await collect('dist');
const results = [];
const pending = [...urls];
async function worker() {
  for (let url = pending.pop(); url; url = pending.pop()) {
    try {
      const response = await fetch(url, { signal: globalThis.AbortSignal.timeout(20000), headers: { 'User-Agent': 'SamueleIaconoPortfolioLinkCheck/1.0' } });
      await response.body?.cancel();
      const status = response.ok ? 'reachable' : [404, 410].includes(response.status) ? 'broken' : 'unverified';
      results.push({ url, status, httpStatus: response.status });
    } catch { results.push({ url, status: 'unverified', httpStatus: null }); }
  }
}
await Promise.all([worker(), worker(), worker()]);
await mkdir('artifacts', { recursive: true });
const summary = { checkedAt: new Date().toISOString(), reachable: results.filter(r => r.status === 'reachable').length, broken: results.filter(r => r.status === 'broken').length, unverified: results.filter(r => r.status === 'unverified').length, results };
await writeFile('artifacts/external-links.json', JSON.stringify(summary, null, 2));
console.log(`${results.length} external destinations: ${summary.reachable} reachable, ${summary.broken} broken, ${summary.unverified} unverified (blocked, restricted or unavailable).`);
for (const result of results.filter(r => r.status !== 'reachable')) console.log(`${result.status}: ${result.url} (${result.httpStatus ?? 'network error'})`);
if (summary.broken) process.exitCode = 1;
