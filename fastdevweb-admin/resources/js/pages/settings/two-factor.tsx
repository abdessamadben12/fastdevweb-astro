import HeadingSmall from '@/components/heading-small';
import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AppLayout from '@/layouts/app-layout';
import SettingsLayout from '@/layouts/settings/layout';
import { Head, router, useForm } from '@inertiajs/react';
import { ShieldCheck } from 'lucide-react';

type Props = { enabled: boolean; pending: boolean; qrCode: string | null; secret: string | null; recoveryCodes: string[] | null; required: boolean };

export default function TwoFactor({ enabled, pending, qrCode, secret, recoveryCodes, required }: Props) {
    const confirm = useForm({ code: '' });
    const pwd = useForm({ password: '' });

    return (
        <AppLayout breadcrumbs={[{ title: 'Double authentification', href: '/settings/two-factor' }]}>
            <Head title="Double authentification" />
            <SettingsLayout>
                <div className="space-y-6">
                    <HeadingSmall
                        title="Double authentification (2FA)"
                        description="En plus du mot de passe, un code à 6 chiffres de votre téléphone est demandé à chaque connexion (Google Authenticator, Microsoft Authenticator, 1Password…)."
                    />
                    {required && !enabled && (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            Obligatoire pour les administrateurs : activez-la pour accéder au tableau de bord.
                        </p>
                    )}

                    {enabled ? (
                        <div className="space-y-4">
                            <p className="flex items-center gap-2 text-sm font-medium text-emerald-700">
                                <ShieldCheck className="size-5" /> Activée
                            </p>
                            {recoveryCodes && <RecoveryCodes codes={recoveryCodes} />}
                            <div className="grid max-w-sm gap-2">
                                <Label htmlFor="password">Mot de passe (pour les actions ci-dessous)</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    value={pwd.data.password}
                                    onChange={(e) => pwd.setData('password', e.target.value)}
                                />
                                <InputError message={pwd.errors.password} />
                                <div className="flex gap-2">
                                    <Button
                                        variant="outline"
                                        onClick={() =>
                                            pwd.post(route('two-factor.recovery-codes'), { preserveScroll: true, onSuccess: () => pwd.reset() })
                                        }
                                    >
                                        Nouveaux codes de secours
                                    </Button>
                                    {!required && (
                                        <Button
                                            variant="destructive"
                                            onClick={() =>
                                                pwd.delete(route('two-factor.disable'), { preserveScroll: true, onSuccess: () => pwd.reset() })
                                            }
                                        >
                                            Désactiver
                                        </Button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : pending && qrCode ? (
                        <div className="space-y-4">
                            <p className="text-sm">1. Scannez ce QR code avec votre application d'authentification.</p>
                            <div className="inline-block rounded-lg border bg-white p-3" dangerouslySetInnerHTML={{ __html: qrCode }} />
                            <p className="text-muted-foreground text-xs">
                                Ou saisissez la clé : <code className="bg-muted rounded px-1">{secret}</code>
                            </p>
                            <form
                                className="grid max-w-xs gap-2"
                                onSubmit={(e) => {
                                    e.preventDefault();
                                    confirm.post(route('two-factor.confirm'), { preserveScroll: true });
                                }}
                            >
                                <Label htmlFor="code">2. Saisissez le code affiché</Label>
                                <Input
                                    id="code"
                                    inputMode="numeric"
                                    autoComplete="one-time-code"
                                    maxLength={6}
                                    value={confirm.data.code}
                                    onChange={(e) => confirm.setData('code', e.target.value.replace(/\D/g, ''))}
                                />
                                <InputError message={confirm.errors.code} />
                                <Button type="submit" disabled={confirm.processing}>
                                    Confirmer
                                </Button>
                            </form>
                        </div>
                    ) : (
                        <Button onClick={() => router.post(route('two-factor.enable'), {}, { preserveScroll: true })}>
                            Activer la double authentification
                        </Button>
                    )}
                </div>
            </SettingsLayout>
        </AppLayout>
    );
}

function RecoveryCodes({ codes }: { codes: string[] }) {
    return (
        <div className="max-w-md rounded-lg border border-amber-200 bg-amber-50 p-4 text-sm text-amber-950">
            <p className="mb-2 font-medium">Codes de secours (à garder en lieu sûr, affichés une seule fois)</p>
            <p className="mb-2 text-xs">Chaque code permet une connexion si vous perdez votre téléphone.</p>
            <div className="grid grid-cols-2 gap-1 font-mono text-xs">
                {codes.map((c) => (
                    <span key={c}>{c}</span>
                ))}
            </div>
        </div>
    );
}
