import { createBrowserRouter } from 'react-router-dom';
import Layout from '../layouts/layout.jsx';
import HomePage from '../../features/top-articles/HomePage.jsx';
import { PageViews, TopAfrica, NotFound } from '../../pages/lazyPages';

const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        children: [
            { index: true, element: <HomePage /> },
            { path: 'permanent/:id', element: <HomePage /> },
            { path: 'page-views', element: <PageViews /> },
            { path: 'top-africa', element: <TopAfrica /> },
            { path: '*', element: <NotFound /> },
        ],
    },
]);

export default router;
