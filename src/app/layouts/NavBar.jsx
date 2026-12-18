import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { BookOpen, Bug, ChevronDown, Code, Copyright, MenuIcon, MessageSquare, Users, X } from 'lucide-react';
import LanguageSelector from '../../components/common/LanguageSelector.jsx';
import { cn } from '../../shared/shadcn/utils/cn.js';
import { Button } from '../../shared/shadcn/button/button.jsx';
import { DropdownMenu } from '../../shared/shadcn/dropdown-menu/dropdown-menu.jsx';
import { DropdownMenuTrigger } from '../../shared/shadcn/dropdown-menu/dropdown-menu-trigger.jsx';
import { DropdownMenuContent } from '../../shared/shadcn/dropdown-menu/dropdown-menu-content.jsx';
import { DropdownMenuItem } from '../../shared/shadcn/dropdown-menu/dropdown-menu-item.jsx';

const HELP_LINKS = [
    { href: 'https://meta.wikimedia.org/wiki/Emi_Solution', icon: BookOpen, label: 'common.documentation' },
    { href: 'https://github.com/kaliacad/mostvisitedarticle', icon: Code, label: 'common.viewSource' },
    { href: 'https://github.com/kaliacad/mostvisitedarticle/issues', icon: Bug, label: 'common.reportIssue' },
    { href: 'https://meta.wikimedia.org/w/index.php?title=Talk:Emi_Solution&action=edit&redlink=1', icon: MessageSquare, label: 'common.feedback' },
    { href: 'https://github.com/kaliacad.org/', icon: Users, label: 'common.developedBy' },
    { href: 'https://kaliacademy.org/', icon: Copyright, label: 'common.kaliAcademy' },
];

function HelpMenu() {
    const { t } = useTranslation();
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant='secondary' size='sm'>
                    {t('common.help')}
                    <ChevronDown />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align='end' className='w-56'>
                {HELP_LINKS.map(({ href, icon: Icon, label }) => (
                    <DropdownMenuItem key={href} asChild>
                        <a href={href} target='_blank' rel='noreferrer'>
                            <Icon />
                            {t(label)}
                        </a>
                    </DropdownMenuItem>
                ))}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

function NavLink({ href, active, children }) {
    return (
        <a
            href={href}
            aria-current={active ? 'page' : undefined}
            className={cn(
                'rounded-md px-3 py-2 text-sm font-medium hover:bg-primary-foreground/10',
                active && 'underline decoration-2 underline-offset-8',
            )}
        >
            {children}
        </a>
    );
}

const NavBar = () => {
    const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
    const { t } = useTranslation();
    const pathname = useLocation().pathname.replace(/^\//, '');

    const links = (
        <>
            <NavLink href='/page-views' active={pathname === 'page-views'}>
                {t('nav.pageViews')}
            </NavLink>
            <NavLink href='/top-africa' active={pathname === 'top-africa'}>
                {t('nav.topAfrica')}
            </NavLink>
        </>
    );

    return (
        <header className='fixed inset-x-0 top-0 z-50 bg-primary text-primary-foreground shadow-md'>
            <nav className='mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 md:px-6'>
                <a href='/' className='text-xl font-semibold tracking-tighter'>
                    Emi <span className='hidden font-normal md:inline'>{t('nav.subtitle')}</span>
                </a>

                <div className='hidden items-center gap-2 md:flex'>
                    {links}
                    <LanguageSelector />
                    <HelpMenu />
                </div>

                <Button
                    variant='ghost'
                    size='icon'
                    className='md:hidden'
                    aria-label={t('nav.menu')}
                    aria-expanded={mobileMenuOpen}
                    onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                >
                    {mobileMenuOpen ? <X /> : <MenuIcon />}
                </Button>
            </nav>

            {mobileMenuOpen && (
                <div className='flex flex-col items-start gap-2 border-t border-primary-foreground/20 px-4 py-3 md:hidden'>
                    {links}
                    <div className='flex gap-2'>
                        <LanguageSelector />
                        <HelpMenu />
                    </div>
                </div>
            )}
        </header>
    );
};

export default NavBar;
