import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import LoginPage from '../../pages/LoginPage';
import AccountPage from '../../pages/AccountPage';
import BasePage from '../../pages/BasePage';

Given('the user opens the banking application', async function () {
  this.base = new BasePage(this.page);
  this.loginPage = new LoginPage(this.page);
  this.accountPage = new AccountPage(this.page);
  // default placeholder; specific scenarios will navigate as needed
  await this.page.goto('https://bakkappan.github.io/Testers-Talk-Practice-Site/');
});

When('the user logs in with username {string} and password {string}', async function (user: string, pass: string) {
  await this.loginPage.login(user, pass);
});

When('the user navigates to accounts page', async function () {
  await this.accountPage.gotoAccounts();
});

When('the user transfers {int} from {string} to {string}', async function (amount: number, from: string, to: string) {
  await this.accountPage.transfer(amount, from, to);
});

Then('the transfer should be successful', async function () {
  await this.accountPage.verifyTransferSuccess();
});

Given('I navigate to the practice site', async function () {
  this.base = new BasePage(this.page);
  this.loginPage = new LoginPage(this.page);
  this.accountPage = new AccountPage(this.page);
  await this.page.goto('https://bakkappan.github.io/Testers-Talk-Practice-Site/');
});

When('I login with username {string} and password {string} and app {string}', async function (user: string, pass: string, app: string) {
  // Prefer role-based locators as in original test
  await this.page.getByRole('textbox', { name: 'Username' }).fill(user);
  await this.page.getByRole('textbox', { name: 'Password' }).fill(pass);
  await this.page.getByRole('combobox', { name: 'App Name:' }).selectOption({ label: app });

  await Promise.all([
    this.page.waitForURL(/Banking-Project-Demo.html/, { timeout: 120000 }),
    this.page.getByRole('button', { name: 'Login' }).click(),
  ]);
});

Then('the Banking landing page should be opened', async function () {
  await expect(this.page).toHaveURL(/Banking-Project-Demo.html/, { timeout: 20000 });
});

When('I click the Quick Transactions link', async function () {
  const quickLink = this.page.getByRole('link', { name: /Quick Transactions/i });
  if (await quickLink.count() > 0) {
    await quickLink.first().click();
  } else {
    await this.page.getByText(/Quick Transactions/i).click();
  }
});

Then('the Quick Transactions page should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: '💳 Quick Transactions' })).toBeVisible();
});

When('I select transaction type {string}', async function (type: string) {
  const candidates = [
    this.page.getByRole('combobox', { name: /Transaction Type|Transaction type|Type/i }),
    this.page.locator('#transactionType'),
    this.page.locator('select[name*="transactionType" i]'),
    this.page.locator('select[name*="type" i]'),
    this.page.locator('select').first(),
  ];

  for (const candidate of candidates) {
    if (await candidate.count()) {
      const selectEl = candidate.first();
      try {
        await selectEl.selectOption({ label: type });
      } catch (err) {
        await selectEl.selectOption(type);
      }
      return;
    }
  }

  throw new Error('Transaction type dropdown was not found on the page.');
});

When('I enter amount {string} and description {string}', async function (amount: string, description: string) {
  try {
    await this.page.locator('#transactionAmount').fill(amount);
  } catch (err) {
    await this.page.getByPlaceholder('Enter amount').fill(amount);
  }

  try {
    await this.page.getByLabel(/Description|Transaction description/i).fill(description);
  } catch (err) {
    const fallbackDesc = this.page.locator('input[name="description"], textarea[name="description"]').first();
    if (await fallbackDesc.count() > 0) await fallbackDesc.fill(description);
  }
});

When('I click Submit', async function () {
  await this.page.getByText('Submit').first().click();
});

Then('the Transaction Confirmation page should be visible', async function () {
  await expect(this.page.getByRole('heading', { name: '🔍 Transaction Confirmation' })).toBeVisible();
});

When('I confirm the transaction', async function () {
  const confirmBtn = this.page.getByRole('button', { name: /Confirm|Yes/i });
  await confirmBtn.first().click();
});

Then('the transaction should be successful', async function () {
  await expect(this.page.locator('#successTitle')).toBeVisible({ timeout: 15000 });
});

Then('the transaction amount should be {string}', async function (expected: string) {
  const amountSelectors = [
    this.page.locator('#amountValue'),
    this.page.locator('[data-testid="transaction-amount"]'),
    this.page.locator('[data-test="transaction-amount"]'),
    this.page.locator('.transaction-amount'),
    this.page.locator('#confirmAmount'),
  ];

  for (const locator of amountSelectors) {
    if (await locator.count()) {
      await expect(locator.first()).toContainText(expected);
      return;
    }
  }

  await expect(this.page.getByText(expected)).toBeVisible();
});

Then('the bottom buttons {string} and {string} should be visible', async function (btn1: string, btn2: string) {
  await expect(this.page.getByRole('button', { name: btn1 })).toBeVisible();
  await expect(this.page.getByRole('button', { name: btn2 })).toBeVisible();
});
