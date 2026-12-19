import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTopArticles } from '../api';
import ArticleCard from '../features/shared/components/ArticleCard';
import countries from '../helpers/countries';
import ListArticlesResult from '../features/shared/components/ArticleList';
import DatePicker from '../features/shared/components/DatePicker';
import ArticleCardSkeletton from '../features/shared/components/ArticleCardSkeletton';
import getTrueArticles from '../features/shared/helpers/getTrueArticles';
import Pagination from '../features/shared/components/Pagination';
import runWithLimit from '../helpers/runWithLimit';
import getCountryName from '../features/shared/helpers/getCountryName';
import ViewToggle from '../features/shared/components/ViewToggle';
import { Spinner } from '../shared/shadcn/spinner/spinner';

const africanCountries = countries.Africa;
// Enough to load quickly without flooding slow connections or the API
const MAX_CONCURRENT_COUNTRIES = 5;

const toArticles = (countryData) =>
    Array.isArray(countryData)
        ? []
        : countryData.items.flatMap((item) =>
              item.articles.map((article) => ({
                  countryCode: item.country,
                  rank: article.rank,
                  title: article.article,
                  views: article.views_ceil,
                  project: article.project,
              })),
          );

const stringifyDate = (date) => {
    const [year, month, day] = date.split('-');
    return { year, month, day };
};

// A day's top articles are only published after that day ends (in UTC), so the latest available day is yesterday
const getYesterday = () => new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString().split('T')[0];

export default function Africa() {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const [latestDate] = useState(getYesterday);
    const [date, setDate] = useState(() => stringifyDate(latestDate));
    // Articles per country code, filled in as each country answers
    const [resultsByCountry, setResultsByCountry] = useState({});
    const [failedCountries, setFailedCountries] = useState([]);
    const [countriesDone, setCountriesDone] = useState(0);
    const [view, setView] = useState('card');
    const showCard = view === 'card';
    const loading = countriesDone < africanCountries.length;

    // Keep the countries in their usual order, whatever order they answer in
    const data = useMemo(() => africanCountries.flatMap((country) => resultsByCountry[country.code] ?? []), [resultsByCountry]);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [currentArticles, setCurrentArticles] = useState([]);
    const articlesPerPage = showCard ? 12 : 18;

    const handleChange = (value) => {
        // Ignore a cleared field or a typed date that has no data yet
        if (!value || value > latestDate) return;
        setDate(stringifyDate(value));
    };

    // Load the countries a few at a time and show each one's articles as soon as it answers
    useEffect(() => {
        const controller = new AbortController();
        const isCurrent = () => !controller.signal.aborted;
        setResultsByCountry({});
        setFailedCountries([]);
        setCountriesDone(0);

        runWithLimit(
            africanCountries,
            MAX_CONCURRENT_COUNTRIES,
            async (country) => {
                try {
                    const countryData = await fetchTopArticles({ countryCode: country.code, year: date.year, month: date.month, day: date.day });
                    const articles = toArticles(countryData);
                    const trueArticles = articles.length > 0 ? await getTrueArticles(articles) : [];
                    if (isCurrent() && trueArticles.length > 0) {
                        setResultsByCountry((previous) => ({ ...previous, [country.code]: trueArticles }));
                    }
                } catch {
                    if (isCurrent()) setFailedCountries((previous) => [...previous, country.code]);
                } finally {
                    if (isCurrent()) setCountriesDone((done) => done + 1);
                }
            },
            { signal: controller.signal },
        );

        return () => controller.abort();
    }, [date]);

    // Compute total pages
    const totalPages = Math.ceil(data.length / articlesPerPage);

    // Go back to the first page for a new date or layout, but not while the list grows
    useEffect(() => {
        setCurrentPage(1);
    }, [date, articlesPerPage]);

    const failedCountryNames = new Intl.ListFormat(language, { type: 'conjunction' }).format(
        africanCountries.filter((country) => failedCountries.includes(country.code)).map((country) => getCountryName(country.code, language)),
    );

    const handlePageChange = (page, paginatedItems) => {
        setCurrentPage(page);
        setCurrentArticles(paginatedItems);
    };

    return (
        <div className='flex flex-col gap-6'>
            <div className='flex flex-wrap items-end justify-between gap-4'>
                <div className='flex flex-col gap-1'>
                    <h1 className='text-3xl font-medium tracking-tighter'>{t('topAfrica.title')}</h1>
                    <p className='text-muted-foreground'>Top Africa Article: {`${date.day}/${date.month}/${date.year}`}</p>
                </div>
                <div className='flex flex-wrap items-end gap-2'>
                    <DatePicker
                        id='date'
                        label={t('form.date')}
                        onChange={handleChange}
                        date={`${date.year}-${date.month}-${date.day}`}
                        max={latestDate}
                    />
                    <ViewToggle view={view} onChange={setView} />
                </div>
            </div>

            {loading && (
                <p role='status' data-loading-progress className='text-sm text-muted-foreground'>
                    {t('topAfrica.progress', { done: countriesDone, total: africanCountries.length })}
                </p>
            )}
            {!loading && failedCountries.length > 0 && (
                <p role='alert' data-load-status className='rounded-md bg-warning-soft px-3 py-2 text-sm text-warning'>
                    {t('topAfrica.failedCountries', { countries: failedCountryNames })}
                </p>
            )}

            {/* Placeholders until the first country's articles arrive */}
            {loading && data.length === 0 && !showCard && (
                <div className='flex justify-center py-8'>
                    <Spinner className='size-6' />
                </div>
            )}

            {loading && data.length === 0 && showCard && (
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                    {[1, 2, 3].map((e) => (
                        <ArticleCardSkeletton key={e} />
                    ))}
                </div>
            )}

            {data.length > 0 &&
                (showCard ? (
                    <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                        {currentArticles.map((article) => (
                            <ArticleCard
                                key={`${article.countryCode}-${article.title}`}
                                article={article.title}
                                rank={article.rank}
                                views_ceil={article.views}
                                countryCode={article.countryCode}
                                project={article.project}
                            />
                        ))}
                    </div>
                ) : (
                    <ListArticlesResult articlesData={currentArticles} />
                ))}
            {!loading && data.length === 0 && <p className='text-center text-muted-foreground'>{t('topAfrica.noArticles')}</p>}

            <Pagination
                items={data}
                itemsPerPage={articlesPerPage}
                onPageChange={handlePageChange}
                onCurrentChange={setCurrentPage}
                currentPage={currentPage}
                totalPages={totalPages}
                resetOnItemsChange={false}
            />
        </div>
    );
}
