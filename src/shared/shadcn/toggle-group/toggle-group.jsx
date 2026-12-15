import { ToggleGroup as ToggleGroupPrimitive } from 'radix-ui';
import { cn } from '../utils/cn';
import { ToggleGroupContext } from './toggle-group-context';

export function ToggleGroup({ className, variant, size, spacing = 0, children, ...props }) {
    return (
        <ToggleGroupPrimitive.Root
            data-slot='toggle-group'
            data-variant={variant}
            data-size={size}
            data-spacing={spacing}
            style={{ '--gap': spacing }}
            className={cn(
                'group/toggle-group flex w-fit items-center gap-[--spacing(var(--gap))] rounded-md data-[spacing=default]:data-[variant=outline]:shadow-xs',
                className,
            )}
            {...props}
        >
            <ToggleGroupContext.Provider value={{ variant, size, spacing }}>{children}</ToggleGroupContext.Provider>
        </ToggleGroupPrimitive.Root>
    );
}
