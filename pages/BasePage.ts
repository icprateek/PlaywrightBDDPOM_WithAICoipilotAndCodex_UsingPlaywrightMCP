import { Page } from 'playwright';

export default class BasePage {
  protected page: Page;
  constructor(page: Page) {
    this.page = page;
  }

  async click(selector: string) {
    await this.page.click(selector);
  }

  async type(selector: string, text: string) {
    await this.page.fill(selector, text);
  }

  async waitForSelector(selector: string, options = {}) {
    await this.page.waitForSelector(selector, options as any);
  }

  async screenshot(path: string) {
    await this.page.screenshot({ path });
  }

  async goto(url: string) {
    await this.page.goto(url);
  }
}
