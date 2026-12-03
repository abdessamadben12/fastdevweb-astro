import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import AppLayout from '@/layouts/app-layout';
import { relative } from '@/lib/format';
import { type SharedData } from '@/types';
import { Head, router, useForm, usePage } from '@inertiajs/react';
import { ShieldCheck, ShieldOff, Trash2 } from 'lucide-react';

type U = { id: number; name: string; email: string; role: 'admin' | 'editor'; two_factor: boolean; last_login_at: string | null };
type A = { id: number; action: string; description: string | null; user: string | null; ip: string | null; created_at: string };

const ROLE_HELP = { admin: 'Tout : publier, paramètres, utilisateurs', editor: 'Rédige les brouillons, ne publie pas' };

export default function Users({ users, activity }: { users: U[]; activity: A[] }) {
    const { auth } = usePage<SharedData>().props;
    const form = useForm({ name: '', email: '', role: 'editor', password: '' });

    return (
        <AppLayout breadcrumbs={[{ title: 'Utilisateurs', href: '/users' }]}>
            <Head title="Utilisateurs" />
            <Page>
                <PageHeader title="Utilisateurs" description={`Administrateur : ${ROLE_HELP.admin}. Éditeur : ${ROLE_HELP.editor}.`} />
                <div className="border-sidebar-border/70 overflow-x-auto rounded-xl border">
                    <table className="w-full text-sm">
                        <thead className="bg-muted/50 text-muted-foreground text-left text-xs">
                            <tr>
                                <th className="px-4 py-2.5 font-medium">Nom</th>
                                <th className="px-4 py-2.5 font-medium">Email</th>
                                <th className="px-4 py-2.5 font-medium">Rôle</th>
                                <th className="px-4 py-2.5 font-medium">2FA</th>
                                <th className="px-4 py-2.5 font-medium">Dernière connexion</th>
                                <th className="px-4 py-2.5" />
                            </tr>
                        </thead>
                        <tbody>
                            {users.map((u) => (
                                <UserRow key={u.id} user={u} isMe={u.id === auth.user.id} />
                            ))}
                        </tbody>
                    </table>
                </div>

                <div className="grid gap-6 lg:grid-cols-2">
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Ajouter un compte</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <form
                                className="grid gap-3"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    form.post(route('users.store'), { preserveScroll: true, onSuccess: () => form.reset() });
                                }}
                            >
                                <Input placeholder="Nom" value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} />
                                {form.errors.name && <p className="text-xs text-red-600">{form.errors.name}</p>}
                                <Input
                                    type="email"
                                    placeholder="Email"
                                    value={form.data.email}
                                    onChange={(e) => form.setData('email', e.target.value)}
                                />
                                {form.errors.email && <p className="text-xs text-red-600">{form.errors.email}</p>}
                                <select
                                    className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                    value={form.data.role}
                                    onChange={(e) => form.setData('role', e.target.value)}
                                >
                                    <option value="editor">Éditeur</option>
                                    <option value="admin">Administrateur</option>
                                </select>
                                <Input
                                    type="text"
                                    autoComplete="new-password"
                                    placeholder="Mot de passe temporaire (12 caractères, lettres et chiffres)"
                                    value={form.data.password}
                                    onChange={(e) => form.setData('password', e.target.value)}
                                />
                                {form.errors.password && <p className="text-xs text-red-600">{form.errors.password}</p>}
                                <Button type="submit" disabled={form.processing} className="justify-self-start">
                                    Créer le compte
                                </Button>
                            </form>
                        </CardContent>
                    </Card>
                    <Card>
                        <CardHeader className="pb-3">
                            <CardTitle className="text-base">Journal d'activité</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <ul className="max-h-96 space-y-1.5 overflow-y-auto text-xs">
                                {activity.map((a) => (
                                    <li key={a.id} className="flex gap-2">
                                        <span className="text-muted-foreground w-24 shrink-0">{relative(a.created_at)}</span>
                                        <span className="w-24 shrink-0 font-medium">{a.user ?? 'Système'}</span>
                                        <span className="font-mono">{a.action}</span>
                                        <span className="text-muted-foreground truncate">{a.description}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                    </Card>
                </div>
            </Page>
        </AppLayout>
    );
}

function UserRow({ user, isMe }: { user: U; isMe: boolean }) {
    const form = useForm({ name: user.name, role: user.role, password: '', reset_two_factor: false as boolean });
    return (
        <tr className="border-t">
            <td className="px-4 py-2.5">
                <Input value={form.data.name} onChange={(e) => form.setData('name', e.target.value)} className="h-9" />
            </td>
            <td className="px-4 py-2.5">{user.email}</td>
            <td className="px-4 py-2.5">
                <select
                    className="border-input bg-background h-9 rounded-md border px-2 text-sm"
                    value={form.data.role}
                    disabled={isMe}
                    onChange={(e) => form.setData('role', e.target.value as U['role'])}
                >
                    <option value="editor">Éditeur</option>
                    <option value="admin">Administrateur</option>
                </select>
            </td>
            <td className="px-4 py-2.5">
                {user.two_factor ? <ShieldCheck className="size-4 text-emerald-600" /> : <ShieldOff className="text-muted-foreground size-4" />}
                {user.two_factor && !isMe && (
                    <label className="mt-1 flex items-center gap-1 text-[11px]">
                        <Checkbox checked={form.data.reset_two_factor} onCheckedChange={(v) => form.setData('reset_two_factor', v === true)} />{' '}
                        réinitialiser
                    </label>
                )}
            </td>
            <td className="text-muted-foreground px-4 py-2.5">{relative(user.last_login_at)}</td>
            <td className="space-x-1 px-4 py-2.5 text-right whitespace-nowrap">
                <Input
                    type="text"
                    autoComplete="new-password"
                    placeholder="Nouveau mot de passe"
                    value={form.data.password}
                    onChange={(e) => form.setData('password', e.target.value)}
                    className="inline-block h-9 w-44"
                />
                <Button
                    size="sm"
                    variant="outline"
                    disabled={!form.isDirty || form.processing}
                    onClick={() => form.put(route('users.update', user.id), { preserveScroll: true, onSuccess: () => form.setData('password', '') })}
                >
                    Enregistrer
                </Button>
                {!isMe && (
                    <Button
                        size="icon"
                        variant="ghost"
                        aria-label="Supprimer"
                        onClick={() =>
                            confirm(`Supprimer le compte ${user.email} ?`) && router.delete(route('users.destroy', user.id), { preserveScroll: true })
                        }
                    >
                        <Trash2 />
                    </Button>
                )}
                {form.errors.password && <p className="text-left text-xs text-red-600">{form.errors.password}</p>}
            </td>
        </tr>
    );
}
