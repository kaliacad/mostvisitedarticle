import { cn } from '../utils/cn';

export function PopoverHeader({ className, ...props }) {
    return <div data-slot='popover-header' className={cn('flex flex-col gap-1 text-sm', className)} {...props} />;
}
