import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

export function DropdownMenuGroup({ ...props }) {
    return <DropdownMenuPrimitive.Group data-slot='dropdown-menu-group' {...props} />;
}
