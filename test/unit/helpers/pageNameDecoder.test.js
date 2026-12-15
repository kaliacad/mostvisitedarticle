import { describe, it, expect } from 'vitest';
import pageNameDecoder from '../../../src/helpers/pageNameDecoder';

describe('pageNameDecoder', () => {
    it('replaces every underscore in a title with several underscores', () => {
        expect(pageNameDecoder('List_of_highest_mountains_on_Earth')).toBe('List of highest mountains on Earth');
    });

    it('replaces consecutive underscores one by one', () => {
        expect(pageNameDecoder('A__B')).toBe('A  B');
    });

    it('returns a title without underscores unchanged', () => {
        expect(pageNameDecoder('Paris')).toBe('Paris');
    });

    it('keeps the namespace prefix', () => {
        expect(pageNameDecoder('User_talk:Example_user')).toBe('User talk:Example user');
    });

    it('returns an empty string unchanged', () => {
        expect(pageNameDecoder('')).toBe('');
    });

    it('returns "N/A" for null', () => {
        expect(pageNameDecoder(null)).toBe('N/A');
    });

    it('returns "N/A" for undefined', () => {
        expect(pageNameDecoder(undefined)).toBe('N/A');
    });
});
