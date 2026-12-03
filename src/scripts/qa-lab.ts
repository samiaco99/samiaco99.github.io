type Result = { title: string; project: string; status: 'passed' | 'failed' | 'skipped' | 'flaky'; durationMs: number };
type QaReport = {
  schemaVersion: 1; status: 'passed' | 'failed' | 'unstable' | 'incomplete'; source: 'ci' | 'local';
  total: number; passed: number; failed: number; skipped: number; flaky: number; passRate: number;
  durationMs: number; browsers: string[]; projects: string[]; startedAt: string;
  lastSuccessfulAt: string | null; commit: string | null; runUrl: string | null; reportUrl: string;
  tests: Result[];
};

function isReport(data: unknown): data is QaReport {
  if (!data || typeof data !== 'object') return false;
  const d = data as Partial<QaReport>;
  return d.schemaVersion === 1 && ['passed', 'failed', 'unstable', 'incomplete'].includes(d.status ?? '')
    && ['ci', 'local'].includes(d.source ?? '')
    && ['total', 'passed', 'failed', 'skipped', 'flaky', 'durationMs', 'passRate'].every(key => typeof d[key as keyof QaReport] === 'number' && Number.isFinite(d[key as keyof QaReport]) && Number(d[key as keyof QaReport]) >= 0)
    && typeof d.startedAt === 'string' && Number.isFinite(Date.parse(d.startedAt))
    && (d.lastSuccessfulAt === null || (typeof d.lastSuccessfulAt === 'string' && Number.isFinite(Date.parse(d.lastSuccessfulAt))))
    && (d.commit === null || (typeof d.commit === 'string' && /^[a-f0-9]{40}$/.test(d.commit)))
    && typeof d.reportUrl === 'string' && d.reportUrl === '/qa-report/index.html'
    && (d.runUrl === null || (typeof d.runUrl === 'string' && /^https:\/\/github\.com\/samiaco99\/samiaco99\.github\.io\/actions\/runs\/\d+$/.test(d.runUrl)))
    && Array.isArray(d.browsers) && d.browsers.every(b => ['chromium', 'firefox', 'webkit'].includes(b))
    && Array.isArray(d.projects) && d.projects.every(p => typeof p === 'string')
    && Array.isArray(d.tests) && d.tests.length === d.total
    && d.total === (d.passed ?? 0) + (d.failed ?? 0) + (d.skipped ?? 0) + (d.flaky ?? 0)
    && (d.passRate ?? 101) <= 100
    && d.tests.every(t => typeof t.title === 'string' && typeof t.project === 'string' && ['passed', 'failed', 'skipped', 'flaky'].includes(t.status));
}

export async function initQaLab() {
  const root = document.querySelector<HTMLElement>('[data-qa-dashboard]');
  if (!root) return;
  const setText = (selector: string, value: string) => { const element = root.querySelector(selector); if (element) element.textContent = value; };
  try {
    const response = await fetch('/qa-results.json', { cache: 'no-store' });
    if (!response.ok) throw new Error('Results unavailable');
    const data: unknown = await response.json();
    if (data && typeof data === 'object' && 'status' in data && data.status === 'unavailable') return;
    if (!isReport(data)) throw new Error('Invalid results');
    const labels = { passed: 'Recorded checks passed', failed: 'Recorded checks failed', unstable: 'Run includes flaky tests', incomplete: 'Run includes skipped tests' };
    setText('[data-qa-status]', labels[data.status]);
    setText('[data-qa-source]', data.source === 'ci' ? 'Published GitHub Actions run' : 'Local execution · not CI');
    setText('[data-metric="total"]', String(data.total));
    setText('[data-metric="passRate"]', `${data.passRate}%`);
    setText('[data-metric="browsers"]', String(data.browsers.length));
    setText('[data-metric="duration"]', `${(data.durationMs / 1000).toFixed(1)}s`);
    const date = (value: string) => new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
    setText('[data-qa-success]', data.lastSuccessfulAt ? date(data.lastSuccessfulAt) : 'No successful execution recorded');
    setText('[data-qa-ci]', data.source === 'ci' ? (data.status === 'passed' ? 'Quality gates passed' : 'See recorded run') : 'Not a CI execution');
    if (data.commit) {
      const commit = root.querySelector<HTMLAnchorElement>('[data-qa-commit]');
      if (commit) { commit.href = `https://github.com/samiaco99/samiaco99.github.io/commit/${data.commit}`; commit.textContent = data.commit.slice(0, 7); commit.hidden = false; }
      root.querySelector<HTMLElement>('[data-qa-commit-empty]')?.setAttribute('hidden', '');
    }
    setText('[data-qa-message]', `Run started ${date(data.startedAt)}. This is the latest published snapshot; newer or unsuccessful CI runs may exist. Pass rate includes skipped and flaky tests in the denominator.`);
    setText('[data-qa-accounting]', `${data.passed} passed · ${data.failed} failed · ${data.flaky} flaky · ${data.skipped} skipped. Each test/browser combination counts as one execution.`);
    const select = root.querySelector<HTMLSelectElement>('#qa-browser');
    const list = root.querySelector('[data-qa-tests]');
    if (select && list) {
      data.projects.forEach(project => { const option = document.createElement('option'); option.value = project; option.textContent = project; select.append(option); });
      const render = () => {
        const tests = data.tests.filter(test => select.value === 'all' || test.project === select.value);
        list.replaceChildren(...tests.map(test => {
          const item = document.createElement('li');
          const title = document.createElement('span'); title.textContent = test.title;
          const project = document.createElement('span'); project.className = 'test-project'; project.textContent = test.project;
          const status = document.createElement('span'); status.className = 'test-outcome'; status.dataset.status = test.status; status.textContent = test.status;
          item.append(title, project, status); return item;
        }));
        setText('[data-qa-count]', `${tests.length} executions`);
      };
      select.addEventListener('change', render); render();
    }
    root.querySelector<HTMLElement>('.qa-explorer')?.removeAttribute('hidden');
    const reportLink = root.querySelector<HTMLAnchorElement>('[data-qa-report]');
    if (reportLink) { reportLink.href = data.reportUrl; reportLink.hidden = false; }
    const runLink = root.querySelector<HTMLAnchorElement>('[data-qa-run]');
    if (runLink && data.runUrl) { runLink.href = data.runUrl; runLink.hidden = false; }
    root.querySelector<HTMLElement>('[data-qa-json]')?.removeAttribute('hidden');
  } catch {
    setText('[data-qa-status]', 'Results temporarily unavailable');
    setText('[data-qa-message]', 'The result file could not be loaded or validated. No successful run is assumed. The test suite and GitHub Actions history remain available below.');
  }
}
