import { Page } from 'playwright';
import BasePage from './BasePage';

export default class LoginPage extends BasePage {
  private username = '#username';
  private password = '#password';
  private submit = '#login';

  constructor(page: Page) {
    super(page);
  }

  async login(user: string, pass: string) {
    await this.type(this.username, user);
    await this.type(this.password, pass);
    await this.click(this.submit);
    await this.page.waitForLoadState('networkidle');
  }
}
