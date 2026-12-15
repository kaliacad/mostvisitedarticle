import { Popover as PopoverPrimitive } from 'radix-ui';

export function Popover({ ...props }) {
    return <PopoverPrimitive.Root data-slot='popover' {...props} />;
}
