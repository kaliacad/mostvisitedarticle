import downloadFile from '../utils/downloadFile';

const exportToJSON = (articles) => {
    const json = JSON.stringify(articles, null, 2);
    downloadFile(json, 'application/json;charset=utf-8;', 'top_visited_articles.json');
};

export default exportToJSON;
