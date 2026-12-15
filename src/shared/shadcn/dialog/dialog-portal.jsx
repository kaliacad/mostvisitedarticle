import { Dialog as DialogPrimitive } from 'radix-ui';

export function DialogPortal({ ...props }) {
    return <DialogPrimitive.Portal data-slot='dialog-portal' {...props} />;
}
