import { Slot } from 'radix-ui';
import { cn } from '../utils/cn';
import { buttonVariants } from './button-variants';

export function Button({ className, variant = 'default', size = 'default', asChild = false, ...props }) {
    const Comp = asChild ? Slot.Root : 'button';

    return (
        <Comp data-slot='button' data-variant={variant} data-size={size} className={cn(buttonVariants({ variant, size, className }))} {...props} />
    );
}
