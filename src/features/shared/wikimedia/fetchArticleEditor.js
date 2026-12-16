import axios from 'axios';

// The API returns at most 500 named editors per request. Following the continuation for every
// article is slow and hits the API's rate limit, so stop after a few requests and show a lower bound.
const MAX_REQUESTS = 4;
// Cards load editor counts at the same time, so limit how many articles are counted at once.
const MAX_CONCURRENT = 3;

const cache = new Map();
let running = 0;
const queue = [];

const runLimited = (task) =>
    new Promise((resolve, reject) => {
        const start = () => {
            running++;
            task()
                .then(resolve, reject)
                .finally(() => {
                    running--;
                    if (queue.length > 0) queue.shift()();
                });
        };
        if (running < MAX_CONCURRENT) start();
        else queue.push(start);
    });

const countEditors = async (project, title) => {
    let named = 0;
    let anonymous = 0;
    let cont = {};

    for (let request = 0; request < MAX_REQUESTS; request++) {
        const { data } = await axios.get(`https://${project}.org/w/api.php`, {
            params: {
                action: 'query',
                prop: 'contributors',
                titles: title,
                pclimit: 'max',
                format: 'json',
                formatversion: 2,
                origin: '*',
                ...cont,
            },
        });

        const page = data?.query?.pages?.[0];
        if (!page || page.missing || page.invalid) return null;

        named += page.contributors?.length ?? 0;
        // Anonymous editors only come as a count, which is complete in the first response
        anonymous = Math.max(anonymous, page.anoncontributors ?? 0);

        if (!data.continue) return { count: named + anonymous, capped: false };
        cont = data.continue;
    }

    return { count: named + anonymous, capped: true };
};

/**
 * Counts the distinct editors of an article, named and anonymous.
 *
 * @param {string} project - The wiki, e.g. "en.wikipedia".
 * @param {string} title - The article title.
 * @returns {Promise<{ count: number, capped: boolean } | null>} The count, with capped true when it is
 * a lower bound (more editors exist than were fetched), or null if it could not be fetched.
 */
const fetchArticleEditor = (project, title) => {
    const key = `${project}|${title}`;
    if (!cache.has(key)) {
        const result = runLimited(() => countEditors(project, title)).catch(() => {
            cache.delete(key); // allow a retry later
            return null;
        });
        cache.set(key, result);
    }
    return cache.get(key);
};

export default fetchArticleEditor;
