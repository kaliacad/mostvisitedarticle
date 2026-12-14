import axios from 'axios';

// Site info rarely changes, and every article of the same wiki needs it, so fetch it once per wiki
const cache = new Map();

function getWikiInfo(project) {
    if (!cache.has(project)) {
        const info = fetchWikiInfo(project).then((result) => {
            if (!result) cache.delete(project); // don't keep a failure, try again next time
            return result ?? { mainpage: '', namespaces: [] };
        });
        cache.set(project, info);
    }
    return cache.get(project);
}

async function fetchWikiInfo(project) {
    const MW_API_URL = `https://${project}.org/w/api.php`;

    const params = {
        action: 'query',
        meta: 'siteinfo',
        format: 'json',
        siprop: 'general|namespaces',
        origin: '*',
    };

    try {
        const response = await axios.get(MW_API_URL, { params });
        const data = response.data;
        const mainpage = data.query.general.mainpage.replace(' ', '_');
        const namespaces = Object.values(data.query.namespaces)
            .filter((ns_info) => ns_info.id !== 0)
            .map((ns_info) => ns_info['*'].replace(' ', '_'));

        return {
            mainpage: mainpage,
            namespaces: namespaces,
        };
    } catch (error) {
        return null;
    }
}

export default getWikiInfo;
