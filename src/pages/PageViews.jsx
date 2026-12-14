import '../styles/pageviews.css';
import OptionsForm from '../components/PageViews/OptionsForm';
import ArticlesGraph from '../components/PageViews/Graph';
import PageViewsContext from '../components/PageViews/Context';
import Pages from '../components/PageViews/Pages';
import usePageViewsParams from '../hooks/usePageViewsParams';

export default function PageViews() {
    const pageViewsParams = usePageViewsParams();
    return (
        <div className='page-views flex flex-wrap justify-center gap-4 w-full p-4 mr-10'>
            <PageViewsContext.Provider value={pageViewsParams}>
                <OptionsForm />
                <div className='w-3/4'>
                    <Pages />
                    {pageViewsParams.pages.length === 0 ? <></> : <ArticlesGraph />}
                </div>
            </PageViewsContext.Provider>
        </div>
    );
}
