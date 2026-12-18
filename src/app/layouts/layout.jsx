import { useState, useEffect, Suspense } from 'react';
import { Outlet } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import NavBar from './NavBar.jsx';
import { Footer } from './footer.jsx';
import { toast } from 'sonner';
import { Toaster } from '../../shared/shadcn/sonner/toaster.jsx';
import { Spinner } from '../../shared/shadcn/spinner/spinner.jsx';

// Shown while a lazily loaded page is downloading
function PageLoading() {
    const { t } = useTranslation();
    return (
        <div role='status' aria-live='polite' className='flex min-h-[50vh] items-center justify-center gap-2 text-muted-foreground'>
            <Spinner aria-hidden='true' />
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
                toast.error('Error fetching the featured images', { position: 'top-right', duration: Infinity });
            }
        }
        fetchFeaturedImages();
    }, []);
    return (
        <div className='relative isolate flex min-h-screen flex-col'>
            {featuredImage && <img src={featuredImage} alt='' className='fixed inset-0 -z-20 size-full object-cover' />}
            {/* Darkens the photo so the page panel stands out from it */}
            <div className='fixed inset-0 -z-10 bg-black/60' />
            <NavBar />
            <main className='mx-auto w-full max-w-7xl flex-1 px-4 pt-22 pb-6 md:px-6'>
                <div className='rounded-xl bg-background/95 p-4 shadow-lg backdrop-blur-sm md:p-8'>
                    <Suspense fallback={<PageLoading />}>
                        <Outlet />
                    </Suspense>
                </div>
            </main>
            <Footer imageCredit={imageCredit} />
            <Toaster closeButton duration={5000} />
        </div>
    );
}
