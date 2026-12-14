import { useState, useEffect, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NavBar from './NavBar';
import { Footer } from './footer';
import { toast, ToastContainer } from 'react-toastify';

// Shown while a lazily loaded page is downloading
function PageLoading() {
    const { t } = useTranslation();
    return (
        <div role='status' aria-live='polite' className='flex justify-center items-center min-h-[50vh] text-white text-lg'>
            {t('common.loading')}
        </div>
    );
}

export default function Layout() {
    const [featuredImage, setFeaturedImage] = useState('');
    const [imageCredit, setImageCredit] = useState(null);
    useEffect(() => {
        async function fetchFeaturedImages() {
            try {
                const response = await fetch(
                    'https://commons.wikimedia.org/w/api.php?action=query&generator=categorymembers&gcmtitle=Category:Featured_pictures_on_Wikimedia_Commons&gcmtype=file&gcmlimit=10&prop=imageinfo&iiprop=url|thumbnail|extmetadata&iiurlwidth=1366&format=json&origin=*',
                );
                const data = await response.json();
                const pages = data.query.pages;
                const imageInfos = Object.keys(pages).map((key) => pages[key].imageinfo[0]);
                const randomIndex = Math.floor(Math.random() * imageInfos.length);
                const random = imageInfos[randomIndex];
                const page = pages[Object.keys(pages)[randomIndex]];
                setFeaturedImage(random.thumburl);
                const ext = random.extmetadata || {};
                const rawAuthor = (ext.Artist && ext.Artist.value) || 'Unknown author';
                const author = String(rawAuthor).replace(/<[^>]*>/g, '');
                const license = (ext.LicenseShortName && ext.LicenseShortName.value) || 'Unknown license';
                const fileUrl = `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`;
                setImageCredit({ author, license, url: fileUrl });
            } catch (error) {
                toast.error('Error fetching the featured images', {
                    position: 'top-right',
                    hideProgressBar: true,
                    closeOnClick: true,
                    pauseOnHover: true,
                    draggable: true,
                    progress: undefined,
                    theme: 'light',
                    autoClose: false,
                });
            }
        }
        fetchFeaturedImages();
    }, []);
    return (
        <>
            <main role='main' className=' relative'>
                <NavBar />
                <div className='main-content'>
                    <Suspense fallback={<PageLoading />}>
                        <Outlet />
                    </Suspense>
                </div>
                <Footer imageCredit={imageCredit} />
                <div className='bg-black opacity-60 -z-10  absolute top-0 left-0 w-full h-full'></div>
                <img src={featuredImage} alt='background image' className='absolute w-full h-full top-0 left-0 -z-20' />
            </main>
            <ToastContainer />
        </>
    );
}
