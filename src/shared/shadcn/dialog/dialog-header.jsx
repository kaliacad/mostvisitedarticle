import { cn } from '../utils/cn';

export function DialogHeader({ className, ...props }) {
    return <div data-slot='dialog-header' className={cn('flex flex-col gap-2 text-center sm:text-left', className)} {...props} />;
}
