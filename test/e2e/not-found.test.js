// Tests that unknown addresses show the not-found page and that its button leads to Home.
// Leaves out the page's translations and the Home form itself, which smoke.test.js covers.
import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
    await mockApi(page);
});

// A top-level address and a nested one under an existing page
for (const address of ['/this-page-does-not-exist', '/top-africa/unknown/page']) {
    test(`${address} shows the not-found page with a way home`, async ({ page }) => {
        await page.goto(address);

        await expect(page.getByRole('heading', { level: 1, name: '404 - Page not found' })).toBeVisible();

        await page.getByRole('button', { name: 'Go to home' }).click();

        await expect(page).toHaveURL('/');
        await expect(page.getByRole('heading', { level: 1, name: 'Most Visited Articles' })).toBeVisible();
        await expect(page.getByRole('heading', { name: '404 - Page not found' })).toHaveCount(0);
    });
}
