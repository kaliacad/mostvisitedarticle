import OptionsForm from '../components/PageViews/OptionsForm';
import ArticlesGraph from '../components/PageViews/Graph';
import PageViewsContext from '../components/PageViews/Context';
import Pages from '../components/PageViews/Pages';
import usePageViewsParams from '../hooks/usePageViewsParams';

export default function PageViews() {
    const pageViewsParams = usePageViewsParams();
    return (
        <div className='grid gap-6 lg:grid-cols-[18rem_1fr]'>
            <PageViewsContext.Provider value={pageViewsParams}>
                <OptionsForm />
                <div className='flex min-w-0 flex-col gap-6'>
                    <Pages />
                    {pageViewsParams.pages.length === 0 ? <></> : <ArticlesGraph />}
                </div>
            </PageViewsContext.Provider>
        </div>
    );
}
