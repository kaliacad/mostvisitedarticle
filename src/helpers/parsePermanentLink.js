/**
 * Reads the form values from a permanent link id such as "CD_all-access_2025-06-01_Africa".
 *
 * @param {string} [id] - The part of the URL after /permanent/.
 * @returns {{ country: string, access: string, date: string, continent: string } | null} The values, or null if the id is missing or malformed.
 */
const parsePermanentLink = (id) => {
    if (!id) return null;

    const [country, access, date, continent] = id.split('_');
    if (!country || !access || !/^\d{4}-\d{2}-\d{2}$/.test(date ?? '') || !continent) return null;

    return { country, access, date, continent };
};

export default parsePermanentLink;
