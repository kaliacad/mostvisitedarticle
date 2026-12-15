import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';
import { readFileSync } from 'node:fs';

// Titles from fixtures/top-per-country.json, as the cards display them
const ARTICLES = ['Kinshasa', 'Fleuve_Congo', 'Patrice_Lumumba'];

test.beforeEach(async ({ page }) => {
    await mockApi(page);
});

test('Export downloads CSV and JSON with articles and views', async ({ page }) => {
    const request = page.waitForRequest('**/top-per-country/CD/all-access/2025/06/01');
    await page.goto('/permanent/CD_all-access_2025-06-01_Africa');
    await request;

    // Wait for articles to render
    await expect(page.locator('.article-card')).toHaveCount(ARTICLES.length);

    // Open the export dropdown
    await page.getByRole('button', { name: 'Export' }).click();

    // Listen for the CSV download and click Export to CSV
    const csvDownloadPromise = page.waitForEvent('download');
    await page.getByRole('menuitem', { name: 'Export to CSV' }).click();
    const csvDownload = await csvDownloadPromise;
    const csvPath = await csvDownload.path();
    const csvContent = readFileSync(csvPath, 'utf-8');
    expect(csvContent).toContain('article');
    expect(csvContent).toContain('views_ceil');
    for (const title of ARTICLES) {
        expect(csvContent).toContain(title);
    }

    // Open the export dropdown again and click Export to JSON
    await page.getByRole('button', { name: 'Export' }).click();
    const jsonDownloadPromise = page.waitForEvent('download');
    await page.getByRole('menuitem', { name: 'Export to JSON' }).click();
    const jsonDownload = await jsonDownloadPromise;
    const jsonPath = await jsonDownload.path();
    const jsonContent = readFileSync(jsonPath, 'utf-8');
    const parsed = JSON.parse(jsonContent);
    expect(parsed).toHaveLength(ARTICLES.length);
    expect(parsed[0].views_ceil).toBe(12000);
    expect(parsed[1].views_ceil).toBe(8000);
    expect(parsed[2].views_ceil).toBe(5000);
});
