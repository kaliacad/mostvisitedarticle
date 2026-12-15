import { Select as SelectPrimitive } from 'radix-ui';

export function SelectGroup({ ...props }) {
    return <SelectPrimitive.Group data-slot='select-group' {...props} />;
}
