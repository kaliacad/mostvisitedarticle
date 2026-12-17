import { useTranslation } from 'react-i18next';
import { Link } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '../../../shared/shadcn/button/button';

const PermanentLinkButton = ({ link }) => {
    const { t } = useTranslation();

    async function handleCopyUrl() {
        await navigator.clipboard.writeText(link).then(() => toast.success(t('common.linkCopied'), { position: 'top-center' }));
    }

    return (
        <Button variant='outline' onClick={handleCopyUrl}>
            <Link />
            {t('common.permanentLink')}
        </Button>
    );
};

export default PermanentLinkButton;
