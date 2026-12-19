import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { mockApi } from './mockApi';

const TOP_PER_COUNTRY = 'https://wikimedia.org/api/rest_v1/metrics/pageviews/top-per-country/**';
const AFRICAN_COUNTRIES = 54;
const topArticles = readFileSync(new URL('./fixtures/top-per-country.json', import.meta.url), 'utf8');

const countryOf = (route) => new URL(route.request().url()).pathname.split('/')[6];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const fulfill = (route, status) =>
    route.fulfill({ status, contentType: 'application/json', body: status === 200 ? topArticles : JSON.stringify({ title: 'Error' }) });

test.beforeEach(async ({ page }) => {
    await mockApi(page);
});

test('a slow country does not hold back the results of the others', async ({ page }) => {
    // Algeria, the first country in the list, takes a long time; the others answer at once
    await page.route(TOP_PER_COUNTRY, async (route) => {
        const country = countryOf(route);
        if (country === 'DZ') await wait(10_000);
        return fulfill(route, country === 'CD' ? 200 : 404);
    });
    await page.goto('/top-africa');

    await expect(page.locator('.article-title', { hasText: 'Kinshasa' })).toBeVisible();
    // Algeria hasn't answered yet, so the page is still loading
    await expect(page.locator('[data-loading-progress]')).toHaveText('Loading countries: 53 of 54');
});

test('sends at most 5 requests at a time', async ({ page }) => {
    let inFlight = 0;
    let maxInFlight = 0;
    let requests = 0;
    await page.route(TOP_PER_COUNTRY, async (route) => {
        requests++;
        maxInFlight = Math.max(maxInFlight, ++inFlight);
        await wait(100);
        inFlight--;
        return fulfill(route, countryOf(route) === 'CD' ? 200 : 404);
    });
    await page.goto('/top-africa');

    const progress = page.locator('[data-loading-progress]');
    await expect(progress).toBeVisible();
    await expect(progress).toBeHidden({ timeout: 15_000 });
    expect(requests).toBe(AFRICAN_COUNTRIES);
    expect(maxInFlight).toBeLessThanOrEqual(5);
    expect(maxInFlight).toBeGreaterThan(1);
});

test('a failed country does not block the others and is reported', async ({ page }) => {
    await page.route(TOP_PER_COUNTRY, (route) => {
        const country = countryOf(route);
        if (country === 'NG' || country === 'KE') return fulfill(route, 500);
        return fulfill(route, country === 'CD' ? 200 : 404);
    });
    await page.goto('/top-africa');

    await expect(page.locator('.article-title', { hasText: 'Kinshasa' })).toBeVisible();
    await expect(page.locator('[data-load-status]')).toHaveText("Couldn't load these countries: Kenya and Nigeria");
    await expect(page.getByText('No articles were found for this day.')).toHaveCount(0);
});
