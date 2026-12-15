import { Dialog as DialogPrimitive } from 'radix-ui';

export function DialogClose({ ...props }) {
    return <DialogPrimitive.Close data-slot='dialog-close' {...props} />;
}
