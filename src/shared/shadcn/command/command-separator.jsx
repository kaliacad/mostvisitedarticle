import { Command as CommandPrimitive } from 'cmdk';
import { cn } from '../utils/cn';

export function CommandSeparator({ className, ...props }) {
    return <CommandPrimitive.Separator data-slot='command-separator' className={cn('-mx-1 h-px bg-border', className)} {...props} />;
}
