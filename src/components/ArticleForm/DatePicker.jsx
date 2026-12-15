import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarIcon } from 'lucide-react';
import { ar, de, enUS, es, fr, hi, it, ja, nl, pt, ru, zhCN } from 'react-day-picker/locale';
import { Button } from '../../shared/shadcn/button/button';
import { Calendar } from '../../shared/shadcn/calendar/calendar';
import { Label } from '../../shared/shadcn/label/label';
import { Popover } from '../../shared/shadcn/popover/popover';
import { PopoverContent } from '../../shared/shadcn/popover/popover-content';
import { PopoverTrigger } from '../../shared/shadcn/popover/popover-trigger';

// The calendar has no Swahili, so it falls back to English
const calendarLocales = { ar, de, en: enUS, es, fr, hi, it, ja, nl, pt, ru, zh: zhCN };

// Dates travel as YYYY-MM-DD strings and are read as local days, so no time zone shifts them
const toDate = (value) => {
    if (!value) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};
const toValue = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

// Wikimedia's pageview data starts in July 2015
const FIRST_MONTH = new Date(2015, 6);

// onChange receives the picked day as YYYY-MM-DD
const DatePicker = ({ id, date, onChange, error, label, min, max }) => {
    const { i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const language = i18n.resolvedLanguage || i18n.language;
    const selected = toDate(date);
    const [first, last] = [toDate(min), toDate(max)];
    const disabled = [first && { before: first }, last && { after: last }].filter(Boolean);

    return (
        <div className='flex flex-col gap-2'>
            {label && <Label htmlFor={id}>{label}</Label>}
            <Popover open={open} onOpenChange={setOpen}>
                <PopoverTrigger asChild>
                    <Button id={id} variant='outline' className='justify-between font-normal'>
                        {selected ? new Intl.DateTimeFormat(language, { dateStyle: 'medium' }).format(selected) : ''}
                        <CalendarIcon />
                    </Button>
                </PopoverTrigger>
                <PopoverContent className='w-auto overflow-hidden p-0' align='start'>
                    <Calendar
                        mode='single'
                        captionLayout='dropdown'
                        selected={selected}
                        defaultMonth={selected}
                        startMonth={first ?? FIRST_MONTH}
                        endMonth={last ?? new Date()}
                        disabled={disabled}
                        locale={calendarLocales[language] ?? enUS}
                        dir={i18n.dir(language)}
                        onSelect={(day) => {
                            if (!day) return;
                            onChange(toValue(day));
                            setOpen(false);
                        }}
                    />
                </PopoverContent>
            </Popover>
            {error && <p className='text-sm text-destructive'>{error}</p>}
        </div>
    );
};

export default DatePicker;
