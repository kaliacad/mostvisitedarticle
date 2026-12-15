import { cn } from '../utils/cn';

export function DropdownMenuShortcut({ className, ...props }) {
    return <span data-slot='dropdown-menu-shortcut' className={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...props} />;
}
