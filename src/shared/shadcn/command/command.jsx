import { Command as CommandPrimitive } from 'cmdk';
import { cn } from '../utils/cn';

export function Command({ className, ...props }) {
    return (
        <CommandPrimitive
            data-slot='command'
            className={cn('flex h-full w-full flex-col overflow-hidden rounded-md bg-popover text-popover-foreground', className)}
            {...props}
        />
    );
}
