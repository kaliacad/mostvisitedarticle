import { cn } from '../utils/cn';

export function CardTitle({ className, ...props }) {
    return <div data-slot='card-title' className={cn('leading-none font-semibold', className)} {...props} />;
}
