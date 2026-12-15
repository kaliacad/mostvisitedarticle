import { cn } from '../utils/cn';

export function CardContent({ className, ...props }) {
    return <div data-slot='card-content' className={cn('px-6', className)} {...props} />;
}
