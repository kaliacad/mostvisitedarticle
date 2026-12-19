import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Button } from '../../shared/shadcn/button/button';

const NotFoundPage = () => {
    const { t } = useTranslation();
    const navigation = useNavigate();
    const handleClick = () => navigation('/');
    return (
        <div className='flex flex-col items-center gap-4 py-24 text-center'>
            <h1 className='text-4xl font-medium tracking-tighter'>{t('notFound.title', '404 - Page not found')}</h1>
            <p className='text-lg text-muted-foreground'>{t('notFound.description', 'Sorry, the page you are looking for does not exist.')}</p>
            <Button onClick={handleClick}>{t('notFound.goHome', 'Go to home')}</Button>
        </div>
    );
};

export default NotFoundPage;
