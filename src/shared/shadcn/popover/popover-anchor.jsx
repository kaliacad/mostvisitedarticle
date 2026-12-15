import { Popover as PopoverPrimitive } from 'radix-ui';

export function PopoverAnchor({ ...props }) {
    return <PopoverPrimitive.Anchor data-slot='popover-anchor' {...props} />;
}
