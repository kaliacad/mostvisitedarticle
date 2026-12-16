// Tests getTrueArticles: it removes special pages and the main page and keeps articles, using each wiki's site info.
// Leaves out isArticle's own rules, which isArticle.test.js covers. The site-info request is mocked, so no real API is called.
import { beforeEach, describe, it, expect, vi } from 'vitest';
import axios from 'axios';
import getTrueArticles from '../../../../../src/features/shared/helpers/getTrueArticles';

vi.mock('axios');

const siteInfo = (mainpage, namespaces) => ({
    data: {
        query: {
            general: { mainpage },
            namespaces: Object.fromEntries(namespaces.map(([id, name]) => [id, { id, '*': name }])),
        },
    },
});

const SITE_INFO = {
    'en.wikipedia': siteInfo('Main Page', [
        [-1, 'Special'],
        [0, ''],
        [1, 'Talk'],
        [2, 'User'],
    ]),
    'de.wikipedia': siteInfo('Wikipedia:Hauptseite', [[-1, 'Spezial']]),
    'fr.wikipedia': siteInfo('Wikipédia:Accueil principal', [
        [-1, 'Spécial'],
        [0, ''],
        [2, 'Utilisateur'],
    ]),
};

const titles = (articles) => articles.map((article) => article.title);

describe('getTrueArticles', () => {
    beforeEach(() => {
        axios.get.mockReset();
        axios.get.mockImplementation(async (url) => {
            const project = new URL(url).hostname.replace(/\.org$/, '');
            if (!SITE_INFO[project]) throw new Error('Network error');
            return SITE_INFO[project];
        });
    });

    it('removes special pages and the main page and keeps articles, in order', async () => {
        const articles = [
            { title: 'Main_Page', project: 'en.wikipedia' },
            { title: 'Albert_Einstein', project: 'en.wikipedia' },
            { title: 'Special:Search', project: 'en.wikipedia' },
            { title: 'User:Example', project: 'en.wikipedia' },
            { title: 'Paris', project: 'en.wikipedia' },
        ];

        expect(titles(await getTrueArticles(articles))).toEqual(['Albert_Einstein', 'Paris']);
    });

    it("uses each article's own wiki for its main page and namespaces", async () => {
        const articles = [
            { title: 'Wikipédia:Accueil_principal', project: 'fr.wikipedia' },
            { title: 'Spécial:Recherche', project: 'fr.wikipedia' },
            { title: 'Utilisateur:Exemple', project: 'fr.wikipedia' },
            { title: 'Kinshasa', project: 'fr.wikipedia' },
            { title: 'Main_Page', project: 'en.wikipedia' },
            { title: 'Lagos', project: 'en.wikipedia' },
        ];

        expect(titles(await getTrueArticles(articles))).toEqual(['Kinshasa', 'Lagos']);
    });

    it('keeps the fields of the kept articles', async () => {
        const [article] = await getTrueArticles([{ title: 'Paris', project: 'en.wikipedia', views_ceil: 1200, rank: 1 }]);

        expect(article).toMatchObject({ title: 'Paris', project: 'en.wikipedia', views_ceil: 1200, rank: 1 });
    });

    // Site info is cached per wiki, so this test uses a wiki no other test loads
    it('asks the site info of the right wiki', async () => {
        await getTrueArticles([{ title: 'Paris', project: 'de.wikipedia' }]);

        expect(axios.get).toHaveBeenCalledWith(
            'https://de.wikipedia.org/w/api.php',
            expect.objectContaining({ params: expect.objectContaining({ meta: 'siteinfo' }) }),
        );
    });

    it('still removes special pages when the site info cannot be loaded', async () => {
        const articles = [
            { title: 'Special:Search', project: 'sw.wikipedia' },
            { title: 'Nairobi', project: 'sw.wikipedia' },
        ];

        expect(titles(await getTrueArticles(articles))).toEqual(['Nairobi']);
    });

    it('returns an empty list for an empty list', async () => {
        expect(await getTrueArticles([])).toEqual([]);
    });
});
