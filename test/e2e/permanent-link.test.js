// Tests that Home's Permanent Link, once copied and opened, brings back the same form and results.
// Leaves out the parsing of malformed links (unit tests of parsePermanentLink) and the export buttons (export.test.js).
import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';

// Titles from fixtures/top-per-country.json, as the cards display them
const ARTICLES = ['Kinshasa', 'Fleuve Congo', 'Patrice Lumumba'];

const choose = async (page, field, option) => {
    await page.getByRole('combobox', { name: field }).click();
    await page.getByRole('option', { name: option, exact: true }).click();
};

const expectSameSearch = async (page) => {
    await expect(page.getByRole('combobox', { name: 'Country' })).toHaveText('Kenya');
    await expect(page.getByRole('combobox', { name: 'Platform' })).toHaveText('Mobile Web');
    await expect(page.getByRole('button', { name: 'Date' })).toHaveText('Jun 1, 2025');
    await expect(page.locator('.article-title')).toHaveText(ARTICLES);
};

test('a copied permanent link reopens the same country, platform, date and results', async ({ page, context }) => {
    // Only Kenya gets articles, so the results prove the link kept the chosen country
    await mockApi(page, { country: 'KE' });
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await page.goto('/');

    await choose(page, 'Country', 'Kenya');
    await choose(page, 'Platform', 'Mobile Web');
    const request = page.waitForRequest('**/top-per-country/KE/mobile-web/2025/06/01');
    await page.getByRole('button', { name: 'Date' }).click();
    const calendar = page.getByRole('dialog');
    await calendar.getByRole('combobox', { name: 'Choose the Year' }).selectOption('2025');
    await calendar.getByRole('combobox', { name: 'Choose the Month' }).selectOption({ label: 'Jun' });
    await calendar.getByRole('button', { name: 'Sunday, June 1st, 2025' }).click();
    await request;
    await expectSameSearch(page);

    await page.getByRole('button', { name: 'Permanent Link' }).click();
    await expect(page.getByText('Link copied to clipboard!')).toBeVisible();
    const link = await page.evaluate(() => navigator.clipboard.readText());
    expect(new URL(link).pathname).toBe('/permanent/KE_mobile-web_2025-06-01_Africa');

    const reopened = page.waitForRequest('**/top-per-country/KE/mobile-web/2025/06/01');
    await page.goto(link);
    await reopened;
    await expectSameSearch(page);
});
