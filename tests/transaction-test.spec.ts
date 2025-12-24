import { test, expect } from '@playwright/test';

// End-to-end test: Transaction flow
test.describe('Banking App - Transaction E2E', () => {
  test.setTimeout(120000);

  test('End-to-end transaction flow', async ({ page }) => {
    // Ignore console errors so they don't fail the test
    page.on('console', (msg) => {
      if (msg.type() === 'error') return;
    });

    // 1) Navigate to practice site
    await page.goto('https://bakkappan.github.io/Testers-Talk-Practice-Site/');

    // 2) Login using provided credentials
    await page.getByRole('textbox', { name: 'Username' }).fill('TestersTalk');
    await page.getByRole('textbox', { name: 'Password' }).fill('TestersTalk');
    await page.getByRole('combobox', { name: 'App Name:' }).selectOption({ label: 'Banking' });

    // Wait for navigation after clicking Login
    await Promise.all([
      page.waitForURL(/Banking-Project-Demo.html/, { timeout: 120000 }),
      page.getByRole('button', { name: 'Login' }).click(),
    ]);

    // 3) Verify Banking landing page is opened
    await expect(page).toHaveURL(/Banking-Project-Demo.html/, { timeout: 20000 });

    // 4) Click on Quick Transactions link
    const quickLink = page.getByRole('link', { name: /Quick Transactions/i });
    if (await quickLink.count() > 0) {
      await quickLink.first().click();
    } else {
      await page.getByText(/Quick Transactions/i).click();
    }

    // 5) Verify Quick Transactions page
    await expect(page.getByRole('heading', { name: '💳 Quick Transactions' })).toBeVisible();

    // 6) Enter Amount and Description
    // Try label-based filling first, fall back to reasonable inputs if labels vary
    try {
      await page.locator('#transactionAmount').fill('500');
    } catch (err) {
      await page.getByPlaceholder('Enter amount').fill('500');
    }

    try {
      await page.getByLabel(/Description|Transaction description/i).fill('Test transaction');
    } catch (err) {
      const fallbackDesc = page.locator('input[name="description"], textarea[name="description"]').first();
      if (await fallbackDesc.count() > 0) await fallbackDesc.fill('Test transaction');
    }

    // 7) Click Submit
    await page.getByText('Submit').first().click();

    // 8) Validate Transaction Confirmation page opened
    await expect(page.getByRole('heading', { name: '🔍 Transaction Confirmation' })).toBeVisible();

    // 9) Click Confirm
    const confirmBtn = page.getByRole('button', { name: /Confirm|Yes/i });
    await confirmBtn.first().click();

    // 10) Validate transaction successful page opened
    // Look for common success wording
    await expect(page.locator('#successTitle')).toBeVisible({ timeout: 15000 });

    // 11) Validate bottom buttons: "New Transaction" and "View History"
    await expect(page.getByRole('button', { name: 'New Transaction' })).toBeVisible();
    await expect(page.getByRole('button', { name: 'View History' })).toBeVisible();
  });
});
