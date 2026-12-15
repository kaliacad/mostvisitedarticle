import { cn } from '../utils/cn';

export function CardDescription({ className, ...props }) {
    return <div data-slot='card-description' className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
