/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import countries from '../../helpers/countriesIsoCodes';
import getCountryName from '../../helpers/getCountryName';
import { Menu } from '../common/Menu';
import { useTranslation } from 'react-i18next';

export default function CountryPickList({ country, onChangeCountry, defaultCountry, continent, onChangeContinent, defaultContinent }) {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const optionsFor = (continent) =>
        (countries[continent] || [])
            .map((country) => ({ value: country.code, label: getCountryName(country.code, language) }))
            .sort((a, b) => a.label.localeCompare(b.label, language));
    const countryOptions = optionsFor(continent ?? defaultContinent);

    // Set the default country when the Component is mounted
    useEffect(() => {
        if (defaultCountry) {
            onChangeCountry(defaultCountry);
        }
    }, [defaultCountry]);

    const handleChangeCountry = (country) => {
        onChangeCountry(country);
    };

    const handleChangeContinent = (continent) => {
        onChangeContinent(continent);
        onChangeCountry(optionsFor(continent)[0]?.value ?? defaultCountry);
    };

    return (
        <div className='country_select flex max-md:flex-col'>
            <Menu
                label={t('form.continent')}
                className='continent'
                data={Object.keys(countries).map((el) => ({ value: el, label: el }))}
                value={continent}
                onChange={handleChangeContinent}
                defaultValue={defaultContinent}
            />

            <Menu
                label={t('form.country')}
                className='country'
                data={countryOptions}
                value={country}
                onChange={handleChangeCountry}
                defaultValue={defaultCountry}
            />
        </div>
    );
}
