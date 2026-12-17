import getCountryName from '../../shared/helpers/getCountryName';

const toArticles = ({ country, articles }) =>
    articles.map((art) => ({
        ...art,
        title: art.article,
        country: getCountryName(country),
        countryCode: country,
    }));

export default toArticles;
