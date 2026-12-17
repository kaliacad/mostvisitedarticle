// Tests parsePermanentLink: reading a shared Home link into the country, platform, date and continent, and refusing malformed links.
// Leaves out how HomePage and ArticleForm use the values, which test/e2e/permanent-link.test.js covers.
import { describe, it, expect } from 'vitest';
import parsePermanentLink from '../../../../../src/features/top-articles/helpers/parsePermanentLink';

describe('parsePermanentLink', () => {
    it('reads every value of a valid link', () => {
        expect(parsePermanentLink('CD_all-access_2025-06-01_Africa')).toEqual({
            country: 'CD',
            access: 'all-access',
            date: '2025-06-01',
            continent: 'Africa',
        });
    });

    it('reads the country', () => {
        expect(parsePermanentLink('KE_all-access_2025-06-01_Africa').country).toBe('KE');
    });

    it('reads each platform', () => {
        for (const access of ['all-access', 'desktop', 'mobile-web', 'mobile-app']) {
            expect(parsePermanentLink(`CD_${access}_2025-06-01_Africa`).access).toBe(access);
        }
    });

    it('reads the date', () => {
        expect(parsePermanentLink('CD_all-access_2024-12-31_Africa').date).toBe('2024-12-31');
    });

    it('reads the continent', () => {
        expect(parsePermanentLink('FR_all-access_2025-06-01_Europe').continent).toBe('Europe');
    });

    it('returns null when there is no link', () => {
        expect(parsePermanentLink(undefined)).toBeNull();
        expect(parsePermanentLink('')).toBeNull();
    });

    it('returns null when a part is missing', () => {
        expect(parsePermanentLink('_all-access_2025-06-01_Africa')).toBeNull();
        expect(parsePermanentLink('CD__2025-06-01_Africa')).toBeNull();
        expect(parsePermanentLink('CD_all-access__Africa')).toBeNull();
        expect(parsePermanentLink('CD_all-access_2025-06-01')).toBeNull();
        expect(parsePermanentLink('CD_all-access_2025-06-01_')).toBeNull();
    });

    it('returns null when the date is not YYYY-MM-DD', () => {
        expect(parsePermanentLink('CD_all-access_01-06-2025_Africa')).toBeNull();
        expect(parsePermanentLink('CD_all-access_2025-6-1_Africa')).toBeNull();
        expect(parsePermanentLink('CD_all-access_yesterday_Africa')).toBeNull();
    });

    it('returns null when the link has no separators', () => {
        expect(parsePermanentLink('CD-all-access-2025-06-01-Africa')).toBeNull();
    });
});
