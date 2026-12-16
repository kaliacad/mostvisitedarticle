import countries from '../../../helpers/countries';

const countryNamesByCode = Object.values(countries)
    .flat()
    .reduce((names, country) => {
        names[country.code] = country.name;
        return names;
    }, {});

export default function getCountryName(code, language = 'en') {
    const fallbackName = countryNamesByCode[code] || code;

    if (!code || typeof Intl.DisplayNames !== 'function') return fallbackName;

    try {
        const localizedName = new Intl.DisplayNames([language], { type: 'region' }).of(code);
        return localizedName && localizedName !== code ? localizedName : fallbackName;
    } catch {
        return fallbackName;
    }
}
