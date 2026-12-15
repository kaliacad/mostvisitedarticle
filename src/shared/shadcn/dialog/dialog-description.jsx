import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../utils/cn';

export function DialogDescription({ className, ...props }) {
    return <DialogPrimitive.Description data-slot='dialog-description' className={cn('text-sm text-muted-foreground', className)} {...props} />;
}
