import { cn } from '../utils/cn';

export function TableCaption({ className, ...props }) {
    return <caption data-slot='table-caption' className={cn('mt-4 text-sm text-muted-foreground', className)} {...props} />;
}
