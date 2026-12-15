import { cn } from '../utils/cn';

export function TableHead({ className, ...props }) {
    return (
        <th
            data-slot='table-head'
            className={cn(
                'h-10 px-2 text-left align-middle font-medium whitespace-nowrap text-foreground [&:has([role=checkbox])]:pr-0 [&>[role=checkbox]]:translate-y-[2px]',
                className,
            )}
            {...props}
        />
    );
}
