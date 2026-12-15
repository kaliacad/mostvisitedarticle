import { cn } from '../utils/cn';

export function TableFooter({ className, ...props }) {
    return <tfoot data-slot='table-footer' className={cn('border-t bg-muted/50 font-medium [&>tr]:last:border-b-0', className)} {...props} />;
}
