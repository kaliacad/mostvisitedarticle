// Tests that the language picker translates the page and that Arabic turns it right-to-left.
// Leaves out each language's full translations and the calendar's own locale, which smoke.test.js covers.
import { test, expect } from '@playwright/test';
import { mockApi } from './mockApi';

test.beforeEach(async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
});

// With the keyboard, because the featured images' error toast, which the mocks trigger, covers the picker
const chooseLanguage = async (page, name) => {
    await page.getByRole('combobox', { name: 'Language' }).press('Enter');
    await page.getByRole('option', { name }).press('Enter');
};

test('choosing Français translates the page', async ({ page }) => {
    await expect(page.getByRole('heading', { level: 1, name: 'Most Visited Articles' })).toBeVisible();

    await chooseLanguage(page, 'Français');

    await expect(page.getByRole('heading', { level: 1, name: 'Articles les Plus Visités' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Top Afrique' })).toBeVisible();
    await expect(page.getByRole('link', { name: 'Vues de Pages' })).toBeVisible();
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');
});

test('choosing العربية turns the page right-to-left', async ({ page }) => {
    await expect(page.locator('html')).toHaveAttribute('dir', 'ltr');

    await chooseLanguage(page, 'العربية');

    await expect(page.locator('html')).toHaveAttribute('dir', 'rtl');
    await expect(page.locator('html')).toHaveAttribute('lang', 'ar');
    await expect(page.getByRole('heading', { level: 1, name: 'المقالات الأكثر زيارة' })).toBeVisible();
});
