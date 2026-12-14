import './articleview.css';
import getPageURL from '../../helpers/getPageUrl';
// import fetchImageFromArticle from '../../api/fetchImageFromArticle';
import fetchArticleImage from '../../api/fetchArticleImage';
import fetchArticleEditor from '../../api/fetchArticleEditor';
import pageNameDecoder from '../../helpers/pageNameDecoder';
import { useEffect, useRef, useState } from 'react';
import fetchArticleDescription from '../../api/fetchArticleDescription';
import { useTranslation } from 'react-i18next';
import getCountryName from '../../helpers/getCountryName';

const ArticleCard = ({ article, project, views_ceil, rank, country, countryCode, language }) => {
    const [url, setUrl] = useState(null);
    // undefined while loading, null if the count could not be fetched, otherwise { count, capped }
    const [editors, setEditors] = useState(undefined);
    const [description, setDescription] = useState(null);
    const cardRef = useRef(null);
    const { t, i18n } = useTranslation();
    const displayLanguage = language || i18n.resolvedLanguage || i18n.language;
    const displayCountry = countryCode ? getCountryName(countryCode, displayLanguage) : country;

    // Counting editors can take several requests, so only do it once the card is visible
    useEffect(() => {
        let cancelled = false;
        setEditors(undefined);

        const loadEditors = async () => {
            const result = await fetchArticleEditor(project, article);
            if (!cancelled) setEditors(result);
        };

        const card = cardRef.current;
        if (!card || typeof IntersectionObserver === 'undefined') {
            loadEditors();
            return () => {
                cancelled = true;
            };
        }

        const observer = new IntersectionObserver((entries) => {
            if (entries.some((entry) => entry.isIntersecting)) {
                observer.disconnect();
                loadEditors();
            }
        });
        observer.observe(card);

        return () => {
            cancelled = true;
            observer.disconnect();
        };
    }, [article, project]);

    const formatEditors = () => {
        if (editors === undefined) return '…';
        if (editors === null) return t('article.notFound');
        const count = new Intl.NumberFormat(displayLanguage).format(editors.count);
        return editors.capped ? `${count}+` : count;
    };

    useEffect(() => {
        const fetchImages = async () => {
            try {
                const link = await fetchArticleImage(article, project);
                setUrl(link);
            } catch (error) {
                setUrl(null);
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
        fetchImages();
        fetchDescript();
    }, [article, project]);
    return (
        <div
            ref={cardRef}
            className='article-card flex flex-col bg-[#ffff] hover:shadow-[0px_0px_15px_0px_#718096b8] shadow-[0px_0px_7px_0px_#a9a9a9] duration-500 rounded-md w-full overflow-hidden max-w-[400px]'
        >
            <div className='card-image-container'>
                <img src={url ? url : './article-placeholder.png'} alt={article} className='article-image bg-gray-200 !object-cover' />
            </div>

            <div className='article-content'>
                <h3 className='article-title'>
                    <a href={getPageURL(article, project)} target='_blank'>
                        {pageNameDecoder(article)}
                    </a>
                </h3>
                <div className='article-description flex flex-col gap-2'>
                    <p>
                        <span>{t('article.description')}: </span>
                        {description ? description : t('article.noDescription')}
                        <span></span>
                    </p>
                    <p>
                        <span>{t('article.country')}:</span> <span>{displayCountry ? displayCountry : t('article.notAvailable')}</span>
                    </p>
                    <p>
                        <span>{t('article.project')}: </span> <span>{project}</span>
                    </p>
                    <p>
                        <span>{t('article.rank')}: </span> <span>{rank}</span>
                    </p>
                    <p>
                        <span>{t('article.views')}: </span> <span>{views_ceil}</span>
                    </p>
                    <p>
                        <span>{t('article.editors')}: </span> <span>{formatEditors()}</span>
                    </p>
                </div>

                <a
                    href={getPageURL(article, project)} // URL du lien
                    target='_blank' // Ouvrir dans un nouvel onglet
                    rel='noopener noreferrer' // Sécurité
                    className='article-link' // Classe CSS
                >
                    Lire l&apos;article
                </a>
            </div>
        </div>
    );
};

export default ArticleCard;
