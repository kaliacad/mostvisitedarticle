import { cn } from '../utils/cn';

export function CardFooter({ className, ...props }) {
    return <div data-slot='card-footer' className={cn('flex items-center px-6 [.border-t]:pt-6', className)} {...props} />;
}
