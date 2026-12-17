import { useTranslation } from 'react-i18next';
import { ChevronDown, Download } from 'lucide-react';
import exportToCSV from '../helpers/exportToCSV';
import exportToJSON from '../helpers/exportToJSON';
import { Button } from '../../../shared/shadcn/button/button';
import { DropdownMenu } from '../../../shared/shadcn/dropdown-menu/dropdown-menu';
import { DropdownMenuTrigger } from '../../../shared/shadcn/dropdown-menu/dropdown-menu-trigger';
import { DropdownMenuContent } from '../../../shared/shadcn/dropdown-menu/dropdown-menu-content';
import { DropdownMenuItem } from '../../../shared/shadcn/dropdown-menu/dropdown-menu-item';

const ExportMenu = ({ articles }) => {
    const { t } = useTranslation();

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant='outline'>
                    <Download />
                    {t('common.export')}
                    <ChevronDown />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='start'>
                <DropdownMenuItem onSelect={() => exportToCSV(articles)}>{t('common.exportToCSV')}</DropdownMenuItem>
                <DropdownMenuItem onSelect={() => exportToJSON(articles)}>{t('common.exportToJSON')}</DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default ExportMenu;
