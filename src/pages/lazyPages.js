import { lazy } from 'react';

// These pages are loaded only when opened, so they stay out of the main bundle.
// Home is the landing page and is imported directly.
export const PageViews = lazy(() => import('../features/page-views/PageViewsPage.jsx'));
export const TopAfrica = lazy(() => import('./TopAfrica.jsx'));
export const NotFound = lazy(() => import('../features/not-found/NotFoundPage.jsx'));
