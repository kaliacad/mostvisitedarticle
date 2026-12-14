import { describe, it, expect } from 'vitest';
import getPageURL from '../../../src/helpers/getPageUrl';

describe('getPageURL', () => {
    it('builds the wiki URL from the project and the title', () => {
        expect(getPageURL('List_of_highest_mountains_on_Earth', 'en.wikipedia')).toBe(
            'https://en.wikipedia.org/wiki/List_of_highest_mountains_on_Earth',
        );
    });

    it('encodes the colon of a namespace prefix', () => {
        expect(getPageURL('Talk:Paris', 'en.wikipedia')).toBe('https://en.wikipedia.org/wiki/Talk%3AParis');
    });

    it('encodes non-ASCII characters', () => {
        expect(getPageURL('Kinshasa_(ville)_é', 'fr.wikipedia')).toBe('https://fr.wikipedia.org/wiki/Kinshasa_(ville)_%C3%A9');
    });

    it('encodes characters that would break the URL', () => {
        expect(getPageURL('AC/DC?&#', 'en.wikipedia')).toBe('https://en.wikipedia.org/wiki/AC%2FDC%3F%26%23');
    });
});
