import { useContext, useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Plus, X } from 'lucide-react';
import PageViewsContext from './Context';
import pageNameDecoder from '../../../helpers/pageNameDecoder';
import { Badge } from '../../../shared/shadcn/badge/badge';
import { Button } from '../../../shared/shadcn/button/button';
import { Command } from '../../../shared/shadcn/command/command';
import { CommandInput } from '../../../shared/shadcn/command/command-input';
import { CommandList } from '../../../shared/shadcn/command/command-list';
import { CommandItem } from '../../../shared/shadcn/command/command-item';
import { Spinner } from '../../../shared/shadcn/spinner/spinner';

export default function Pages() {
    const { pages, setPages, project } = useContext(PageViewsContext);
    const { t } = useTranslation();
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const showList = isOpen && (suggestions.length > 0 || isLoading);

    const addPage = (title) => {
        const value = title.trim();
        if (!value) return;
        if (!pages.includes(value)) setPages([...pages, value]);
        setQuery('');
        setSuggestions([]);
    };

    function deleteItemAtIndex(i) {
        const newPages = [...pages];
        newPages.splice(i, 1);
        setPages(newPages);
    }

    // Debounced fetch for Wikipedia OpenSearch
    useEffect(() => {
        if (!query) {
            setSuggestions([]);
            return;
        }

        const controller = new AbortController();
        const timeout = setTimeout(() => {
            setIsLoading(true);
            const encoded = encodeURIComponent(query);
            const host =
                project && (project.startsWith('http://') || project.startsWith('https://')) ? project : `https://${project || 'en.wikipedia.org'}`;
            const url = `${host.replace(/\/$/, '')}/w/api.php?action=opensearch&format=json&formatversion=2&search=${encoded}&namespace=0&limit=10&origin=*`;

            fetch(url, { signal: controller.signal })
                .then((res) => res.json())
                .then((data) => {
                    // data[1] = titles, data[3] = urls
                    const titles = data[1] || [];
                    const urls = data[3] || [];
                    setSuggestions(titles.map((title, i) => ({ title, url: urls[i] || '' })));
                })
                .catch(() => {})
                .finally(() => setIsLoading(false));
        }, 300);

        return () => {
            controller.abort();
            clearTimeout(timeout);
        };
    }, [query, project]);

    return (
        <div className='flex flex-col gap-3'>
            <div className='flex gap-2'>
                {/* The suggestions come from the API already matched, so Command must not filter them again */}
                <Command
                    shouldFilter={false}
                    className='relative max-w-md overflow-visible rounded-md border border-input bg-transparent shadow-xs **:data-[slot=command-input-wrapper]:border-0'
                    onKeyDown={(e) => {
                        // Enter with no suggestion adds what was typed; Command would otherwise swallow it
                        if (e.key === 'Enter' && !showList) {
                            e.preventDefault();
                            addPage(query);
                        }
                        if (e.key === 'Escape') setIsOpen(false);
                    }}
                >
                    <CommandInput
                        value={query}
                        onValueChange={(value) => {
                            setQuery(value);
                            setIsOpen(true);
                        }}
                        onBlur={() => setIsOpen(false)}
                        onFocus={() => setIsOpen(true)}
                        placeholder={t('pageViews.selectArticle')}
                        aria-label={t('pageViews.selectArticle')}
                    />
                    {showList && (
                        <CommandList
                            // Keep focus in the input when clicking an option, so the click lands before the list closes
                            onMouseDown={(e) => e.preventDefault()}
                            className='absolute inset-x-0 top-full z-50 mt-1 rounded-md border bg-popover p-1 text-popover-foreground shadow-md'
                        >
                            {isLoading && suggestions.length === 0 && (
                                <div className='flex items-center gap-2 p-2 text-sm text-muted-foreground'>
                                    <Spinner />
                                    {t('common.loading')}
                                </div>
                            )}
                            {suggestions.map((s) => (
                                <CommandItem key={s.title} value={s.title} onSelect={() => addPage(s.title)} className='flex-col items-start gap-0'>
                                    <div className='font-medium'>{s.title}</div>
                                    {s.url && <div className='text-xs text-muted-foreground'>{s.url}</div>}
                                </CommandItem>
                            ))}
                        </CommandList>
                    )}
                </Command>
                <Button size='icon' aria-label={t('common.add')} onClick={() => addPage(query)}>
                    <Plus />
                </Button>
            </div>

            {pages.length > 0 ? (
                <ul className='flex flex-wrap gap-2'>
                    {pages.map((page, index) => (
                        <li key={page}>
                            <Badge variant='outline' className='gap-1 pe-1'>
                                {pageNameDecoder(page)}
                                <button
                                    type='button'
                                    onClick={() => deleteItemAtIndex(index)}
                                    aria-label={t('common.remove', { name: pageNameDecoder(page) })}
                                    className='rounded-full p-0.5 hover:bg-foreground/10'
                                >
                                    <X className='size-3' />
                                </button>
                            </Badge>
                        </li>
                    ))}
                </ul>
            ) : (
                <p className='text-sm text-muted-foreground'>{t('common.noData')}</p>
            )}
        </div>
    );
}
