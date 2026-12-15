import { cn } from '../utils/cn';

export function TableRow({ className, ...props }) {
    return (
        <tr
            data-slot='table-row'
            className={cn('border-b transition-colors hover:bg-muted/50 has-aria-expanded:bg-muted/50 data-[state=selected]:bg-muted', className)}
            {...props}
        />
    );
}
