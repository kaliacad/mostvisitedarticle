import { useContext, useEffect, useState, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { Line } from 'react-chartjs-2';
import { Chart, CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend } from 'chart.js';
import PageViewsContext from './Context';
import fetchPageViewsCount from '../wikimedia/fetchPageViewsCount';
import { Card } from '../../../shared/shadcn/card/card';
import { CardHeader } from '../../../shared/shadcn/card/card-header';
import { CardTitle } from '../../../shared/shadcn/card/card-title';
import { CardContent } from '../../../shared/shadcn/card/card-content';
import { Spinner } from '../../../shared/shadcn/spinner/spinner';

Chart.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Legend);

// The canvas can't read CSS variables, so resolve a token to the colour it currently stands for
const tokenColor = (token) => {
    const probe = document.createElement('span');
    probe.style.color = `var(${token})`;
    document.body.appendChild(probe);
    const color = getComputedStyle(probe).color;
    probe.remove();
    return color;
};

// Redraws the graph when the system switches between light and dark
const useColorScheme = () => {
    const [dark, setDark] = useState(() => window.matchMedia('(prefers-color-scheme: dark)').matches);
    useEffect(() => {
        const query = window.matchMedia('(prefers-color-scheme: dark)');
        const update = () => setDark(query.matches);
        query.addEventListener('change', update);
        return () => query.removeEventListener('change', update);
    }, []);
    return dark ? 'dark' : 'light';
};

export default function ArticleViewsGraph() {
    const { pages, dateType, project, platform, agent, dates } = useContext(PageViewsContext);
    const [viewData, setViewData] = useState({});
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const { t, ready } = useTranslation('common', { useSuspense: false });
    // Read only so the axis colours below are recomputed when the theme changes
    useColorScheme();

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
                { bg: 'rgba(51, 34, 136, 0.6)', border: 'rgba(51, 34, 136, 1)' },
                { bg: 'rgba(0, 114, 178, 0.6)', border: 'rgba(0, 114, 178, 1)' },
                { bg: 'rgba(213, 94, 0, 0.6)', border: 'rgba(213, 94, 0, 1)' },
                { bg: 'rgba(204, 121, 167, 0.6)', border: 'rgba(204, 121, 167, 1)' },
                // Grey rather than black, so the line shows on a dark card too
                { bg: 'rgba(136, 136, 136, 0.6)', border: 'rgba(136, 136, 136, 1)' },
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
        return <Spinner />;
    }

    const textColor = tokenColor('--color-muted-foreground');
    const gridColor = tokenColor('--color-border');

    return (
        <Card className='graph'>
            <CardHeader>
                <CardTitle>{t('pageViews.title', 'Page Views')}</CardTitle>
            </CardHeader>
            <CardContent>
                {error ? (
                    <p className='py-4 text-center text-destructive'>{error}</p>
                ) : loading ? (
                    <div className='flex justify-center py-8'>
                        <Spinner className='size-6' />
                    </div>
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
                                        color: textColor,
                                    },
                                },
                            },
                            scales: {
                                y: {
                                    beginAtZero: true,
                                    ticks: { color: textColor },
                                    grid: { color: gridColor },
                                },
                                x: {
                                    ticks: { color: textColor },
                                    grid: { color: gridColor },
                                },
                            },
                        }}
                    />
                ) : (
                    <p className='py-4 text-center text-muted-foreground'>{t('common.noData', 'No data available')}</p>
                )}
            </CardContent>
        </Card>
    );
}
