import { Fragment } from 'react';
import { useTranslation } from 'react-i18next';
import getPageURL from '../../../helpers/getPageUrl';
import getCountryName from '../helpers/getCountryName';
import { Table } from '../../../shared/shadcn/table/table';
import { TableHeader } from '../../../shared/shadcn/table/table-header';
import { TableBody } from '../../../shared/shadcn/table/table-body';
import { TableRow } from '../../../shared/shadcn/table/table-row';
import { TableHead } from '../../../shared/shadcn/table/table-head';
import { TableCell } from '../../../shared/shadcn/table/table-cell';

export default function ListArticlesResult({ articlesData }) {
    const { t, i18n } = useTranslation();
    const language = i18n.resolvedLanguage || i18n.language;
    const countryOf = (article) => (article.countryCode ? getCountryName(article.countryCode, language) : article.country);

    return (
        <Table>
            <TableHeader>
                <TableRow>
                    <TableHead className='text-center'>{t('table.rank')}</TableHead>
                    <TableHead>{t('table.country')}</TableHead>
                    <TableHead>{t('table.articles')}</TableHead>
                    <TableHead>{t('table.project')}</TableHead>
                    <TableHead className='text-end'>{t('table.views')}</TableHead>
                </TableRow>
            </TableHeader>
            <TableBody>
                {articlesData?.map((article) => (
                    <Fragment key={`${article.countryCode ?? article.country}-${article.rank}`}>
                        {article.rank == 1 && (
                            <TableRow className='bg-muted/50 hover:bg-muted/50'>
                                <TableCell colSpan={5} className='font-medium'>
                                    {countryOf(article)}
                                </TableCell>
                            </TableRow>
                        )}
                        <TableRow>
                            <TableCell className='text-center tabular-nums'>{article.rank}</TableCell>
                            <TableCell>{countryOf(article)}</TableCell>
                            <TableCell>
                                <a
                                    href={getPageURL(article.title, article.project)}
                                    target='_blank'
                                    rel='noreferrer'
                                    className='font-medium text-primary hover:underline'
                                >
                                    {article.title}
                                </a>
                            </TableCell>
                            <TableCell className='text-muted-foreground'>{article.project}</TableCell>
                            <TableCell className='text-end tabular-nums'>{article.views ?? article.views_ceil}</TableCell>
                        </TableRow>
                    </Fragment>
                ))}
            </TableBody>
        </Table>
    );
}
