// Tests that each Page Views option changes the next request to the per-article API.
// Leaves out the graph itself (smoke.test.js) and the search for articles.
import { test } from '@playwright/test';
import { mockApi } from './mockApi';

const OPTIONS = { project: 'fr.wikipedia.org', platform: 'all-access', agent: 'user', granularity: 'daily', start: '20250601', end: '20250630' };

const perArticle = (changed) => {
    const { project, platform, agent, granularity, start, end } = { ...OPTIONS, ...changed };
    return `https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/${project}/${platform}/${agent}/Kinshasa/${granularity}/${start}/${end}`;
};

test.beforeEach(async ({ page }) => {
    await mockApi(page);
    const firstRequest = page.waitForRequest(perArticle());
    await page.goto('/page-views?pages=Kinshasa&project=fr.wikipedia.org&platform=all-access&agent=user&period=Daily&start=20250601&end=20250630');
    await firstRequest;
});

const choose = async (page, field, option) => {
    await page.getByRole('combobox', { name: field }).click();
    await page.getByRole('option', { name: option }).click();
};

test('changing the project requests the views from that project', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ project: 'en.wikipedia.org' }));
    await page.getByLabel('Project').fill('en.wikipedia.org');
    await request;
});

test('choosing Monthly requests monthly views', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ granularity: 'monthly' }));
    await choose(page, 'Date', 'Monthly');
    await request;
});

test('choosing a platform requests the views from that platform', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ platform: 'mobile-web' }));
    await choose(page, 'Platform', 'Mobile Web');
    await request;
});

test('choosing an agent requests the views from that agent', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ agent: 'automated' }));
    await choose(page, 'Agent', 'Bot');
    await request;
});

test('picking a start date requests the views from that day', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ start: '20250610' }));
    await page.getByRole('button', { name: 'Start' }).click();
    await page.getByRole('button', { name: /June 10th, 2025/ }).click();
    await request;
});

test('picking an end date requests the views up to that day', async ({ page }) => {
    const request = page.waitForRequest(perArticle({ end: '20250620' }));
    await page.getByRole('button', { name: 'End' }).click();
    await page.getByRole('button', { name: /June 20th, 2025/ }).click();
    await request;
});
