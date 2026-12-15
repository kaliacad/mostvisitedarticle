import { Slot } from 'radix-ui';
import { cn } from '../utils/cn';
import { badgeVariants } from './badge-variants';

export function Badge({ className, variant = 'default', asChild = false, ...props }) {
    const Comp = asChild ? Slot.Root : 'span';
    return <Comp data-slot='badge' data-variant={variant} className={cn(badgeVariants({ variant }), className)} {...props} />;
}
