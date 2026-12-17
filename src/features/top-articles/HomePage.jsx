import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams } from 'react-router-dom';
import ArticleForm from './components/ArticleForm';
import ArticleResults from './components/ArticleResults';
import ExportMenu from './components/ExportMenu';
import PermanentLinkButton from './components/PermanentLinkButton';
import SearchBar from './components/SearchBar';
import useTopArticles from './hooks/useTopArticles';
import parsePermanentLink from './helpers/parsePermanentLink';
import ArticleCardSkeletton from '../shared/components/ArticleCardSkeletton';
import ViewToggle from '../shared/components/ViewToggle';

const HomePage = () => {
    const { t } = useTranslation();
    const { id: permanentId } = useParams();
    const [linkValues] = useState(() => parsePermanentLink(permanentId));
    const { loading, articles, permanentLink, loadArticles } = useTopArticles(linkValues);
    const [filteredArticles, setFilteredArticles] = useState(articles);
    const [view, setView] = useState('card');

    useEffect(() => {
        setFilteredArticles(articles);
    }, [articles]);

    return (
        <div className='flex flex-col gap-8'>
            <section className='flex flex-col gap-6'>
                <div className='flex flex-col gap-1'>
                    <h1 className='text-3xl font-medium tracking-tighter'>{t('home.title')}</h1>
                    <p className='text-muted-foreground'>{t('home.description')}</p>
                </div>
                <ArticleForm onSubmit={loadArticles} loading={loading} initialValues={linkValues} />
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
                        <ExportMenu articles={articles} />
                        <PermanentLinkButton link={permanentLink} />
                        <ViewToggle view={view} onChange={setView} />
                    </div>
                    <SearchBar articles={articles} setFilteredArticles={setFilteredArticles} />
                </div>
            )}

            <ArticleResults articles={filteredArticles} view={view} loading={loading} />
        </div>
    );
};

export default HomePage;
