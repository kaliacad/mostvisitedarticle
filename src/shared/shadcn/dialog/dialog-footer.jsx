import { Dialog as DialogPrimitive } from 'radix-ui';
import { cn } from '../utils/cn';
import { Button } from '../button/button';

export function DialogFooter({ className, showCloseButton = false, children, ...props }) {
    return (
        <div data-slot='dialog-footer' className={cn('flex flex-col-reverse gap-2 sm:flex-row sm:justify-end', className)} {...props}>
            {children}
            {showCloseButton && (
                <DialogPrimitive.Close asChild>
                    <Button variant='outline'>Close</Button>
                </DialogPrimitive.Close>
            )}
        </div>
    );
}
