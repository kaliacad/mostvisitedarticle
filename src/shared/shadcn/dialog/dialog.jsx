import { Dialog as DialogPrimitive } from 'radix-ui';

export function Dialog({ ...props }) {
    return <DialogPrimitive.Root data-slot='dialog' {...props} />;
}
