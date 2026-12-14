import { useContext } from 'react';
import PageViewsContext from './Context';
import DatePicker from '../ArticleForm/DatePicker';

// Helper function to format date strings as YYYYMMDD
const stringifyDate = (date) => {
    const [year, month, day] = date.split('-');
    return `${year}${month.padStart(2, '0')}${day.padStart(2, '0')}`;
};

const toInputDate = (date) => `${date.slice(0, 4)}-${date.slice(4, 6)}-${date.slice(6, 8)}`;

export default function Interval() {
    const { dates, setDates } = useContext(PageViewsContext);

    const handleChangeStart = (e) => {
        setDates({ ...dates, start: stringifyDate(e.target.value) });
    };

    const handleChangeEnd = (e) => {
        setDates({ ...dates, end: stringifyDate(e.target.value) });
    };

    return (
        <div>
            <DatePicker onChange={handleChangeStart} label='Start' date={toInputDate(dates.start)} max={toInputDate(dates.end)} />
            <DatePicker onChange={handleChangeEnd} label='End' date={toInputDate(dates.end)} min={toInputDate(dates.start)} />
        </div>
    );
}
