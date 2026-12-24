import { test, expect } from '@playwright/test';

const PORTAL_URL = 'http://localhost:4200';
const VANILLA_URL = 'http://localhost:4201';
const RELAUNCHED_URL = 'http://localhost:4202';

test('portal hub renders edition cards, dark HUD default, and FAQ route', async ({
  page,
}) => {
  await page.goto(PORTAL_URL);

  await expect(page.locator('html')).toHaveAttribute('data-edition', 'portal');
  await expect(page.locator('html')).toHaveClass(/dark-mode/);
  await expect(page.locator('h1')).toContainText(
    'Surviving Mars — Landing Location Telemetry',
  );
  await expect(page.locator('sms-edition-card')).toHaveCount(2);

  await page.getByRole('link', { name: 'FAQ' }).click();
  await expect(page.locator('h3').first()).toContainText(
    'Mission Briefing & FAQ',
  );
  await expect(page.locator('sms-faq-section h3').first()).toContainText(
    'About this website',
  );
});

test('vanilla standalone explorer runs zoneless with 3D scene and rating bars', async ({
  page,
}) => {
  const pageErrors = new Set();
  page.on('pageerror', (error) => {
    pageErrors.add(error.message);
  });

  await page.goto(VANILLA_URL);
  await expect(page.locator('html')).toHaveAttribute('data-edition', 'vanilla');
  await expect(page.locator('html')).toHaveClass(/dark-mode/);

  const zoneType = await page.evaluate(() => typeof Reflect.get(window, 'Zone'));
  expect(zoneType).toBe('undefined');

  await expect(page.locator('#canvas-container')).toBeVisible();

  const firstDataCell = page.getByRole('gridcell', { name: '0S0E' });
  await expect(firstDataCell).toBeVisible({ timeout: 20000 });
  await firstDataCell.click();

  const infoPanel = page.locator('.scene-info-panel');
  await expect(infoPanel).toBeVisible();
  await expect(infoPanel).toContainText('Map Name');
  await expect(infoPanel.locator('sms-rating-bar')).toHaveCount(8);

  expect([...pageErrors]).toEqual([]);
});

test('relaunched explorer loads coordinates, tech tree, and database pages', async ({
  page,
}) => {
  const pageErrors = new Set();
  page.on('pageerror', (error) => {
    pageErrors.add(error.message);
  });

  await page.goto(RELAUNCHED_URL);
  await expect(page.locator('html')).toHaveAttribute(
    'data-edition',
    'relaunched',
  );
  await expect(page.locator('#canvas-container')).toBeVisible();

  const firstCell = page.getByRole('gridcell', { name: '70N180W' });
  await expect(firstCell).toBeVisible({ timeout: 20000 });
  await firstCell.click();
  await expect(page.locator('.scene-info-panel')).toBeVisible();

  await page.goto(`${RELAUNCHED_URL}/tech-tree`);
  await expect(page.locator('[data-node-id="LandOnMars"]')).toBeVisible({
    timeout: 15000,
  });

  await page.goto(`${RELAUNCHED_URL}/achievements`);
  await expect(
    page.locator('[data-testid="achievements-collection"]'),
  ).toBeVisible({ timeout: 15000 });

  for (const route of [
    'buildings',
    'commanders',
    'factions',
    'laws',
    'maps',
    'resources',
    'specializations',
    'sponsors',
  ]) {
    await page.goto(`${RELAUNCHED_URL}/${route}`);
    await expect(page.locator('sms-panel-header').first()).toBeVisible({
      timeout: 15000,
    });
  }

  // Verify GitHub Pages SPA 404 redirect-restore flow
  await page.goto(`${RELAUNCHED_URL}/?p=%2Fbuildings`);
  await expect(page).toHaveURL(`${RELAUNCHED_URL}/buildings`);
  await expect(page.locator('sms-panel-header').first()).toBeVisible({
    timeout: 15000,
  });

  expect([...pageErrors]).toEqual([]);
});
