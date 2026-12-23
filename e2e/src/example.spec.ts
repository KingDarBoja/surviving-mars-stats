import { test, expect } from '@playwright/test';

test('has landing heading', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('h1')).toContainText(
    'Surviving Mars - Landing Location',
  );
});

test('navigates between FAQ and Relaunched pages', async ({ page }) => {
  await page.goto('/');

  await page.getByRole('link', { name: 'FAQ' }).click();
  await expect(page.locator('h3').first()).toContainText('About this website');

  await page.getByRole('link', { name: 'relaunched' }).click();
  await expect(page.locator('h2')).toContainText('TBD');
});
