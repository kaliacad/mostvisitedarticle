import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../utils/cn';

export function DialogTitle({ className, ...props }) {
    return <DialogPrimitive.Title data-slot='dialog-title' className={cn('text-lg leading-none font-semibold', className)} {...props} />;
}
