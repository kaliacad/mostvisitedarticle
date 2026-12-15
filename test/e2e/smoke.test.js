import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';

// Titles from fixtures/top-per-country.json, as the cards display them
const ARTICLES = ['Kinshasa', 'Fleuve Congo', 'Patrice Lumumba'];

test.beforeEach(async ({ page }) => {
    await mockApi(page);
});

test('home page shows results for a country and date', async ({ page }) => {
    const request = page.waitForRequest('**/top-per-country/CD/all-access/2025/06/01');
    await page.goto('/permanent/CD_all-access_2025-06-01_Africa');
    await request;

    const cards = page.locator('.article-card');
    await expect(cards).toHaveCount(ARTICLES.length);
    for (const title of ARTICLES) {
        await expect(page.locator('.article-title', { hasText: title })).toBeVisible();
    }
    // Special pages are filtered out
    await expect(page.getByText('Spécial:Recherche')).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Date' })).toHaveText('Jun 1, 2025');
});

test('the calendar names months and weekdays in Swahili, on screen and for screen readers', async ({ page }) => {
    await page.goto('/permanent/CD_all-access_2025-06-01_Africa?lng=sw');
    await page.getByRole('button', { name: 'Tarehe' }).click();

    const calendar = page.getByRole('dialog');
    await expect(calendar.getByRole('status')).toHaveText('Juni 2025');
    await expect(calendar.getByRole('option', { name: 'Mac' })).toBeAttached();
    await expect(calendar.locator('.rdp-weekday')).toHaveText(['M', 'T', 'W', 'T', 'F', 'S', 'S']);
    await expect(calendar.getByRole('grid', { name: 'Juni 2025' })).toBeVisible();
    await expect(calendar.getByRole('combobox', { name: 'Chagua mwezi' })).toBeVisible();
    await expect(calendar.getByRole('button', { name: 'Nenda mwezi ujao' })).toBeAttached();
    await expect(calendar.getByRole('button', { name: 'Jumapili, 1 Juni 2025, imechaguliwa' })).toBeVisible();
    await expect(calendar.getByRole('button', { name: 'Jumatatu, 2 Juni 2025', exact: true })).toBeVisible();
});

test('Top Africa shows results', async ({ page }) => {
    await page.goto('/top-africa');

    await expect(page.getByRole('heading', { name: 'Top Wikimedia Articles in Africa' })).toBeVisible();
    for (const title of ARTICLES) {
        await expect(page.locator('.article-title', { hasText: title })).toBeVisible();
    }
});

test('Page Views shows a graph after adding an article', async ({ page }) => {
    await page.goto('/page-views');

    await page.getByRole('combobox', { name: 'Select Article' }).fill('Kinsh');
    await page.getByRole('option', { name: /^Kinshasa https/ }).click();

    const graph = page.locator('.graph');
    await expect(graph.locator('canvas')).toBeVisible();
    await expect(graph.getByText('No data available')).toHaveCount(0);
});
