import { DropdownMenu as DropdownMenuPrimitive } from 'radix-ui';

export function DropdownMenuSub({ ...props }) {
    return <DropdownMenuPrimitive.Sub data-slot='dropdown-menu-sub' {...props} />;
}
