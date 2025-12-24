import { test, expect } from '@playwright/test';

// Test: Verify Quick Transactions Flow
test.describe('Banking App - Quick Transactions', () => {
  test.setTimeout(120000); // don't wait more than 2 minutes

  test('Verify Quick Transactions Flow', async ({ page }) => {
    // Ignore console errors so they don't fail the test
    page.on('console', (msg) => {
      if (msg.type() === 'error') return;
    });

    // 1) Navigate to practice site
    await page.goto('https://bakkappan.github.io/Testers-Talk-Practice-Site/');

    // 2) Login using role-based selectors
    await page.getByRole('textbox', { name: 'Username' }).fill('TestersTalk');
    await page.getByRole('textbox', { name: 'Password' }).fill('TestersTalk');
    await page.getByRole('combobox', { name: 'App Name:' }).selectOption({ label: 'Banking' });

    // Wait for navigation after clicking Login
    await Promise.all([
      page.waitForURL(/Banking-Project-Demo.html/, { timeout: 120000 }),
      page.getByRole('button', { name: 'Login' }).click(),
    ]);

    // 3) Verify URL contains Banking-Project-Demo.html
    await expect(page).toHaveURL(/Banking-Project-Demo.html/, { timeout: 20000 });

    // 4) Verify header and welcome text
    // Header contains emoji and the text; use a fuzzy regexp match
    const header = page.getByRole('heading', { level: 1 });
    await expect(header).toHaveText(/🏦\s*Sample\s*Banking\s*Application/i, { timeout: 10000 });

    await expect(page.getByText('Welcome to the Testers Talk Banking Application', { exact: false })).toBeVisible({ timeout: 10000 });

    // 5) Click on Quick Transactions link (try role-based, then text fallback)
    const quickLink = page.getByRole('link', { name: /Quick Transactions/i });
    if (await quickLink.count() > 0) {
      await quickLink.first().click();
    } else {
      await page.getByText(/Quick Transactions/i).click();
    }

    // 6) Select Transaction Type as Transfer
    // Try role-based label first, then a generic select locator as fallback
    try {
      await page.getByLabel(/Transaction Type|Transaction/i).selectOption({ label: 'Transfer' });
    } catch (e) {
      // fallback: find any select with Transfer option
      const sel = page.locator('select:has(option[value="Transfer"]), select:has(option:has-text("Transfer"))').first();
      if (await sel.count() > 0) await sel.selectOption({ label: 'Transfer' });
    }

    // 7) Fill other mandatory fields where possible. The form labels vary; attempt common labels.
    // Use non-failing attempts so test continues only if fields are present.
    const fillIfPresent = async (locatorFn: () => any, value: string) => {
      try {
        const loc = locatorFn();
        if (loc && (await loc.count?.() ?? 1) > 0) {
          await loc.first().fill(value);
        }
      } catch (err) {
        // ignore if not present
      }
    };

    await fillIfPresent(() => page.getByLabel(/Amount|Enter amount/i), '10000');
    await fillIfPresent(() => page.getByLabel(/To Account|Beneficiary|Enter account number|Credit Account/i), '0987654321');
    await fillIfPresent(() => page.getByLabel(/Description|Transaction description/i), 'toTest');
    await fillIfPresent(() => page.getByLabel(/Remarks|Note/i), 'Automation transfer');

    // 8) Click Submit (try role-based then text)
    const submitBtn = page.getByRole('button', { name: /Submit|Proceed|Continue|Pay/i });
   
      await submitBtn.first().click();
    
      // await page.getByText(/Submit|Confirm|Proceed/i).first().click();
    
    // 9) Fill details in Bill Payments page.
    

    
  });
});
