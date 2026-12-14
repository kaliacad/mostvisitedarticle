import './articleview.css';
import getPageURL from '../../helpers/getPageUrl';
import fetchArticleImage from '../../api/fetchArticleImage';
import fetchArticleEditor from '../../api/fetchArticleEditor';
import pageNameDecoder from '../../helpers/pageNameDecoder';
import { useEffect, useState } from 'react';
import fetchArticleDescription from '../../api/fetchArticleDescription';
import { useTranslation } from 'react-i18next';
import getCountryName from '../../helpers/getCountryName';

const ArticleCard = ({ article, project, views_ceil, rank, country, countryCode, language }) => {
    const [url, setUrl] = useState(null);
    const [editors, setEditors] = useState(null);
    const [description, setDescription] = useState(null);
    const { t, i18n } = useTranslation();
    const displayCountry = countryCode ? getCountryName(countryCode, language || i18n.resolvedLanguage || i18n.language) : country;

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const link = await fetchArticleImage(article, project);
                setUrl(link);
            } catch (error) {
                setUrl(null);
            }
        };

        const fetchEditors = async () => {
            try {
                const editor = await fetchArticleEditor(project, article);
                setEditors(editor);
            } catch (error) {
                setEditors(null);
            }
        };
        const fetchDescript = async () => {
            try {
                const smallDescript = await fetchArticleDescription(project, article);
                setDescription(smallDescript);
            } catch (error) {
                setDescription(null);
            }
        };
        fetchEditors();
        fetchImages();
        fetchDescript();
    }, [article, project]);
    return (
        <div className='article-card flex flex-col bg-white border border-gray-200 hover:shadow-xl hover:-translate-y-1 shadow-sm shadow-gray-200 duration-300 rounded-xl w-full overflow-hidden max-w-[400px]'>
            <div className='card-image-container relative h-48 overflow-hidden'>
                <img src={url ? url : './article-placeholder.png'} alt={article} className='article-image w-full h-full object-cover' />
            </div>

            <div className='article-content p-5'>
                <h3 className='article-title text-lg font-bold text-gray-900 mb-3'>
                    <a href={getPageURL(article, project)} target='_blank' className='hover:text-blue-600 transition-colors'>
                        {pageNameDecoder(article)}
                    </a>
                </h3>
                <div className='article-description space-y-3'>
                    {description && <p className='text-gray-600 text-sm leading-relaxed'>{description}</p>}
                    <div className='grid grid-cols-2 gap-2 text-sm'>
                        <div className='flex items-center gap-1'>
                            <span className='font-medium text-gray-500'>{t('article.country')}:</span>
                            <span className='text-gray-700'>{displayCountry ? displayCountry : t('article.notAvailable')}</span>
                        </div>
                        <div className='flex items-center gap-1'>
                            <span className='font-medium text-gray-500'>{t('article.project')}:</span>
                            <span className='text-gray-700'>{project}</span>
                        </div>
                        <div className='flex items-center gap-1'>
                            <span className='font-medium text-gray-500'>{t('article.rank')}:</span>
                            <span className='text-gray-700 font-medium bg-gray-100 px-2 py-0.5 rounded'>{rank}</span>
                        </div>
                        <div className='flex items-center gap-1'>
                            <span className='font-medium text-gray-500'>{t('article.views')}:</span>
                            <span className='text-gray-700 font-medium'>{views_ceil}</span>
                        </div>
                    </div>
                    <div className='flex items-center gap-1 mt-2 text-xs text-gray-600'>
                        <span className='font-medium text-gray-500'>{t('article.editors')}:</span>
                        <span>{editors ? editors : t('article.notFound')}</span>
                    </div>
                </div>

                <a
                    href={getPageURL(article, project)}
                    target='_blank'
                    rel='noopener noreferrer'
                    className='article-link mt-5 inline-flex items-center justify-center gap-2 px-4 py-2 bg-blue-600 text-white text-sm font-semibold rounded hover:bg-blue-700 transition-colors'
                >
                    {t('article.readArticle', 'Read article')}
                    <span>→</span>
                </a>
            </div>
        </div>
    );
};

export default ArticleCard;
