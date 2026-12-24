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

test('loads vanilla explorer without Zone.js and updates scene panel on row selection', async ({
  page,
}) => {
  const pageErrors = new Set();
  page.on('pageerror', (error) => {
    pageErrors.add(error.message);
  });

  await page.goto('/');
  const zoneType = await page.evaluate(() => typeof Reflect.get(window, 'Zone'));
  expect(zoneType).toBe('undefined');

  await page.getByRole('link', { name: 'vanilla' }).click();
  await expect(page.locator('#canvas-container')).toBeVisible();

  const firstDataCell = page.getByRole('gridcell', { name: '0S0E' });
  await expect(firstDataCell).toBeVisible({ timeout: 20000 });

  await firstDataCell.click();

  const infoPanel = page.locator('.scene-info-panel');
  await expect(infoPanel).toBeVisible();
  await expect(infoPanel).toContainText('Map Name');

  expect([...pageErrors]).toEqual([]);
});
