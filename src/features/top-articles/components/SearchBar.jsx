import { Search } from 'lucide-react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Input } from '../../../shared/shadcn/input/input';

const SearchBar = ({ articles, setFilteredArticles }) => {
    const { t } = useTranslation();
    const [searchTerm, setSearchTerm] = useState('');
    const handleSearch = (event) => {
        const value = event.target.value;
        setSearchTerm(value);

        if (value !== '') {
            const filtered = articles.filter((el) => el.article.replace(/_/g, ' ').toLowerCase().includes(value.toLowerCase()));
            setFilteredArticles(filtered);
        } else {
            setFilteredArticles(articles);
        }
    };
    return (
        <div className='relative w-full sm:w-72'>
            <Search className='pointer-events-none absolute start-2.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground' />
            <Input
                type='search'
                className='ps-8'
                value={searchTerm}
                onChange={handleSearch}
                placeholder={t('home.searchPlaceholder')}
                aria-label={t('home.searchPlaceholder')}
            />
        </div>
    );
};

export default SearchBar;
