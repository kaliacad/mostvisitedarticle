import { useCallback, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { todayDay, todayMonth, todayYear } from '../../../helpers/dateNowSpliter';

const PLATFORMS = ['all-access', 'desktop', 'mobile-web', 'mobile-app'];
const AGENTS = ['all-agents', 'user', 'spider', 'automated'];
const DATE_TYPES = ['Daily', 'Monthly'];

const DEFAULTS = {
    project: 'fr.wikipedia.org',
    platform: 'all-access',
    agent: 'user',
    dateType: 'Daily',
    start: `${todayYear}0101`,
    end: `${todayYear}${todayMonth}${todayDay}`,
};

// Rejects strings like 20260231 that Date would silently roll over to March
const isValidDate = (value) => {
    if (!/^\d{8}$/.test(value)) return false;
    const year = Number(value.slice(0, 4));
    const month = Number(value.slice(4, 6));
    const day = Number(value.slice(6, 8));
    const date = new Date(Date.UTC(year, month - 1, day));
    return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day;
};

const oneOf = (value, allowed, fallback) => (allowed.includes(value) ? value : fallback);

const parseParams = (params) => {
    const start = params.get('start');
    const end = params.get('end');
    const datesAreValid = isValidDate(start) && isValidDate(end) && start <= end;
    const pages = (params.get('pages') ?? '')
        .split('|')
        .map((page) => page.trim())
        .filter(Boolean);

    return {
        // An empty project is kept so the user can clear the field while typing
        project: params.has('project') ? params.get('project') : DEFAULTS.project,
        pages: [...new Set(pages)],
        platform: oneOf(params.get('platform'), PLATFORMS, DEFAULTS.platform),
        agent: oneOf(params.get('agent'), AGENTS, DEFAULTS.agent),
        dateType: oneOf(params.get('period'), DATE_TYPES, DEFAULTS.dateType),
        dates: datesAreValid ? { start, end } : { start: DEFAULTS.start, end: DEFAULTS.end },
    };
};

// Every value is written, even defaults, so a shared link keeps the same end date after "today" has moved on
const toParams = (state) => {
    const params = new URLSearchParams();
    params.set('project', state.project);
    if (state.pages.length > 0) params.set('pages', state.pages.join('|'));
    params.set('platform', state.platform);
    params.set('agent', state.agent);
    params.set('period', state.dateType);
    params.set('start', state.dates.start);
    params.set('end', state.dates.end);
    return params;
};

export default function usePageViewsParams() {
    const [searchParams, setSearchParams] = useSearchParams();
    const state = useMemo(() => parseParams(searchParams), [searchParams]);

    const update = useCallback((patch) => setSearchParams(toParams({ ...state, ...patch }), { replace: true }), [state, setSearchParams]);

    return {
        ...state,
        link: `${window.location.origin}${window.location.pathname}?${toParams(state)}`,
        setProject: (project) => update({ project }),
        setPages: (pages) => update({ pages }),
        setPlatform: (platform) => update({ platform }),
        setAgent: (agent) => update({ agent }),
        setDateType: (dateType) => update({ dateType }),
        setDates: (dates) => update({ dates }),
    };
}
