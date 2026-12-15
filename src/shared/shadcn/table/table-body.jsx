import { cn } from '../utils/cn';

export function TableBody({ className, ...props }) {
    return <tbody data-slot='table-body' className={cn('[&_tr:last-child]:border-0', className)} {...props} />;
}
