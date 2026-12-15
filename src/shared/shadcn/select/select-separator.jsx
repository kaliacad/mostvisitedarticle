import { Select as SelectPrimitive } from 'radix-ui';
import { cn } from '../utils/cn';

export function SelectSeparator({ className, ...props }) {
    return (
        <SelectPrimitive.Separator
            data-slot='select-separator'
            className={cn('pointer-events-none -mx-1 my-1 h-px bg-border', className)}
            {...props}
        />
    );
}
