type Result = {
  title: string; project: string; status: 'passed' | 'failed' | 'skipped' | 'flaky'; durationMs: number;
  location?: { file: string; line: number };
};
type QaReport = {
  schemaVersion: 1; status: 'passed' | 'failed' | 'unstable' | 'incomplete'; source: 'ci' | 'local';
  total: number; passed: number; failed: number; skipped: number; flaky: number; passRate: number;
  durationMs: number; errors: number; browsers: string[]; projects: string[]; startedAt: string;
  lastSuccessfulAt: string | null; commit: string | null; runUrl: string | null; reportUrl: string;
  tests: Result[];
};

function isReport(data: unknown): data is QaReport {
  if (!data || typeof data !== 'object') return false;
  const d = data as Partial<QaReport>;
  const validShape = d.schemaVersion === 1 && ['passed', 'failed', 'unstable', 'incomplete'].includes(d.status ?? '')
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
    && d.tests.every(t => t && typeof t.title === 'string' && typeof t.project === 'string' && ['passed', 'failed', 'skipped', 'flaky'].includes(t.status) && Number.isFinite(t.durationMs) && t.durationMs >= 0);
  if (!validShape) return false;
  const report = d as QaReport;
  const counts = { passed: 0, failed: 0, skipped: 0, flaky: 0 };
  report.tests.forEach(test => counts[test.status]++);
  const expectedStatus = counts.failed || report.errors ? 'failed' : counts.flaky ? 'unstable' : counts.skipped ? 'incomplete' : 'passed';
  return report.total > 0 && Number.isInteger(report.errors) && report.errors >= 0
    && Object.entries(counts).every(([status, count]) => report[status as keyof typeof counts] === count)
    && report.status === expectedStatus
    && report.passRate === Math.round(counts.passed / report.total * 1000) / 10
    && new Set(report.tests.map(test => JSON.stringify([test.title, test.project]))).size === report.total
    && new Set(report.projects).size === report.projects.length
    && report.tests.every(test => report.projects.includes(test.project))
    && report.projects.every(project => report.tests.some(test => test.project === project))
    && (report.source === 'ci' ? !!report.commit && !!report.runUrl : report.runUrl === null)
    && (report.status === 'passed' ? !!report.lastSuccessfulAt : report.lastSuccessfulAt === null);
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
    const repository = root.dataset.repository;
    const labels = { passed: 'Recorded checks passed', failed: 'Recorded checks failed', unstable: 'Run includes flaky tests', incomplete: 'Run includes skipped tests' };
    setText('[data-qa-status]', labels[data.status]);
    setText('[data-qa-source]', data.source === 'ci' ? 'Published GitHub Actions run' : 'Local execution · not CI');
    setText('[data-metric="total"]', String(data.total));
    setText('[data-metric="passRate"]', `${data.passRate}%`);
    setText('[data-metric="tests"]', String(new Set(data.tests.map(test => test.title)).size));
    setText('[data-metric="profiles"]', String(data.projects.length));
    const date = (value: string) => new Date(value).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'UTC' }) + ' UTC';
    setText('[data-qa-success]', data.lastSuccessfulAt ? date(data.lastSuccessfulAt) : 'No successful execution recorded');
    setText('[data-qa-ci]', data.source === 'ci' ? (data.status === 'passed' ? 'Quality gates passed' : 'See recorded run') : 'Not a CI execution');
    if (data.commit) {
      const commit = root.querySelector<HTMLAnchorElement>('[data-qa-commit]');
      if (commit) { commit.href = `https://github.com/samiaco99/samiaco99.github.io/commit/${data.commit}`; commit.textContent = data.commit.slice(0, 7); commit.hidden = false; }
      const suite = root.querySelector<HTMLAnchorElement>('[data-qa-suite]');
      if (suite) suite.href = `https://github.com/samiaco99/samiaco99.github.io/tree/${data.commit}/tests`;
      root.querySelector<HTMLElement>('[data-qa-commit-empty]')?.setAttribute('hidden', '');
    }
    setText('[data-qa-message]', `Run started ${date(data.startedAt)} and took ${(data.durationMs / 1000).toFixed(1)}s. ${data.source === 'ci' ? 'See CI history for newer runs.' : 'This snapshot was generated locally and does not establish CI status.'} Pass rate uses all recorded executions.`);
    setText('[data-qa-accounting]', `${data.passed} passed · ${data.failed} failed · ${data.flaky} flaky · ${data.skipped} skipped. Each test run in a browser profile counts as one execution.`);
    const select = root.querySelector<HTMLSelectElement>('#qa-browser');
    const areaSelect = root.querySelector<HTMLSelectElement>('#qa-area');
    const list = root.querySelector('[data-qa-tests]');
    const matrix = root.querySelector<HTMLElement>('[data-qa-matrix]');
    const count = root.querySelector<HTMLElement>('[data-qa-count]');
    const pagination = root.querySelector<HTMLElement>('[data-qa-pagination]');
    const previous = root.querySelector<HTMLButtonElement>('[data-qa-prev]');
    const next = root.querySelector<HTMLButtonElement>('[data-qa-next]');
    const inspector = root.querySelector<HTMLElement>('[data-qa-inspector]');
    const recordLinks = root.querySelector<HTMLElement>('[data-qa-record-links]');
    const recordCode = root.querySelector<HTMLAnchorElement>('[data-qa-record-code]');
    const recordRun = root.querySelector<HTMLAnchorElement>('[data-qa-record-run]');
    const recordReport = root.querySelector<HTMLAnchorElement>('[data-qa-record-report]');
    if (recordReport) recordReport.href = data.reportUrl;
    if (recordRun && data.runUrl) { recordRun.href = data.runUrl; recordRun.hidden = false; }
    const areaOf = (test: Result) => test.title.match(/^\[([^\]]+)\]/)?.[1] ?? 'Other';
    if (select && areaSelect && list && matrix) {
      data.projects.forEach(project => { const option = document.createElement('option'); option.value = project; option.textContent = project; select.append(option); });
      const areas = [...new Set(data.tests.map(areaOf))];
      areas.forEach(area => { const option = document.createElement('option'); option.value = area; option.textContent = area; areaSelect.append(option); });
      const webkitCheck = data.tests.find(test => test.project === 'webkit' && test.title === '[Media] piano recording loads on demand and can play and seek');
      if (webkitCheck) areaSelect.value = areaOf(webkitCheck);
      matrix.style.setProperty('--projects', String(data.projects.length));
      const header = document.createElement('div'); header.className = 'matrix-row matrix-head'; header.setAttribute('aria-hidden', 'true');
      header.append(document.createElement('span'));
      data.projects.forEach(project => { const label = document.createElement('span'); label.textContent = project; header.append(label); });
      matrix.append(header);
      const pageSize = 8;
      let pageIndex = 0;
      const render = (selected?: Result, requestedPage = 0) => {
        const tests = data.tests.filter(test => (select.value === 'all' || test.project === select.value) && (areaSelect.value === 'all' || areaOf(test) === areaSelect.value));
        const selectedIndex = selected ? tests.indexOf(selected) : -1;
        const lastPage = Math.max(0, Math.ceil(tests.length / pageSize) - 1);
        pageIndex = selectedIndex >= 0 ? Math.floor(selectedIndex / pageSize) : Math.max(0, Math.min(requestedPage, lastPage));
        const start = pageIndex * pageSize;
        const visibleTests = tests.slice(start, start + pageSize);
        setText('[data-qa-selected]', 'Choose a test.');
        setText('[data-qa-selected-context]', 'Its outcome, browser and recorded duration will appear here.');
        if (recordLinks) recordLinks.hidden = true;
        const inspect = (test: Result, button: HTMLButtonElement) => {
          list.querySelectorAll('button').forEach(element => element.setAttribute('aria-pressed', String(element === button)));
          setText('[data-qa-selected]', test.title);
          setText('[data-qa-selected-context]', `${test.project} · ${test.status} · ${(test.durationMs / 1000).toFixed(2)}s · ${data.source === 'ci' ? 'recorded CI execution' : 'local execution, not CI'}`);
          if (recordLinks) recordLinks.hidden = false;
          if (recordCode) {
            recordCode.hidden = true;
            const location = test.location;
            if (data.source === 'ci' && data.commit && repository && location
              && typeof location.file === 'string' && /^(?:[\w-][\w.-]*\/)*[\w-][\w.-]*\.spec\.ts$/.test(location.file)
              && Number.isSafeInteger(location.line) && location.line > 0) {
              recordCode.href = `${repository}/blob/${data.commit}/tests/${location.file}#L${location.line}`;
              recordCode.hidden = false;
            }
          }
        };
        list.replaceChildren(...visibleTests.map(test => {
          const item = document.createElement('li');
          const button = document.createElement('button'); button.type = 'button'; button.className = 'test-select'; button.setAttribute('aria-pressed', 'false');
          const title = document.createElement('span'); title.textContent = test.title;
          const project = document.createElement('span'); project.className = 'test-project'; project.textContent = test.project;
          const status = document.createElement('span'); status.className = 'test-outcome'; status.dataset.status = test.status; status.textContent = test.status;
          button.append(title, project, status);
          button.addEventListener('click', () => inspect(test, button));
          item.append(button); return item;
        }));
        const selectedButton = list.querySelectorAll<HTMLButtonElement>('button')[selectedIndex - start];
        if (selected && selectedButton) inspect(selected, selectedButton);
        setText('[data-qa-count]', tests.length
          ? `Showing ${start + 1}–${start + visibleTests.length} of ${tests.length} ${tests.length === 1 ? 'execution' : 'executions'}`
          : 'No executions match these filters.');
        if (pagination) pagination.hidden = lastPage === 0;
        if (previous) previous.disabled = pageIndex === 0;
        if (next) next.disabled = pageIndex === lastPage;
        matrix.querySelectorAll<HTMLButtonElement>('.matrix-cell').forEach(button => button.setAttribute('aria-pressed', String(button.dataset.area === areaSelect.value && button.dataset.project === select.value)));
      };
      areas.forEach(area => {
        const row = document.createElement('div'); row.className = 'matrix-row';
        const label = document.createElement('span'); label.className = 'area-label'; label.textContent = area; row.append(label);
        data.projects.forEach(project => {
          const records = data.tests.filter(test => areaOf(test) === area && test.project === project);
          const counts = { passed: 0, failed: 0, flaky: 0, skipped: 0 }; records.forEach(test => counts[test.status]++);
          const outcome = counts.failed ? 'failed' : counts.flaky ? 'flaky' : counts.skipped ? 'skipped' : records.length ? 'passed' : 'unavailable';
          const button = document.createElement('button'); button.type = 'button'; button.className = 'matrix-cell'; button.dataset.area = area; button.dataset.project = project; button.dataset.status = outcome;
          const summary = Object.entries(counts).filter(([, count]) => count > 0).map(([status, count]) => `${count} ${status}`).join(', ');
          button.setAttribute('aria-label', `${area}, ${project}: ${summary || 'no recorded checks'}`); button.setAttribute('aria-pressed', 'false');
          const browser = document.createElement('span'); browser.className = 'mobile-browser'; browser.textContent = project;
          const total = document.createElement('span'); total.textContent = records.length ? `${counts.passed}/${records.length} passed` : 'Not recorded';
          button.append(browser, total);
          if (outcome !== 'passed' && records.length) { const other = document.createElement('small'); other.textContent = Object.entries(counts).filter(([status, count]) => status !== 'passed' && count).map(([status, count]) => `${count} ${status}`).join(' · '); button.append(other); }
          button.disabled = records.length === 0;
          button.addEventListener('click', () => {
            select.value = project;
            areaSelect.value = area;
            render();
            count?.focus();
          });
          row.append(button);
        });
        matrix.append(row);
      });
      select.addEventListener('change', () => render()); areaSelect.addEventListener('change', () => render());
      root.querySelector('.qa-reset')?.addEventListener('click', () => { select.value = 'all'; areaSelect.value = 'all'; render(); });
      const turnPage = (delta: number) => {
        render(undefined, pageIndex + delta);
        count?.focus();
      };
      previous?.addEventListener('click', () => turnPage(-1));
      next?.addEventListener('click', () => turnPage(1));
      render(webkitCheck);
      root.querySelector<HTMLElement>('.qa-explorer')?.removeAttribute('hidden');
      const caseJump = document.querySelector<HTMLAnchorElement>('[data-qa-case-jump]');
      if (caseJump && inspector && webkitCheck) {
        const openCheck = () => {
          select.value = webkitCheck.project;
          areaSelect.value = areaOf(webkitCheck);
          render(webkitCheck);
          inspector.focus({ preventScroll: true });
          inspector.scrollIntoView({ block: 'start' });
        };
        caseJump.hidden = false;
        caseJump.addEventListener('click', event => {
          if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
          event.preventDefault();
          if (window.location.hash === caseJump.hash) openCheck();
          else window.location.hash = caseJump.hash;
        });
        const openFromHash = () => { if (window.location.hash === caseJump.hash) openCheck(); };
        window.addEventListener('hashchange', openFromHash);
        openFromHash();
      }
    }
    const reportLink = root.querySelector<HTMLAnchorElement>('[data-qa-report]');
    if (reportLink) { reportLink.href = data.reportUrl; reportLink.hidden = false; }
    const runLink = root.querySelector<HTMLAnchorElement>('[data-qa-run]');
    if (runLink && data.runUrl) { runLink.href = data.runUrl; runLink.hidden = false; }
    root.querySelector<HTMLElement>('[data-qa-json]')?.removeAttribute('hidden');
  } catch {
    setText('[data-qa-status]', 'Results temporarily unavailable');
    setText('[data-qa-message]', 'The results could not be loaded or validated. The suite and GitHub Actions history are linked below.');
  }
}
