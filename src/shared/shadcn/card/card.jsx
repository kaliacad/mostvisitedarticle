import { cn } from '../utils/cn';

export function Card({ className, ...props }) {
    return (
        <div
            data-slot='card'
            className={cn('flex flex-col gap-6 rounded-xl border bg-card py-6 text-card-foreground shadow-sm', className)}
            {...props}
        />
    );
}
