import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

export function DropdownMenuPortal({ ...props }) {
    return <DropdownMenuPrimitive.Portal data-slot='dropdown-menu-portal' {...props} />;
}
