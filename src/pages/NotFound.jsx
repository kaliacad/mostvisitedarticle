import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

const NotFound = () => {
    const { t } = useTranslation();
    const navigation = useNavigate();
    const handleClick = () => navigation('/');
    return (
        <div className='text-center flex items-center justify-center p-[25vh]'>
            <div className='bg-white/45 p-5'>
                <h1 className='text-4xl mb-2.5'>{t('notFound.title', '404 - Page not found')}</h1>
                <p className='text-lg'>{t('notFound.description', 'Sorry, the page you are looking for does not exist.')}</p>
                <button className='py-1 my-1.5 text-base bg-gray-300' onClick={handleClick}>
                    {t('notFound.goHome', 'Go to home')}
                </button>
            </div>
        </div>
    );
};

export default NotFound;
