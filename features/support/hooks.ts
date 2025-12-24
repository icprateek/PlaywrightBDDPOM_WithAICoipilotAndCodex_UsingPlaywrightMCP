import { BeforeAll, AfterAll, Before, After, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext, Page, request } from 'playwright';

setDefaultTimeout(60 * 1000);

// Tag a scenario with @no-session-reuse to skip cached login; set REUSE_SESSION=false to disable globally.

let browser: Browser;
let cachedStorageStatePath: string | undefined;

BeforeAll(async () => {
  // Force headless on CI; allow opt-out locally with HEADLESS=false
  const isCI = !!process.env.CI;
  const headless = isCI ? true : process.env.HEADLESS === 'false' ? false : true;
  const launchArgs = isCI ? ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage'] : undefined;
  browser = await chromium.launch({ headless, args: launchArgs });
});

AfterAll(async () => {
  await browser?.close();
});

Before(async function () {
  // Default: per-test isolation with a fresh context.
  let storageStateOption: string | undefined;

  // Safe, opt-in session reuse. Only runs if env vars are present and no opt-out tag.
  const reuseEnabled = process.env.REUSE_SESSION !== 'false';
  const skipReuse = this.pickle?.tags?.some((t: any) => t.name === '@no-session-reuse');
  const canLoginViaApi = process.env.BASE_URL && process.env.USERNAME && process.env.PASSWORD;

  if (reuseEnabled && !skipReuse && canLoginViaApi) {
    if (!cachedStorageStatePath) {
      try {
        const api = await request.newContext({ baseURL: process.env.BASE_URL });
        const resp = await api.post('/api/login', {
          data: { username: process.env.USERNAME, password: process.env.PASSWORD },
        });
        if (!resp.ok()) throw new Error(`Login failed: ${resp.status()} ${resp.statusText()}`);
        cachedStorageStatePath = 'storageState.json';
        await api.storageState({ path: cachedStorageStatePath });
        await api.dispose();
      } catch (err) {
        // If API login fails, fall back to blank context without breaking the test run.
        cachedStorageStatePath = undefined;
      }
    }
    storageStateOption = cachedStorageStatePath;
  }

  const context: BrowserContext = await browser.newContext(
    storageStateOption ? { storageState: storageStateOption } : {}
  );
  const page: Page = await context.newPage();
  this.context = context;
  this.page = page;
});

After(async function (scenario) {
  try {
    if (scenario.result && (scenario.result as any).status === 'FAILED' && this.page) {
      const buffer = await this.page.screenshot({ fullPage: true });
      await this.attach(buffer, 'image/png');
    }
  } finally {
    await this.context?.close();
  }
});
