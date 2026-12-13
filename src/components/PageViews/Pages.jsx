import { useContext, useRef, useState, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
import PageViewsContext from './Context';
import pageNameDecoder from '../../helpers/pageNameDecoder';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faAdd, faXmark } from '@fortawesome/free-solid-svg-icons';

export default function Pages() {
    const { pages, setPages, project } = useContext(PageViewsContext);
    const { t } = useTranslation();
    const inputRef = useRef(null);
    const [query, setQuery] = useState('');
    const [suggestions, setSuggestions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const [activeIndex, setActiveIndex] = useState(-1);
    const listboxId = useId();
    const optionId = (i) => `${listboxId}-option-${i}`;
    const showList = isOpen && (suggestions.length > 0 || isLoading);

    const handleSubmit = (e) => {
        e.preventDefault();
        const value = query.trim();
        if (!value) return;
        if (!pages.includes(value)) setPages([...pages, value]);
        setQuery('');
        setSuggestions([]);
    };

    function deleteItemAtIndex(i) {
        const newPages = [...pages];
        if (i === 0) {
            newPages.pop();
        } else {
            newPages.splice(i, 1);
        }

        setPages(newPages);
    }

    // Debounced fetch for Wikipedia OpenSearch
    // Replace the useEffect hook with this version that includes 'project' in the dependency array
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
                    const merged = titles.map((title, i) => ({ title, url: urls[i] || '' }));
                    setSuggestions(merged);
                    // Highlight the first suggestion so Enter picks it right away
                    setActiveIndex(merged.length > 0 ? 0 : -1);
                })
                .catch((err) => {
                    if (err.name !== 'AbortError') {
                        // You might want to handle the error here
                    }
                })
                .finally(() => setIsLoading(false));
        }, 300);

        return () => {
            controller.abort();
            clearTimeout(timeout);
        };
    }, [query, project]);

    const handleSelectSuggestion = (title) => {
        if (!pages.includes(title)) setPages([...pages, title]);
        setQuery('');
        setSuggestions([]);
        setActiveIndex(-1);
        inputRef.current?.focus();
    };

    // Keep the highlighted option visible when the list scrolls
    useEffect(() => {
        if (activeIndex < 0) return;
        document.getElementById(optionId(activeIndex))?.scrollIntoView({ block: 'nearest' });
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [activeIndex]);

    // Keyboard support (ARIA combobox pattern)
    const handleKeyDown = (e) => {
        const count = suggestions.length;
        switch (e.key) {
            case 'ArrowDown':
                if (count === 0) return;
                e.preventDefault();
                setIsOpen(true);
                setActiveIndex((i) => (i + 1) % count);
                break;
            case 'ArrowUp':
                if (count === 0) return;
                e.preventDefault();
                setIsOpen(true);
                setActiveIndex((i) => (i <= 0 ? count - 1 : i - 1));
                break;
            case 'Enter':
                if (showList && activeIndex >= 0 && activeIndex < count) {
                    e.preventDefault();
                    handleSelectSuggestion(suggestions[activeIndex].title);
                }
                break;
            case 'Escape':
                if (showList) {
                    e.preventDefault();
                    setIsOpen(false);
                    setActiveIndex(-1);
                }
                break;
            default:
                break;
        }
    };

    return (
        <div className='flex my-3 gap-4 flex-wrap'>
            <form onSubmit={handleSubmit} method='POST' className='flex gap-3 flex-wrap relative w-full max-w-lg'>
                <input
                    type='text'
                    className='page-input w-[320px]'
                    name='page'
                    ref={inputRef}
                    value={query}
                    onChange={(e) => {
                        setQuery(e.target.value);
                        setIsOpen(true);
                        setActiveIndex(-1);
                    }}
                    onKeyDown={handleKeyDown}
                    onBlur={() => setIsOpen(false)}
                    placeholder={t('pageViews.selectArticle')}
                    autoComplete='off'
                    role='combobox'
                    aria-autocomplete='list'
                    aria-expanded={showList}
                    aria-controls={listboxId}
                    aria-activedescendant={showList && activeIndex >= 0 ? optionId(activeIndex) : undefined}
                />
                <button type='submit' className='bg-blue-500 text-white px-4 py-2 rounded'>
                    <FontAwesomeIcon icon={faAdd} />
                </button>

                <ul
                    id={listboxId}
                    role='listbox'
                    aria-busy={isLoading}
                    hidden={!showList}
                    // Keep focus in the input when clicking an option (otherwise onBlur closes the list first)
                    onMouseDown={(e) => e.preventDefault()}
                    className='absolute left-0 mt-12 w-[320px] bg-white border border-gray-200 rounded shadow max-h-56 overflow-auto z-50'
                >
                    {isLoading && (
                        <li role='presentation' className='p-2 text-sm text-gray-500'>
                            {t('common.loading') || 'Loading...'}
                        </li>
                    )}
                    {suggestions.map((s, i) => (
                        <li
                            key={s.title}
                            id={optionId(i)}
                            role='option'
                            aria-selected={i === activeIndex}
                            className={`p-2 cursor-pointer text-sm ${i === activeIndex ? 'bg-gray-200' : 'hover:bg-gray-100'}`}
                            onClick={() => handleSelectSuggestion(s.title)}
                        >
                            <div className='font-medium'>{s.title}</div>
                            {s.url && <div className='text-xs text-gray-500'>{s.url}</div>}
                        </li>
                    ))}
                </ul>
            </form>
            <div className='list-none flex flex-wrap gap-1'>
                {pages.map((page, index) => (
                    <span
                        key={index}
                        className='border-1 solid flex justify-center text-[12px] items-center h-6 border-[#ccc] p-1 bg-blue-300 rounded-lg'
                    >
                        <span>{pageNameDecoder(page)}</span>
                        <button onClick={() => deleteItemAtIndex(index)} className='flex justify-center text-[12px] bg-transparent !p-0'>
                            <FontAwesomeIcon icon={faXmark} className='pl-1' />
                        </button>
                    </span>
                ))}
            </div>
            {pages.length === 0 && <div className='text-gray-500'>{t('common.noData')}</div>}
        </div>
    );
}
