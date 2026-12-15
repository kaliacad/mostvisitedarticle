import { cn } from '../utils/cn';

export function CommandShortcut({ className, ...props }) {
    return <span data-slot='command-shortcut' className={cn('ml-auto text-xs tracking-widest text-muted-foreground', className)} {...props} />;
}
