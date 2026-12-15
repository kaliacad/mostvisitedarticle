import { Dialog as DialogPrimitive } from 'radix-ui';

export function DialogTrigger({ ...props }) {
    return <DialogPrimitive.Trigger data-slot='dialog-trigger' {...props} />;
}
