import { useContext, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import PageViewsContext from './Context';
import Loading from '../common/loading';
import fetchPageViewsCount from '../../api/fetchPageViewsCount';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

export default function ArticleViewsGraph() {
    const { pages, dateType, project, platform, agent, dates } = useContext(PageViewsContext);
    const [viewData, setViewData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { t, ready } = useTranslation('common', { useSuspense: false });

    const fetchData = useCallback(async () => {
        if (!ready || pages.length === 0 || !dates.start || !dates.end) {
            setViewData({});
            setLoading(false);
            return;
        }

        setLoading(true);
        setError(null);

        try {
            const results = await Promise.all(
                pages.map(async (page) => {
                    try {
                        const response = await fetchPageViewsCount({
                            article: page,
                            project,
                            acess: platform,
                            agents: agent,
                            dateType: dateType?.toLowerCase(),
                            start: dates.start,
                            end: dates.end,
                        });

                        const views = Array.isArray(response?.items) ? response.items : [];

                        const viewDates = views.map((view) => {
                            const year = view.timestamp.substring(0, 4);
                            const month = view.timestamp.substring(4, 6);
                            const day = view.timestamp.substring(6, 8);
                            return `${year}-${month}-${day}`;
                        });
                        const counts = views.map((view) => view.views);
                        return { article: page, dates: viewDates, counts };
                    } catch (e) {
                        return { article: page, dates: [], counts: [] };
                    }
                }),
            );

            const combinedDates = [...new Set(results.flatMap((data) => data.dates))].sort();
            const graphColors = [
                { bg: 'rgba(230, 159, 0, 0.6)', border: 'rgba(230, 159, 0, 1)' },
                { bg: 'rgba(86, 180, 233, 0.6)', border: 'rgba(86, 180, 233, 1)' },
                { bg: 'rgba(0, 158, 115, 0.6)', border: 'rgba(0, 158, 115, 1)' },
                { bg: 'rgba(240, 228, 66, 0.6)', border: 'rgba(240, 228, 66, 1)' },
                { bg: 'rgba(0, 114, 178, 0.6)', border: 'rgba(0, 114, 178, 1)' },
                { bg: 'rgba(213, 94, 0, 0.6)', border: 'rgba(213, 94, 0, 1)' },
                { bg: 'rgba(204, 121, 167, 0.6)', border: 'rgba(204, 121, 167, 1)' },
                { bg: 'rgba(0, 0, 0, 0.6)', border: 'rgba(0, 0, 0, 1)' },
            ];
            const datasets = results.map((data, index) => {
                const color = graphColors[index % graphColors.length];
                return {
                    label: decodeURIComponent(data.article),
                    data: combinedDates.map((date) => {
                        const viewIndex = data.dates.indexOf(date);
                        return viewIndex !== -1 ? data.counts[viewIndex] : 0;
                    }),
                    fill: false,
                    backgroundColor: color.bg,
                    borderColor: color.border,
                };
            });

            setViewData({
                labels: combinedDates,
                datasets,
            });
        } catch (err) {
            setError(t('common.error', 'An error occurred while fetching data'));
            setViewData({});
        } finally {
            setLoading(false);
        }
    }, [pages, dateType, project, platform, agent, dates, t, ready]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    if (!ready) {
        return <Loading />;
    }

    return (
        <div className='graph w-full flex flex-col items-center p-4 bg-white border border-gray-300 rounded-md'>
            <h2 className='font-bold text-black text-xl self-start'>{t('pageViews.title', 'Page Views')}</h2>
            {error ? (
                <div className='text-red-500 text-center py-4'>{error}</div>
            ) : loading ? (
                <Loading />
            ) : viewData.labels && viewData.labels.length > 0 ? (
                <Line
                    data={viewData}
                    options={{
                        responsive: true,
                        maintainAspectRatio: true,
                        plugins: {
                            legend: {
                                position: 'right',
                                labels: {
                                    usePointStyle: true,
                                    pointStyle: 'circle',
                                    color: '#374151',
                                },
                            },
                        },
                        scales: {
                            y: {
                                beginAtZero: true,
                                ticks: {
                                    color: '#374151',
                                },
                            },
                            x: {
                                ticks: {
                                    color: '#374151',
                                },
                            },
                        },
                    }}
                />
            ) : (
                <div className='text-gray-500 text-center py-4'>{t('common.noData', 'No data available')}</div>
            )}
        </div>
    );
}
