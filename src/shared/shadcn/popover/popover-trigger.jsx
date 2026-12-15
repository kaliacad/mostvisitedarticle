import { Popover as PopoverPrimitive } from 'radix-ui';

export function PopoverTrigger({ ...props }) {
    return <PopoverPrimitive.Trigger data-slot='popover-trigger' {...props} />;
}
