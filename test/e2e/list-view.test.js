// Tests Home's list view: each row shows the article's views from the fixture (T448004 left the column empty).
// Leaves out the card view and the other columns, covered by smoke.test.js.
import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';

// From fixtures/top-per-country.json, special pages left out
const VIEWS = [
    { title: 'Kinshasa', views: '12000' },
    { title: 'Fleuve_Congo', views: '8000' },
    { title: 'Patrice_Lumumba', views: '5000' },
];

test.beforeEach(async ({ page }) => {
    await mockApi(page);
});

test("the list view shows each article's views", async ({ page }) => {
    await page.goto('/permanent/CD_all-access_2025-06-01_Africa');
    await page.getByRole('radio', { name: 'List' }).click();

    const table = page.getByRole('table');
    await expect(table).toBeVisible();
    const viewsColumn = (await table.getByRole('columnheader').allTextContents()).indexOf('Views');
    expect(viewsColumn).toBeGreaterThan(-1);

    for (const { title, views } of VIEWS) {
        const row = table.getByRole('row').filter({ has: page.getByRole('link', { name: title, exact: true }) });
        await expect(row.getByRole('cell').nth(viewsColumn)).toHaveText(views);
    }
});
