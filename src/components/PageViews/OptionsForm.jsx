import { useContext } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'lucide-react';
import PageViewsContext from './Context';
import Interval from './Interval';
import { toast } from 'react-toastify';
import { Button } from '../../shared/shadcn/button/button';
import { Card } from '../../shared/shadcn/card/card';
import { CardHeader } from '../../shared/shadcn/card/card-header';
import { CardTitle } from '../../shared/shadcn/card/card-title';
import { CardContent } from '../../shared/shadcn/card/card-content';
import { Input } from '../../shared/shadcn/input/input';
import { Label } from '../../shared/shadcn/label/label';
import { Select } from '../../shared/shadcn/select/select';
import { SelectTrigger } from '../../shared/shadcn/select/select-trigger';
import { SelectValue } from '../../shared/shadcn/select/select-value';
import { SelectContent } from '../../shared/shadcn/select/select-content';
import { SelectItem } from '../../shared/shadcn/select/select-item';

function SelectField({ id, label, value, onChange, options }) {
    return (
        <div className='flex flex-col gap-2'>
            <Label htmlFor={id}>{label}</Label>
            <Select value={value} onValueChange={onChange}>
                <SelectTrigger id={id} className='w-full'>
                    <SelectValue />
                </SelectTrigger>
                <SelectContent>
                    {options.map(([optionValue, optionLabel]) => (
                        <SelectItem key={optionValue} value={optionValue}>
                            {optionLabel}
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
        </div>
    );
}

const OptionsForm = () => {
    const { dateType, setDateType, project, setProject, platform, setPlatform, agent, setAgent, link } = useContext(PageViewsContext);
    const { t } = useTranslation();

    const handleCopyUrl = () => {
        navigator.clipboard
            .writeText(link)
            .then(() => toast.success(t('common.linkCopied'), { position: 'top-center', hideProgressBar: true, theme: 'dark' }));
    };

    return (
        <Card className='options-form h-fit'>
            <CardHeader>
                <CardTitle>{t('pageViews.title')}</CardTitle>
            </CardHeader>
            <CardContent className='flex flex-col gap-4'>
                <div className='flex flex-col gap-2'>
                    <Label htmlFor='project'>{t('article.project')}</Label>
                    <Input id='project' value={project} onChange={(e) => setProject(e.target.value)} />
                </div>
                <Interval />
                <SelectField
                    id='dateType'
                    label={t('form.date')}
                    value={dateType}
                    onChange={setDateType}
                    options={[
                        ['Daily', 'Daily'],
                        ['Monthly', 'Monthly'],
                    ]}
                />
                <SelectField
                    id='platform'
                    label={t('form.platform')}
                    value={platform}
                    onChange={setPlatform}
                    options={[
                        ['all-access', t('form.allAccess')],
                        ['desktop', t('form.desktop')],
                        ['mobile-web', t('form.mobileWeb')],
                        ['mobile-app', t('form.mobileApp')],
                    ]}
                />
                <SelectField
                    id='agent'
                    label='Agent'
                    value={agent}
                    onChange={setAgent}
                    options={[
                        ['all-agents', t('form.allAccess')],
                        ['user', 'User'],
                        ['spider', 'Spider'],
                        ['automated', 'Bot'],
                    ]}
                />
                <Button type='button' onClick={handleCopyUrl} className='w-full'>
                    <Link />
                    {t('pageViews.copyLink')}
                </Button>
            </CardContent>
        </Card>
    );
};

export default OptionsForm;
