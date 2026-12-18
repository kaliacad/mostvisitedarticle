import { BookOpen, Bug, Code, Copyright, MessageSquare, Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';

export function Footer({ imageCredit } = {}) {
    const { t } = useTranslation();

    return (
        <footer className='border-t bg-background/95 backdrop-blur-sm'>
            <div className='mx-auto max-w-7xl px-4 py-4 md:px-6'>
                <div className='flex flex-wrap justify-center gap-4 text-sm md:justify-between'>
                    <FooterLink href='https://meta.wikimedia.org/wiki/Emi_Solution' icon={BookOpen} label={t('footer.documentation')} />
                    <FooterLink href='https://github.com/kaliacad/mostvisitedarticle' icon={Code} label={t('footer.viewSource')} />
                    <FooterLink href='https://github.com/kaliacad/mostvisitedarticle/issues' icon={Bug} label={t('footer.reportIssue')} />
                    <FooterLink
                        href='https://meta.wikimedia.org/w/index.php?title=Talk:Emi_Solution&action=edit&redlink=1'
                        icon={MessageSquare}
                        label={t('footer.feedback')}
                    />
                    <FooterLink href='https://github.com/kaliacad.org/' icon={Users} label={t('footer.developedBy')} />
                    <FooterLink href='https://kaliacademy.org/' icon={Copyright} label={t('footer.kaliAcademy')} />
                </div>
                {imageCredit && (
                    <div className='mt-3 flex flex-wrap justify-center gap-2 text-xs text-muted-foreground'>
                        <span>{t('footer.backgroundCredit')}</span>
                        <a href={imageCredit.url} target='_blank' rel='noopener noreferrer' className='text-primary hover:underline'>
                            {imageCredit.author}
                        </a>
                        <span>• {imageCredit.license}</span>
                    </div>
                )}
            </div>
        </footer>
    );
}

function FooterLink({ href, icon: Icon, label }) {
    return (
        <a
            href={href}
            target='_blank'
            rel='noreferrer'
            aria-label={label}
            className='flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground'
        >
            <Icon className='size-4' />
            <span className='hidden sm:inline'>{label}</span>
        </a>
    );
}
