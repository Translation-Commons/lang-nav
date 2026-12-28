import { expect, Page } from '@playwright/test';

export async function seedDeclinedConsent(page: Page) {
  // Pre-decide consent so the banner does not overlay the screenshot and
  // Amplitude never initializes. Each test opts in explicitly, so the consent
  // banner screenshot test can leave this out and capture the banner.
  await page.addInitScript(() => {
    try {
      localStorage.setItem(
        'langnav.consent',
        JSON.stringify({
          analytics: 'denied',
          version: 1,
          timestamp: new Date().toISOString(),
        }),
      );
    } catch {
      // Private browsing can block localStorage; the banner then shows in the screenshot.
    }
  });
}

export async function waitToFinishLoadingData(page: Page) {
  await expect(page.locator('.LoadingStageDisplay')).toHaveText(
    'Loading stage: 6 of 6, filtering complete',
    { timeout: 15_000 },
  );
}

// A map can go idle and then start drawing again: the intro map does about 200ms after its first
// idle, and a toggle's redraw may not have started when the click returns. So every map has to
// stay idle for a full second.
const MAPS_QUIET_MS = 1000;

type MapsIdleWindow = Window & { mapsIdleSince?: number };

export async function waitForMapsToDraw(page: Page) {
  await page.evaluate(() => delete (window as MapsIdleWindow).mapsIdleSince);
  await page.waitForFunction(
    (quietMs) => {
      const state = window as MapsIdleWindow;
      const maps = [...document.querySelectorAll<HTMLElement>('.maplibregl-map')];
      const isEveryMapIdle = maps.length > 0 && maps.every((map) => map.dataset.mapIdle === 'true');
      if (!isEveryMapIdle) {
        delete state.mapsIdleSince;
        return false;
      }
      state.mapsIdleSince ??= performance.now();
      return performance.now() - state.mapsIdleSince >= quietMs;
    },
    MAPS_QUIET_MS,
    { timeout: 15_000, polling: 'raf' },
  );
}
