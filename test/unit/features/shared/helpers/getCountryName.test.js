// Tests getCountryName: names in several languages and the fallbacks for unknown codes and languages.
// Leaves out the components that show the names, such as CountryPicker and ArticleCard.
import { afterEach, describe, it, expect, vi } from 'vitest';
import getCountryName from '../../../../../src/features/shared/helpers/getCountryName';

describe('getCountryName', () => {
    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it.each([
        ['en', 'KE', 'Kenya'],
        ['fr', 'DE', 'Allemagne'],
        ['ar', 'EG', 'مصر'],
        ['zh', 'NG', '尼日利亚'],
    ])('gives the name in the selected language (%s, %s)', (language, code, name) => {
        expect(getCountryName(code, language)).toBe(name);
    });

    it('uses English when no language is given', () => {
        expect(getCountryName('KE')).toBe('Kenya');
    });

    it('returns an unknown code unchanged', () => {
        expect(getCountryName('XX', 'en')).toBe('XX');
    });

    it('returns an invalid code unchanged instead of throwing', () => {
        expect(getCountryName('Atlantis', 'en')).toBe('Atlantis');
    });

    it('falls back to the English name from the country list for an invalid language', () => {
        expect(getCountryName('CD', 'not a language')).toBe('Democratic Republic of the Congo');
    });

    it('falls back to the English name from the country list when the browser has no Intl.DisplayNames', () => {
        vi.stubGlobal('Intl', { ...Intl, DisplayNames: undefined });
        expect(getCountryName('CD', 'fr')).toBe('Democratic Republic of the Congo');
    });

    it('returns an empty code as it is', () => {
        expect(getCountryName(undefined)).toBeUndefined();
    });
});
