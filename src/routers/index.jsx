import { createBrowserRouter } from 'react-router-dom';
import Layout from '../components/Layouts';
import Home from '../pages/Home.jsx';
import { PageViews, TopAfrica, NotFound } from '../pages/lazyPages';

const router = createBrowserRouter([
    {
        path: '/',
        element: <Layout />,
        children: [
            { index: true, element: <Home /> },
            { path: 'permanent/:id', element: <Home /> },
            { path: 'page-views', element: <PageViews /> },
            { path: 'top-africa', element: <TopAfrica /> },
            { path: '*', element: <NotFound /> },
        ],
    },
]);

export default router;
