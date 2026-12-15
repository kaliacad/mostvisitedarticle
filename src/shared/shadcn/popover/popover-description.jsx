import { cn } from '../utils/cn';

export function PopoverDescription({ className, ...props }) {
    return <p data-slot='popover-description' className={cn('text-muted-foreground', className)} {...props} />;
}
