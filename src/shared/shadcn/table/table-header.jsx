import { cn } from '../utils/cn';

export function TableHeader({ className, ...props }) {
    return <thead data-slot='table-header' className={cn('[&_tr]:border-b', className)} {...props} />;
}
