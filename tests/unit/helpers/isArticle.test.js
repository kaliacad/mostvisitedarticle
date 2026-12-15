import { describe, it, expect } from 'vitest';
import isArticle from '../../../src/helpers/isArticle';

const wikiInfo = {
    mainpage: 'Main_Page',
    namespaces: ['Talk', 'User_talk'],
};

describe('isArticle', () => {
    it('returns true for a regular article title', () => {
        expect(isArticle('Albert_Einstein', wikiInfo)).toBe(true);
    });

    it('skips the main page of the wiki', () => {
        expect(isArticle('Main_Page', wikiInfo)).toBe(false);
    });

    it.each(['-', '404.php', 'XHamster'])('skips the hardcoded title "%s"', (title) => {
        expect(isArticle(title, wikiInfo)).toBe(false);
    });

    it.each(['Special:Search', 'Wikipedia:About', 'Media:Example.jpg'])('skips the built-in prefix in "%s"', (title) => {
        expect(isArticle(title, wikiInfo)).toBe(false);
    });

    it.each(['Talk:Paris', 'User_talk:Example'])('skips the wiki namespace prefix in "%s"', (title) => {
        expect(isArticle(title, wikiInfo)).toBe(false);
    });

    it('keeps a title that only contains a namespace name without the colon', () => {
        expect(isArticle('Talk_show', wikiInfo)).toBe(true);
    });

    it('keeps a title with a colon that is not a known namespace', () => {
        expect(isArticle('Star_Wars:_Episode_IV', wikiInfo)).toBe(true);
    });

    // getWikiInfo returns this fallback when the siteinfo request fails.
    it('still applies the built-in prefixes when wikiInfo is the fallback', () => {
        const fallback = { mainpage: '', namespaces: [] };
        expect(isArticle('Special:Search', fallback)).toBe(false);
        expect(isArticle('Paris', fallback)).toBe(true);
    });
});
