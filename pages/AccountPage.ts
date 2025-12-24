import { Page } from 'playwright';
import BasePage from './BasePage';

export default class AccountPage extends BasePage {
  constructor(page: Page) {
    super(page);
  }

  async gotoAccounts() {
    await this.click('a#accounts');
    await this.page.waitForLoadState('networkidle');
  }

  async transfer(amount: number, from: string, to: string) {
    await this.click(`button[data-from="${from}"]`);
    await this.type('#amount', String(amount));
    await this.click(`button[data-to="${to}"]`);
    await this.click('#transfer');
    await this.page.waitForLoadState('networkidle');
  }

  async verifyTransferSuccess() {
    await this.waitForSelector('.transfer-success');
  }
}
