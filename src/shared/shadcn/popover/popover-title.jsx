import { cn } from '../utils/cn';

export function PopoverTitle({ className, ...props }) {
    return <div data-slot='popover-title' className={cn('font-medium', className)} {...props} />;
}
