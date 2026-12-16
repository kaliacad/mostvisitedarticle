import { useState, useEffect, useRef, useCallback } from 'react';
import CountryPickList from './CountryPicker';
import fetchLocation from '../../api/fetchLocation';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import DatePicker from '../../features/shared/components/DatePicker';
import { Button } from '../../shared/shadcn/button/button';
import { Label } from '../../shared/shadcn/label/label';
import { Select } from '../../shared/shadcn/select/select';
import { SelectTrigger } from '../../shared/shadcn/select/select-trigger';
import { SelectValue } from '../../shared/shadcn/select/select-value';
import { SelectContent } from '../../shared/shadcn/select/select-content';
import { SelectItem } from '../../shared/shadcn/select/select-item';

const ArticleForm = ({ onSubmit, loading, initialValues }) => {
    const [formErrors, setFormErrors] = useState({});
    const today = new Date();
    today.setDate(today.getDate() - 1);
    const yesterdayDate = today.toISOString().split('T')[0];
    const [form, setForm] = useState({
        country: initialValues?.country ?? '',
        date: initialValues?.date ?? yesterdayDate,
        access: initialValues?.access ?? 'all-access',
    });
    const { t } = useTranslation();
    const isInitialMount = useRef(true);

    useEffect(() => {
        // A permanent link already sets the country, so don't replace it with the user's location
        if (initialValues) return;

        const getLocation = async (lat, lon) => {
            try {
                const countryCode = await fetchLocation(lat, lon);

                setForm((prevForm) => ({
                    ...prevForm,
                    country: countryCode,
                }));
            } catch (error) {
                toast.error(t('form.errorLocation'), {
                    autoClose: false,
                    position: 'top-right',
                    hideProgressBar: true,
                    draggable: true,
                    progress: undefined,
                });
            }
        };

        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const { latitude, longitude } = position.coords;
                    getLocation(latitude, longitude);
                },
                () => {
                    toast.error(t('form.errorGeolocation'), {
                        autoClose: false,
                        position: 'top-right',
                        hideProgressBar: true,
                        draggable: true,
                        progress: undefined,
                    });
                },
            );
        } else {
            toast.error(t('form.geolocationNotSupported'), {
                autoClose: false,
                position: 'top-right',
                hideProgressBar: true,
                draggable: true,
                progress: undefined,
            });
        }
    }, [t, initialValues]);

    const [country, setCountry] = useState(initialValues?.country ?? 'CD');
    const [continent, setContinent] = useState(initialValues?.continent ?? 'Africa');

    // Initialize form with default country when component mounts
    useEffect(() => {
        if (!form.country && country) {
            setForm((prevForm) => ({ ...prevForm, country }));
        }
    }, [country, form.country]);

    // Auto-submit when form fields change
    useEffect(() => {
        // Skip auto-submit on initial mount to avoid duplicate calls
        if (isInitialMount.current) {
            isInitialMount.current = false;
            return;
        }

        // Only auto-submit if we have required fields and they are valid strings
        if (
            form.country &&
            typeof form.country === 'string' &&
            form.country.length > 0 &&
            form.date &&
            continent &&
            typeof continent === 'string' &&
            continent.length > 0
        ) {
            const errors = validateForm();
            if (Object.keys(errors).length === 0) {
                const [year, month, day] = form.date.split('-');
                onSubmit({ ...form, year, month, day, continent });
            }
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [form.country, form.date, form.access, continent]);

    const setField = (name, value) => setForm({ ...form, [name]: value });

    const validateForm = useCallback(() => {
        const errors = {};
        if (!form.country) errors.country = t('form.countryRequired');
        if (!form.date) errors.date = t('form.dateRequired');
        return errors;
    }, [form.country, form.date, t]);

    const handleSubmit = (e) => {
        e.preventDefault();
        const errors = validateForm();
        if (Object.keys(errors).length > 0) {
            setFormErrors(errors);
            toast.error(errors.date, {
                position: 'top-center',
                draggable: true,
                progress: undefined,
            });
        } else {
            setFormErrors({});
            const [year, month, day] = form.date.split('-');
            onSubmit({ ...form, year, month, day, continent });
        }
    };

    return (
        <form onSubmit={handleSubmit} className='flex flex-col gap-4'>
            <p className='text-sm text-muted-foreground'>{t('form.fillForm')}</p>

            <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-4'>
                <CountryPickList
                    country={country}
                    onChangeCountry={(country) => {
                        setForm({ ...form, country });
                        setCountry(country);
                    }}
                    defaultCountry={initialValues?.country ?? 'CD'}
                    continent={continent}
                    onChangeContinent={(continent) => setContinent(continent)}
                    defaultContinent='Africa'
                />
                <DatePicker
                    id='fullDate'
                    label={t('form.date')}
                    date={form.date}
                    onChange={(date) => setField('date', date)}
                    error={formErrors.date}
                />
                <div className='flex flex-col gap-2'>
                    <Label htmlFor='platform'>{t('form.platform')}</Label>
                    <Select value={form.access} onValueChange={(access) => setField('access', access)}>
                        <SelectTrigger id='platform' className='w-full'>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value='all-access'>{t('form.allAccess')}</SelectItem>
                            <SelectItem value='desktop'>{t('form.desktop')}</SelectItem>
                            <SelectItem value='mobile-app'>{t('form.mobileApp')}</SelectItem>
                            <SelectItem value='mobile-web'>{t('form.mobileWeb')}</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>
            <Button type='submit' className='self-start' disabled={loading}>
                {loading ? t('form.sending') : t('form.submit')}
            </Button>
        </form>
    );
};

export default ArticleForm;
