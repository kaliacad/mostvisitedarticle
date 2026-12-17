/* eslint-disable react-hooks/exhaustive-deps */
import { useEffect } from 'react';
import countries from '../../../helpers/countries';
import getCountryName from '../../shared/helpers/getCountryName';
import { useTranslation } from 'react-i18next';
import { Label } from '../../../shared/shadcn/label/label';
import { Select } from '../../../shared/shadcn/select/select';
import { SelectTrigger } from '../../../shared/shadcn/select/select-trigger';
import { SelectValue } from '../../../shared/shadcn/select/select-value';
import { SelectContent } from '../../../shared/shadcn/select/select-content';
import { SelectItem } from '../../../shared/shadcn/select/select-item';

function Field({ id, label, value, options, onChange }) {
    return (
        <div className='flex flex-col gap-2'>
            <Label htmlFor={id}>{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className='w-full'>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map((option) => (
                        <SelectItem key={option.value} value={option.value}>
                            {option.label}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

export default function CountryPicker({ country, onChangeCountry, defaultCountry, continent, onChangeContinent, defaultContinent }) {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const countryOptions = (countries[continent ?? defaultContinent] || [])
        .map((country) => ({ value: country.code, label: getCountryName(country.code, language) }))
        .sort((a, b) => a.label.localeCompare(b.label, language));
    // A country outside the continent shows the continent's first country, as the old native select did
    const shownCountry = countryOptions.some((option) => option.value === country) ? country : countryOptions[0]?.value;

    // Set the default country when the Component is mounted
    useEffect(() => {
        if (defaultCountry) {
            onChangeCountry(defaultCountry);
        }
    }, [defaultCountry]);

    // Update the country when the continent changes
    useEffect(() => {
        onChangeCountry(shownCountry);
    }, [continent]);

    return (
        <>
            <Field
                id='continent'
                label={t('form.continent')}
                value={continent ?? defaultContinent}
                options={Object.keys(countries).map((el) => ({ value: el, label: el }))}
                onChange={onChangeContinent}
            />
            <Field id='country' label={t('form.country')} value={shownCountry} options={countryOptions} onChange={onChangeCountry} />
        </>
    );
}
