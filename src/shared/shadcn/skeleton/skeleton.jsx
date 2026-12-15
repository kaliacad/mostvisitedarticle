import { cn } from '../utils/cn';

export function Skeleton({ className, ...props }) {
    return <div data-slot='skeleton' className={cn('animate-pulse rounded-md bg-accent', className)} {...props} />;
}
