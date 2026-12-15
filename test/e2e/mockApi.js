import { readFileSync } from 'node:fs';

const fixture = (name) => JSON.parse(readFileSync(new URL(`./fixtures/${name}.json`, import.meta.url), 'utf8'));

const json = (route, body, status = 200) => route.fulfill({ status, contentType: 'application/json', body: JSON.stringify(body) });

/**
 * Mocks every request the app makes outside localhost, so tests are fast and don't depend on the network.
 * Top articles are only returned for the given country; other countries get a 404, like days without data.
 *
 * @param {import('@playwright/test').Page} page
 * @param {{ country?: string }} [options]
 */
export async function mockApi(page, { country = 'CD' } = {}) {
    // Registered first so it only catches what the routes below don't handle (Playwright tries the last route first)
    await page.route(/^https?:\/\/(?!localhost[:/])/, (route) => route.abort());

    await page.route('https://wikimedia.org/api/rest_v1/metrics/pageviews/top-per-country/**', (route) => {
        const requestedCountry = new URL(route.request().url()).pathname.split('/')[6];
        return requestedCountry === country ? json(route, fixture('top-per-country')) : json(route, { title: 'Not found' }, 404);
    });

    await page.route('https://wikimedia.org/api/rest_v1/metrics/pageviews/per-article/**', (route) => json(route, fixture('pageviews-per-article')));

    // Article summaries shown on the cards
    await page.route(/\.org\/api\/rest_v1\/page\/summary\//, (route) => json(route, { description: 'Mocked description' }));

    // MediaWiki Action API (site info, images, editors, search suggestions, featured background images)
    await page.route(/\/w\/api\.php/, (route) => {
        const params = new URL(route.request().url()).searchParams;
        const title = params.get('titles') ?? '';

        if (params.get('action') === 'opensearch') return json(route, fixture('opensearch'));
        if (params.get('meta') === 'siteinfo') return json(route, fixture('siteinfo'));
        if (params.get('prop') === 'pageimages') return json(route, { query: { pages: [{ title }] } });
        if (params.get('prop') === 'contributors') return json(route, { query: { pages: [{ title, contributors: [{ name: 'Editor' }] }] } });
        // Anything else, such as the featured background images, gets an empty result
        return json(route, { query: { pages: {} } });
    });
}
