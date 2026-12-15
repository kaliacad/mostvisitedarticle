import { cn } from '../utils/cn';

export function Table({ className, ...props }) {
    return (
        <div data-slot='table-container' className='relative w-full overflow-x-auto'>
            <table data-slot='table' className={cn('w-full caption-bottom text-sm', className)} {...props} />
        </div>
    );
}
