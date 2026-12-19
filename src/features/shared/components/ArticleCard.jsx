import getPageURL from '../../../helpers/getPageUrl';
// import fetchImageFromArticle from '../../api/fetchImageFromArticle';
import fetchArticleImage, { DEFAULT_IMAGE } from '../wikimedia/fetchArticleImage';
import { FileText } from 'lucide-react';
import fetchArticleEditor from '../wikimedia/fetchArticleEditor';
import pageNameDecoder from '../../../helpers/pageNameDecoder';
import { useEffect, useRef, useState } from 'react';
import fetchArticleDescription from '../wikimedia/fetchArticleDescription';
import { useTranslation } from 'react-i18next';
import getCountryName from '../helpers/getCountryName';
import { Button } from '../../../shared/shadcn/button/button';
import { Card } from '../../../shared/shadcn/card/card';
import { CardHeader } from '../../../shared/shadcn/card/card-header';
import { CardTitle } from '../../../shared/shadcn/card/card-title';
import { CardDescription } from '../../../shared/shadcn/card/card-description';
import { CardContent } from '../../../shared/shadcn/card/card-content';
import { CardFooter } from '../../../shared/shadcn/card/card-footer';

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
    const details = [
        [t('article.country'), displayCountry || t('article.notAvailable')],
        [t('article.project'), project],
        [t('article.rank'), rank],
        [t('article.views'), new Intl.NumberFormat(displayLanguage).format(views_ceil)],
        [t('article.editors'), formatEditors()],
    ];

    return (
        <Card ref={cardRef} className='article-card gap-0 overflow-hidden py-0 transition-shadow hover:shadow-md'>
            {url && url !== DEFAULT_IMAGE ? (
                <img src={url} alt={article} className='h-48 w-full bg-muted object-cover' />
            ) : (
                // The placeholder logo is black, so an icon in the theme's colours stands in for it
                <div className='flex h-48 items-center justify-center bg-muted'>
                    <FileText className='size-12 text-muted-foreground' aria-hidden='true' />
                </div>
            )}

            <CardHeader className='gap-1 px-4 pt-4'>
                <CardTitle className='article-title text-lg leading-snug font-medium tracking-tighter'>
                    <a href={getPageURL(article, project)} target='_blank' rel='noreferrer' className='hover:underline'>
                        {pageNameDecoder(article)}
                    </a>
                </CardTitle>
                <CardDescription>{description ? description : t('article.noDescription')}</CardDescription>
            </CardHeader>

            <CardContent className='flex-1 px-4 pt-4'>
                <dl className='grid grid-cols-label-value gap-x-4 gap-y-1 text-sm'>
                    {details.map(([term, value]) => (
                        <div key={term} className='contents'>
                            <dt className='text-muted-foreground'>{term}</dt>
                            <dd>{value}</dd>
                        </div>
                    ))}
                </dl>
            </CardContent>

            <CardFooter className='p-4'>
                <Button asChild size='sm'>
                    <a href={getPageURL(article, project)} target='_blank' rel='noopener noreferrer'>
                        {t('article.readArticle')}
                    </a>
                </Button>
            </CardFooter>
        </Card>
    );
};

export default ArticleCard;
