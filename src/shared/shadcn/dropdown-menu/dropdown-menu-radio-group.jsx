import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

export function DropdownMenuRadioGroup({ ...props }) {
    return <DropdownMenuPrimitive.RadioGroup data-slot='dropdown-menu-radio-group' {...props} />;
}
