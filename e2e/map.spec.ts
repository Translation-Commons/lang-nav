import { expect, Page, test } from '@playwright/test';

import { seedDeclinedConsent, waitForMapsToDraw, waitToFinishLoadingData } from './helpers';

async function openMap(page: Page, query = '') {
  await page.goto(`./explore?view=Map${query}`);
  // The camera refits once the supplemental data brings coordinates, so let the data finish first.
  await waitToFinishLoadingData(page);
  await waitForMapsToDraw(page);
}

function getNewMapToggle(page: Page) {
  return page.getByRole('checkbox', { name: 'Use the new map (beta)' });
}

function getMapControl(page: Page, name: string) {
  return page.locator('.EntityMap').getByRole('button', { name, exact: true });
}

async function chooseProjection(page: Page, name: 'Flat' | 'Robinson' | 'Globe') {
  await getMapControl(page, 'Projection').click();
  await page.getByRole('radio', { name: new RegExp(`^${name}`) }).click();
  await page.keyboard.press('Escape');
  await waitForMapsToDraw(page);
}

function collectConsole(page: Page, type: 'error' | 'warning') {
  const messages: string[] = [];
  page.on('console', (message) => {
    if (message.type() === type) messages.push(message.text());
  });
  return messages;
}

test.describe('map', () => {
  test.beforeEach(async ({ page }) => {
    await seedDeclinedConsent(page);
  });

  test('clicking a language dot opens its details', async ({ page }) => {
    // Faroese is the only match, and the map centres a single result.
    await openMap(page, '&searchString=Faroese');
    await page.locator('.maplibregl-canvas').click();
    await expect(page).toHaveURL(/entID=fao/);
  });

  test('zoom buttons change the zoom', async ({ page }) => {
    await openMap(page);
    const canvas = page.locator('.maplibregl-canvas');
    const before = await canvas.screenshot();
    await getMapControl(page, 'Zoom in').click();
    await waitForMapsToDraw(page);
    expect(await canvas.screenshot()).not.toEqual(before);
  });

  test('borders toggle persists across reload', async ({ page }) => {
    await openMap(page);
    const borders = getMapControl(page, 'Country borders');
    await expect(borders).toHaveAttribute('aria-pressed', 'false');
    await borders.click();
    await expect(borders).toHaveAttribute('aria-pressed', 'true');
    await page.reload();
    await waitForMapsToDraw(page);
    await expect(getMapControl(page, 'Country borders')).toHaveAttribute('aria-pressed', 'true');
  });

  test('Robinson draws the map with its own country shapes, and stays chosen', async ({ page }) => {
    await openMap(page);
    const errors = collectConsole(page, 'error');
    const canvas = page.locator('.maplibregl-canvas');
    const flat = await canvas.screenshot();
    const robinsonShapes = page.waitForResponse(/countries-robinson\.geojson/);
    await chooseProjection(page, 'Robinson');
    expect((await robinsonShapes).ok()).toBe(true);
    await expect(getMapControl(page, 'Projection')).toHaveAttribute(
      'title',
      'Projection: Robinson',
    );
    // The page tint shows the edge of Robinson's world, as around the globe.
    await expect(page.locator('.MapZoomContainer')).toHaveClass(/bg-accent/);
    await expect(page.getByText('results in the map view')).toBeVisible();
    expect(await canvas.screenshot()).not.toEqual(flat);
    expect(errors).toEqual([]);

    await page.reload();
    await waitForMapsToDraw(page);
    await expect(getMapControl(page, 'Projection')).toHaveAttribute(
      'title',
      'Projection: Robinson',
    );
  });

  test('switches from Robinson to flat and to globe', async ({ page }) => {
    await openMap(page);
    const errors = collectConsole(page, 'error');
    await chooseProjection(page, 'Robinson');
    await chooseProjection(page, 'Flat');
    await expect(getMapControl(page, 'Projection')).toHaveAttribute('title', 'Projection: Flat');
    await expect(page.locator('.MapZoomContainer')).not.toHaveClass(/bg-accent/);
    await chooseProjection(page, 'Globe');
    await expect(getMapControl(page, 'Projection')).toHaveAttribute('title', 'Projection: Globe');
    await expect(page.locator('.MapZoomContainer')).toHaveClass(/bg-accent/);
    expect(errors).toEqual([]);
  });

  test('draws flat, and says so, when Robinson cannot load', async ({ page }) => {
    await page.route(/registerRobinsonProjection[^/]*\.js/, (route) => route.abort());
    await openMap(page);
    const warnings = collectConsole(page, 'warning');
    await chooseProjection(page, 'Robinson');
    await expect(getMapControl(page, 'Projection')).toHaveAttribute('title', 'Projection: Flat');
    await expect(page.locator('.MapZoomContainer')).not.toHaveClass(/bg-accent/);
    await expect(page.locator('.maplibregl-canvas')).toBeVisible();
    expect(
      warnings.some((warning) => warning.startsWith('[map] Robinson projection could not load')),
    ).toBe(true);
  });

  test('country names show and toggle off', async ({ page }) => {
    await openMap(page);
    const names = getMapControl(page, 'Country names');
    await expect(names).toHaveAttribute('aria-pressed', 'true');
    await names.click();
    await expect(names).toHaveAttribute('aria-pressed', 'false');
    await page.reload();
    await waitForMapsToDraw(page);
    await expect(getMapControl(page, 'Country names')).toHaveAttribute('aria-pressed', 'false');
  });

  test('color selector opens from the map controls', async ({ page }) => {
    await openMap(page);
    await getMapControl(page, 'Color by').click();
    await expect(page.getByRole('dialog').filter({ hasText: 'Color By' })).toBeVisible();
  });

  test('unticking the new map shows the old map, also after a reload', async ({ page }) => {
    await openMap(page);
    await expect(getNewMapToggle(page)).toBeChecked();
    await getNewMapToggle(page).click();
    await expect(page.locator('.maplibregl-map')).toHaveCount(0);
    await expect(page.locator('img[alt="World map"]')).toBeVisible();

    await page.reload();
    await waitToFinishLoadingData(page);
    await expect(getNewMapToggle(page)).not.toBeChecked();
    await expect(page.locator('img[alt="World map"]')).toBeVisible();
  });

  test('shows the new map to people who visited while the old map was the default', async ({
    page,
  }) => {
    // Every visit used to store the old default, whether or not the checkbox was touched.
    await page.addInitScript(() => localStorage.setItem('showNewMap', 'false'));
    await openMap(page);
    await expect(getNewMapToggle(page)).toBeChecked();
  });

  test('limit applies to the visible area', async ({ page }) => {
    await openMap(page, '&limit=50');
    await expect(page.getByText('results in the map view')).toBeVisible();
  });
});
