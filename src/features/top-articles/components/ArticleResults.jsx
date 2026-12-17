import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import ArticleCard from '../../shared/components/ArticleCard';
import ListArticlesResult from '../../shared/components/ArticleList';
import Pagination from '../../shared/components/Pagination';

const itemsPerPage = 10;

const ArticleResults = ({ articles, view, loading }) => {
    const { t, i18n } = useTranslation();
    const [paginatedItems, setPaginatedItems] = useState([]);
    const [currentPage, setCurrentPage] = useState(1);

    const handlePageChange = useCallback((currentPage, paginatedItems) => {
        setPaginatedItems(paginatedItems);
    }, []);
    const handleCurrentPage = useCallback((page) => {
        setCurrentPage(page);
    }, []);

    if (!articles || articles.length === 0) {
        return !loading && <p className='text-center text-muted-foreground'>{t('common.noData')}</p>;
    }

    return (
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
                totalPages={Math.ceil(articles.length / itemsPerPage)}
                currentPage={currentPage}
                items={articles}
                itemsPerPage={itemsPerPage}
                onPageChange={handlePageChange}
            />
        </div>
    );
};

export default ArticleResults;
