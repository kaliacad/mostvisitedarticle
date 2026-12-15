import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';
import { Select } from '../../shared/shadcn/select/select';
import { SelectTrigger } from '../../shared/shadcn/select/select-trigger';
import { SelectValue } from '../../shared/shadcn/select/select-value';
import { SelectContent } from '../../shared/shadcn/select/select-content';
import { SelectItem } from '../../shared/shadcn/select/select-item';

const languages = [
    { code: 'en', name: 'English' },
    { code: 'fr', name: 'Français' },
    { code: 'es', name: 'Español' },
    { code: 'de', name: 'Deutsch' },
    { code: 'it', name: 'Italiano' },
    { code: 'pt', name: 'Português' },
    { code: 'ru', name: 'Русский' },
    { code: 'ja', name: '日本語' },
    { code: 'zh', name: '中文' },
    { code: 'ar', name: 'العربية' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'nl', name: 'Nederlands' },
    { code: 'sw', name: 'Kiswahili' },
];

export default function LanguageSelector() {
    const { i18n } = useTranslation();

    return (
        <Select value={i18n.resolvedLanguage || 'en'} onValueChange={(lng) => i18n.changeLanguage(lng)}>
            {/* shadcn's trigger has its own dark background, which would fade it on the navigation bar */}
            <SelectTrigger
                size='sm'
                aria-label='Language'
                className='border-transparent bg-secondary text-secondary-foreground hover:bg-secondary/80 dark:bg-secondary dark:hover:bg-secondary/80'
            >
                <Globe />
                <SelectValue />
            </SelectTrigger>
            <SelectContent align='end'>
                {languages.map((lang) => (
                    <SelectItem key={lang.code} value={lang.code} lang={lang.code}>
                        {lang.name}
                    </SelectItem>
                ))}
            </SelectContent>
        </Select>
    );
}
