import { toast } from 'sonner';

const showFetchError = (error, t) => {
    if (error.response?.status === 404) {
        toast.info(t('common.noResultsForFilters'), { position: 'bottom-center' });
    } else if (typeof error === 'string') {
        toast.error(error, { position: 'bottom-center', duration: 1000 });
    } else if (error.code === 'ECONNABORTED') {
        toast.error(t('common.requestTimeout'), { position: 'bottom-center', duration: Infinity });
    } else {
        toast.error(t('common.somethingWentWrong'), { position: 'bottom-center' });
    }
};

export default showFetchError;
