import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { fetchTopArticles } from '../api';
import ArticleCard from '../components/ArticleView/ArticleCard';
import Loading from '../components/common/loading';
import countries from '../helpers/countriesIsoCodes';
import ListArticlesResult from '../components/ArticleView/ArticleList';
import DatePicker from '../components/ArticleForm/DatePicker';
import ArticleCardSkeletton from '../components/ArticleView/ArticleCardSkeletton';
import getTrueArticles from '../helpers/getTrueArticles';
import Pagination from '../components/common/Pagination';
import runWithLimit from '../helpers/runWithLimit';
import getCountryName from '../helpers/getCountryName';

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
    const [showCard, setShowCard] = useState(true);
    const loading = countriesDone < africanCountries.length;

    // Keep the countries in their usual order, whatever order they answer in
    const data = useMemo(() => africanCountries.flatMap((country) => resultsByCountry[country.code] ?? []), [resultsByCountry]);

    // Pagination states
    const [currentPage, setCurrentPage] = useState(1);
    const [currentArticles, setCurrentArticles] = useState([]);
    const articlesPerPage = showCard ? 12 : 18;

    const handleClicked = () => {
        setShowCard(!showCard);
    };

    const handleChange = (e) => {
        const value = e.target.value;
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
        <main>
            <div className='p-4 african'>
                <h1 className='mb-4 text-2xl font-bold text-center text-white'>Top Wikimedia Articles in Africa</h1>

                <div className='flex flex-wrap items-center justify-center gap-5 my-3'>
                    <button onClick={handleClicked} className='px-4 py-2 text-white bg-blue-500 rounded-sm'>
                        Articles List/Article Gallery
                    </button>
                    <DatePicker onChange={handleChange} date={`${date.year}-${date.month}-${date.day}`} max={latestDate} />
                    <h1 className='text-white'>Top Africa Article: {`${date.day}/${date.month}/${date.year}`}</h1>
                </div>

                {loading && (
                    <p role='status' data-loading-progress className='text-center text-white'>
                        {t('topAfrica.progress', { done: countriesDone, total: africanCountries.length })}
                    </p>
                )}
                {!loading && failedCountries.length > 0 && (
                    <p role='alert' data-load-status className='text-center text-yellow-200'>
                        {t('topAfrica.failedCountries', { countries: failedCountryNames })}
                    </p>
                )}

                {/* Placeholders until the first country's articles arrive */}
                {loading && data.length === 0 && !showCard && (
                    <div className='flex flex-wrap items-center justify-center pt-[2rem] max-md:flex-col'>
                        <Loading />
                    </div>
                )}

                {loading && data.length === 0 && showCard && (
                    <div>
                        <ul className='flex flex-wrap items-center justify-center pt-[2rem] max-md:flex-col'>
                            {[1, 2, 3].map((e, i) => (
                                <div className='w-1/3 p-8  max-md:w-[90vw]' key={i}>
                                    <ArticleCardSkeletton element={e} />
                                </div>
                            ))}
                        </ul>
                    </div>
                )}

                {data.length > 0 &&
                    (showCard ? (
                        <div className='flex flex-wrap justify-center gap-4 my-9'>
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
                        <div className='flex flex-col items-center justify-center'>
                            <ListArticlesResult articlesData={currentArticles} />
                        </div>
                    ))}
                {!loading && data.length === 0 && (
                    <div className='flex justify-center w-full mb-3 text-white'>
                        <p>No Article Post</p>
                    </div>
                )}

                <div className='flex items-center justify-center gap-4 my-5 mb-12'>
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
            </div>
        </main>
    );
}
