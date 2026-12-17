import Papa from 'papaparse';
import downloadFile from '../utils/downloadFile';

const exportToCSV = (articles) => {
    const csv = Papa.unparse(
        articles.map(({ article, project, rank, views_ceil, country }) => ({
            article,
            project,
            rank,
            views_ceil,
            country,
        })),
    );
    downloadFile(csv, 'text/csv;charset=utf-8;', 'top_visited_articles.csv');
};

export default exportToCSV;
