import { NavFooter } from '@/components/nav-footer';
import { NavMain } from '@/components/nav-main';
import { NavUser } from '@/components/nav-user';
import { Sidebar, SidebarContent, SidebarFooter, SidebarHeader, SidebarMenu, SidebarMenuButton, SidebarMenuItem } from '@/components/ui/sidebar';
import { type NavItem, type SharedData } from '@/types';
import { Link, usePage } from '@inertiajs/react';
import {
    ArrowRightLeft,
    ExternalLink,
    FileText,
    FolderTree,
    Gauge,
    Image,
    KeyRound,
    LayoutGrid,
    ListChecks,
    Rocket,
    Search,
    Settings2,
    Users,
    Wrench,
} from 'lucide-react';
import AppLogo from './app-logo';

export function AppSidebar() {
    const { auth, badges, siteUrl } = usePage<SharedData>().props;
    const isAdmin = auth.user.role === 'admin';
    const only = (items: NavItem[]) => items.filter((i) => !i.adminOnly || isAdmin);

    const content: NavItem[] = only([
        { title: 'Tableau de bord', url: '/dashboard', icon: LayoutGrid },
        { title: 'Articles', url: '/posts', icon: FileText, badge: badges?.drafts || null },
        { title: 'Médiathèque', url: '/media', icon: Image },
        { title: 'Catégories', url: '/categories', icon: FolderTree, adminOnly: true },
    ]);
    const seo: NavItem[] = [
        { title: 'Trafic Google', url: '/seo', icon: Search },
        { title: 'Tâches SEO', url: '/seo/tasks', icon: ListChecks, badge: badges?.tasks || null },
        { title: 'Mots-clés', url: '/seo/keywords', icon: KeyRound },
        { title: 'Audit technique', url: '/seo/audit', icon: Gauge },
    ];
    const site: NavItem[] = only([
        { title: 'Redirections', url: '/redirects', icon: ArrowRightLeft, adminOnly: true },
        { title: 'Déploiements', url: '/deploys', icon: Rocket, adminOnly: true },
        { title: 'Utilisateurs', url: '/users', icon: Users, adminOnly: true },
        { title: 'Paramètres', url: '/parametres', icon: Settings2, adminOnly: true },
    ]);

    return (
        <Sidebar collapsible="icon" variant="inset">
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton size="lg" asChild>
                            <Link href="/dashboard" prefetch>
                                <AppLogo />
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>

            <SidebarContent className="gap-2">
                <NavMain items={content} label="Contenu" />
                <NavMain items={seo} label="SEO" />
                <NavMain items={site} label="Site" />
            </SidebarContent>

            <SidebarFooter>
                <NavFooter
                    items={[
                        { title: 'Voir le site', url: siteUrl, icon: ExternalLink },
                        ...(isAdmin ? [] : [{ title: 'Mon compte', url: '/settings/profile', icon: Wrench }]),
                    ]}
                    className="mt-auto"
                />
                <NavUser />
            </SidebarFooter>
        </Sidebar>
    );
}
