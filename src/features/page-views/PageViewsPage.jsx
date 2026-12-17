import OptionsForm from './components/OptionsForm';
import ArticlesGraph from './components/Graph';
import PageViewsContext from './components/Context';
import Pages from './components/Pages';
import usePageViewsParams from './hooks/usePageViewsParams';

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
