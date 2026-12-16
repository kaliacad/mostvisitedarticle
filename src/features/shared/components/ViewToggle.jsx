import { LayoutGrid, List } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { ToggleGroup } from '../../../shared/shadcn/toggle-group/toggle-group';
import { ToggleGroupItem } from '../../../shared/shadcn/toggle-group/toggle-group-item';

// Switches the results between cards ('card') and a table ('list')
export default function ViewToggle({ view, onChange }) {
    const { t } = useTranslation();
    return (
        <ToggleGroup type='single' variant='outline' value={view} onValueChange={(value) => value && onChange(value)}>
            <ToggleGroupItem value='card' aria-label={t('common.cardView')}>
                <LayoutGrid />
            </ToggleGroupItem>
            <ToggleGroupItem value='list' aria-label={t('common.listView')}>
                <List />
            </ToggleGroupItem>
        </ToggleGroup>
    );
}
