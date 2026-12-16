import { useCallback, useEffect, useState } from 'react';
import Papa from 'papaparse';
import ArticleForm from '../components/ArticleForm/ArticleForm';
import ArticleCard from '../features/shared/components/ArticleCard';
import fetchArticles from '../helpers/fetchdata';
import Pagination from '../features/shared/components/Pagination';
import SearchBar from '../components/common/SearchBar';
import { toast } from 'react-toastify';
import ArticleCardSkeletton from '../features/shared/components/ArticleCardSkeletton';
import getTrueArticles from '../features/shared/helpers/getTrueArticles';
import getCountryName from '../features/shared/helpers/getCountryName';
import ListArticlesResult from '../features/shared/components/ArticleList';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import parsePermanentLink from '../helpers/parsePermanentLink';
import { ChevronDown, Download, Link } from 'lucide-react';
import ViewToggle from '../features/shared/components/ViewToggle';
import { Button } from '../shared/shadcn/button/button';
import { DropdownMenu } from '../shared/shadcn/dropdown-menu/dropdown-menu';
import { DropdownMenuTrigger } from '../shared/shadcn/dropdown-menu/dropdown-menu-trigger';
import { DropdownMenuContent } from '../shared/shadcn/dropdown-menu/dropdown-menu-content';
import { DropdownMenuItem } from '../shared/shadcn/dropdown-menu/dropdown-menu-item';

function App() {
    const { t, i18n } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [articles, setArticles] = useState([]);
    const [theUrl] = useState(window.location.origin + '/');
    const [newUrl, setNewUrl] = useState('');
    const [paginatedItems, setPaginatedItems] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);
    const itemsPerPage = 10;
    const { id: permanentId } = useParams();
    const [linkValues] = useState(() => parsePermanentLink(permanentId));
    const [filteredArticles, setFilteredArticles] = useState(articles);

    const [view, setView] = useState('card');
    const handlePageChange = useCallback((currentPage, paginatedItems) => {
        setPaginatedItems(paginatedItems);
    }, []);
    const handleCurrentPage = useCallback((page) => {
        setCurrentPage(page);
    }, []);

    const handleSubmit = useCallback(
        async (formData) => {
            setLoading(true);

            try {
                const response = await fetchArticles({ ...formData });

                if (response && response.data && response.data.items && response.data.items.length > 0) {
                    const trueArticles = await getTrueArticles(
                        response.data.items[0].articles.map((art) => {
                            return {
                                ...art,
                                title: art.article,
                                country: getCountryName(response.data.items[0].country),
                                countryCode: response.data.items[0].country,
                            };
                        }),
                    );
                    setArticles(trueArticles);
                    setNewUrl(theUrl + 'permanent/' + formData.country + '_' + formData.access + '_' + formData.date + '_' + formData.continent);
                } else {
                    setArticles([]);
                }
            } catch (error) {
                const isNotFound = error.response?.status === 404;
                if (isNotFound) {
                    toast.info(t('common.noResultsForFilters'), {
                        autoClose: 5000,
                        position: 'bottom-center',
                        hideProgressBar: true,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: 'light',
                    });
                } else if (typeof error === 'string') {
                    toast.error(error, {
                        autoClose: 1000,
                        position: 'bottom-center',
                        hideProgressBar: true,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: 'light',
                    });
                } else if (error.code === 'ECONNABORTED') {
                    toast.error(t('common.requestTimeout'), {
                        autoClose: false,
                        position: 'bottom-center',
                        hideProgressBar: true,
                        closeOnClick: true,
                        pauseOnHover: true,
                    });
                } else {
                    toast.error(t('common.somethingWentWrong'), {
                        autoClose: 5000,
                        position: 'bottom-center',
                        hideProgressBar: true,
                        closeOnClick: true,
                        pauseOnHover: true,
                        draggable: true,
                        progress: undefined,
                        theme: 'light',
                    });
                }
                setArticles([]);
            } finally {
                setLoading(false);
            }
        },
        [theUrl, t],
    );

    // Load the permanent link's results once. The form starts with the same values, so it does not submit again.
    useEffect(() => {
        if (linkValues) {
            const [year, month, day] = linkValues.date.split('-');
            handleSubmit({ ...linkValues, year, month, day });
        }
    }, [linkValues, handleSubmit]);

    async function handleCopyUrl() {
        await navigator.clipboard.writeText(newUrl).then(() =>
            toast.success(t('common.linkCopied'), {
                position: 'top-center',
                hideProgressBar: true,
                closeOnClick: true,
                pauseOnHover: true,
                draggable: true,
                progress: undefined,
                theme: 'dark',
            }),
        );
    }

    const exportToCSV = () => {
        const csv = Papa.unparse(
            articles.map(({ article, project, rank, views_ceil, country }) => ({
                article,
                project,
                rank,
                views_ceil,
                country,
            })),
        );

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', 'top_visited_articles.csv');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    const exportToJSON = () => {
        const json = JSON.stringify(articles, null, 2);
        const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.href = url;
        link.setAttribute('download', 'top_visited_articles.json');
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };

    useEffect(() => {
        setFilteredArticles(articles);
        setCurrentPage(1); // Reset to first page when articles change
    }, [articles]);

    return (
        <div className='flex flex-col gap-8'>
            <section className='flex flex-col gap-6'>
                <div className='flex flex-col gap-1'>
                    <h1 className='text-3xl font-medium tracking-tighter'>{t('home.title')}</h1>
                    <p className='text-muted-foreground'>{t('home.description')}</p>
                </div>
                <ArticleForm onSubmit={handleSubmit} loading={loading} initialValues={linkValues} />
            </section>

            {loading && (
                <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                    {[1, 2, 3].map((e) => (
                        <ArticleCardSkeletton key={e} />
                    ))}
                </div>
            )}

            {articles.length > 0 && (
                <div className='flex flex-wrap items-center justify-between gap-3'>
                    <div className='flex flex-wrap items-center gap-2'>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button variant='outline'>
                                    <Download />
                                    {t('common.export')}
                                    <ChevronDown />
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align='start'>
                                <DropdownMenuItem onSelect={exportToCSV}>{t('common.exportToCSV')}</DropdownMenuItem>
                                <DropdownMenuItem onSelect={exportToJSON}>{t('common.exportToJSON')}</DropdownMenuItem>
                            </DropdownMenuContent>
                        </DropdownMenu>
                        <Button variant='outline' onClick={handleCopyUrl}>
                            <Link />
                            {t('common.permanentLink')}
                        </Button>
                        <ViewToggle view={view} onChange={setView} />
                    </div>
                    <SearchBar articles={articles} setFilteredArticles={setFilteredArticles} />
                </div>
            )}

            {filteredArticles && filteredArticles?.length > 0 ? (
                <div className='flex flex-col gap-6'>
                    {view == 'card' && paginatedItems?.length > 0 && (
                        <div className='grid gap-4 sm:grid-cols-2 lg:grid-cols-3'>
                            {paginatedItems.map(({ article, project, rank, views_ceil, country, countryCode }) => (
                                <ArticleCard
                                    key={article}
                                    article={article}
                                    project={project}
                                    rank={rank}
                                    views_ceil={views_ceil}
                                    country={country}
                                    countryCode={countryCode}
                                    language={i18n.resolvedLanguage || i18n.language}
                                />
                            ))}
                        </div>
                    )}

                    {view == 'list' && paginatedItems?.length > 0 && <ListArticlesResult articlesData={paginatedItems} />}

                    <Pagination
                        onCurrentChange={handleCurrentPage}
                        totalPages={Math.ceil(filteredArticles.length / itemsPerPage)}
                        currentPage={currentPage}
                        items={filteredArticles}
                        itemsPerPage={itemsPerPage}
                        onPageChange={handlePageChange}
                    />
                </div>
            ) : (
                !loading && <p className='text-center text-muted-foreground'>{t('common.noData')}</p>
            )}
        </div>
    );
}
export default App;
