const getPageURL = (title, project) => {
    return `https://${project}.org/wiki/${encodeURIComponent(title)}`;
};

export default getPageURL;
