import axios from 'axios';

const fetchLocation = async (lat, lon) => {
    const response = await axios.get('https://api.bigdatacloud.net/data/reverse-geocode-client', {
        params: {
            latitude: lat,
            longitude: lon,
            localityLanguage: 'en',
        },
    });

    const { countryCode, continent } = response.data;
    if (!countryCode) {
        throw new Error('Location lookup did not return a country code.');
    }

    const normalizedContinent = ['North America', 'South America'].includes(continent) ? 'America' : continent;
    return { countryCode: countryCode.toUpperCase(), continent: normalizedContinent };
};

export default fetchLocation;
