import { Command as CommandPrimitive } from 'cmdk';
import { cn } from '../utils/cn';

export function CommandGroup({ className, ...props }) {
    return (
        <CommandPrimitive.Group
            data-slot='command-group'
            className={cn(
                'overflow-hidden p-1 text-foreground [&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:py-1.5 [&_[cmdk-group-heading]]:text-xs [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:text-muted-foreground',
                className,
            )}
            {...props}
        />
    );
}
