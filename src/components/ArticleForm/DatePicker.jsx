const DatePicker = ({ date, onChange, error, label, min, max }) => {
    return (
        <div className='flex flex-col'>
            <p className='label'>{label}</p>
            <input
                id='fullDate'
                type='date'
                name='date'
                className='text-sm my-2 outline-hidden w-full border py-2 px-1 rounded-sm'
                value={date}
                min={min}
                max={max}
                onChange={onChange}
            />
            {error && <div className='text-red-500'>{error}</div>}
        </div>
    );
};

export default DatePicker;
