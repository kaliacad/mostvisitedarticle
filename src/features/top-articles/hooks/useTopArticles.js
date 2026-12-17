import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import fetchTopArticles from '../wikimedia/fetchTopArticles';
import getTrueArticles from '../../shared/helpers/getTrueArticles';
import toArticles from '../helpers/toArticles';
import buildPermanentLink from '../helpers/buildPermanentLink';
import showFetchError from '../helpers/showFetchError';

const useTopArticles = (linkValues) => {
    const { t } = useTranslation();
    const [loading, setLoading] = useState(false);
    const [articles, setArticles] = useState([]);
    const [permanentLink, setPermanentLink] = useState('');

    const loadArticles = useCallback(
        async (formData) => {
            setLoading(true);

            try {
                const response = await fetchTopArticles({ ...formData });

                if (response && response.data && response.data.items && response.data.items.length > 0) {
                    setArticles(await getTrueArticles(toArticles(response.data.items[0])));
                    setPermanentLink(buildPermanentLink(window.location.origin, formData));
                } else {
                    setArticles([]);
                }
            } catch (error) {
                showFetchError(error, t);
                setArticles([]);
            } finally {
                setLoading(false);
            }
        },
        [t],
    );

    // Load the permanent link's results once. The form starts with the same values, so it does not submit again.
    useEffect(() => {
        if (linkValues) {
            const [year, month, day] = linkValues.date.split('-');
            loadArticles({ ...linkValues, year, month, day });
        }
    }, [linkValues, loadArticles]);

    return { loading, articles, permanentLink, loadArticles };
};

export default useTopArticles;
