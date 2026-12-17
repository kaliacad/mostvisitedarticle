import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { CalendarIcon } from 'lucide-react';
import { ar, de, enUS, es, fr, hi, it, ja, nl, pt, ru, zhCN } from 'react-day-picker/locale';
import { Button } from '../../../shared/shadcn/button/button';
import { Calendar } from '../../../shared/shadcn/calendar/calendar';
import { Label } from '../../../shared/shadcn/label/label';
import { Popover } from '../../../shared/shadcn/popover/popover';
import { PopoverContent } from '../../../shared/shadcn/popover/popover-content';
import { PopoverTrigger } from '../../../shared/shadcn/popover/popover-trigger';

const calendarLocales = { ar, de, en: enUS, es, fr, hi, it, ja, nl, pt, ru, zh: zhCN };

// Dates travel as YYYY-MM-DD strings and are read as local days, so no time zone shifts them
const toDate = (value) => {
    if (!value) return undefined;
    const [year, month, day] = value.split('-').map(Number);
    return new Date(year, month - 1, day);
};
const toValue = (date) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, '0'), String(date.getDate()).padStart(2, '0')].join('-');

// The calendar's date library has no Swahili, so its dates are named by the browser and its words come from our translations
const fullDate = (date) => new Intl.DateTimeFormat('sw', { dateStyle: 'full' }).format(date);
const monthAndYear = (month) => new Intl.DateTimeFormat('sw', { month: 'long', year: 'numeric' }).format(month);
const swahiliCalendar = (t) => ({
    weekStartsOn: 1,
    formatters: {
        formatCaption: monthAndYear,
        formatWeekdayName: (weekday) => new Intl.DateTimeFormat('sw', { weekday: 'narrow' }).format(weekday),
    },
    labels: {
        labelDayButton: (date, { today, selected }) => {
            const label = today ? t('calendar.today', { date: fullDate(date) }) : fullDate(date);
            return selected ? t('calendar.selected', { date: label }) : label;
        },
        labelGridcell: (date, modifiers) => (modifiers?.today ? t('calendar.today', { date: fullDate(date) }) : fullDate(date)),
        labelGrid: monthAndYear,
        labelWeekday: (weekday) => new Intl.DateTimeFormat('sw', { weekday: 'long' }).format(weekday),
        labelMonthDropdown: () => t('calendar.chooseMonth'),
        labelYearDropdown: () => t('calendar.chooseYear'),
        labelNext: () => t('calendar.nextMonth'),
        labelPrevious: () => t('calendar.previousMonth'),
        labelNav: () => t('calendar.navigation'),
    },
});

// Wikimedia's pageview data starts in July 2015
const FIRST_MONTH = new Date(2015, 6);

// onChange receives the picked day as YYYY-MM-DD
const DatePicker = ({ id, date, onChange, error, label, min, max }) => {
    const { t, i18n } = useTranslation();
    const [open, setOpen] = useState(false);
    const language = i18n.resolvedLanguage || i18n.language;
    const selected = toDate(date);
    const [first, last] = [toDate(min), toDate(max)];
    const swahili = language === 'sw' ? swahiliCalendar(t) : {};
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
                        formatters={{
                            ...swahili.formatters,
                            // shadcn's calendar names months in the browser's language, not the app's
                            formatMonthDropdown: (month) => new Intl.DateTimeFormat(language, { month: 'short' }).format(month),
                        }}
                        labels={swahili.labels}
                        weekStartsOn={swahili.weekStartsOn}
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
