import { Toggle as TogglePrimitive } from 'radix-ui';
import { cn } from '../utils/cn';
import { toggleVariants } from './toggle-variants';

export function Toggle({ className, variant, size, ...props }) {
    return <TogglePrimitive.Root data-slot='toggle' className={cn(toggleVariants({ variant, size, className }))} {...props} />;
}
