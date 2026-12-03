import { Field } from '@/components/admin/field';
import { Page, PageHeader } from '@/components/admin/page-header';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { date } from '@/lib/format';
import { Head, router, useForm } from '@inertiajs/react';
import { Check, Copy, KeyRound } from 'lucide-react';
import { useState } from 'react';

type Values = Record<string, string | boolean | null>;
type Token = { id: number; name: string; abilities: string[]; last_used_at: string | null; created_at: string };

export default function Parametres({
    values,
    serviceAccount,
    tokens,
    newToken,
    apiUrl,
}: {
    values: Values;
    serviceAccount: string | null;
    tokens: Token[];
    newToken: string | null;
    apiUrl: string;
    appUrl: string;
}) {
    const form = useForm({
        github_repo: (values.github_repo as string) ?? '',
        github_token: '',
        github_event_type: (values.github_event_type as string) ?? 'cms-publish',
        gsc_property: (values.gsc_property as string) ?? '',
        gsc_credentials_json: '',
        pagespeed_api_key: '',
        seo_report_recipients: (values.seo_report_recipients as string) ?? '',
        anthropic_api_key: '',
        anthropic_model: (values.anthropic_model as string) ?? '',
        clear: [] as string[],
    });
    const err = form.errors as Record<string, string>;
    const secretHelp = (key: string) => (values[`${key}_set`] ? 'Déjà enregistré (chiffré). Laissez vide pour le garder.' : 'Non renseigné.');
    const save = (e: React.FormEvent) => {
        e.preventDefault();
        form.put(route('site-settings.update'), {
            preserveScroll: true,
            onSuccess: () =>
                form.setData((d) => ({ ...d, github_token: '', gsc_credentials_json: '', pagespeed_api_key: '', anthropic_api_key: '', clear: [] })),
        });
    };

    return (
        <AppLayout breadcrumbs={[{ title: 'Paramètres', href: '/parametres' }]}>
            <Head title="Paramètres" />
            <Page>
                <PageHeader
                    title="Paramètres"
                    description="Les clés et jetons sont chiffrés dans la base de données et ne sont jamais renvoyés au navigateur."
                />
                <form onSubmit={save} className="grid gap-6 xl:grid-cols-2">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">1. Mise à jour du site (GitHub)</CardTitle>
                            <CardDescription>
                                « Publier » envoie un signal à GitHub Actions, qui reconstruit fastdevweb.com. Créez un jeton GitHub « fine-grained »
                                limité au dépôt du site, avec les permissions Contents : Read and write et Actions : Read-only.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Field label="Dépôt du site" htmlFor="github_repo" error={err.github_repo} help="propriétaire/nom">
                                <Input
                                    id="github_repo"
                                    value={form.data.github_repo}
                                    onChange={(e) => form.setData('github_repo', e.target.value)}
                                    placeholder="abdessamadben12/fastdevweb-astro"
                                />
                            </Field>
                            <Field label="Jeton GitHub" htmlFor="github_token" error={err.github_token} help={secretHelp('github_token')}>
                                <Input
                                    id="github_token"
                                    type="password"
                                    autoComplete="off"
                                    value={form.data.github_token}
                                    onChange={(e) => form.setData('github_token', e.target.value)}
                                    placeholder="github_pat_…"
                                />
                            </Field>
                            <Field
                                label="Type d'événement"
                                htmlFor="github_event_type"
                                help="Doit correspondre à repository_dispatch.types dans deploy.yml."
                            >
                                <Input
                                    id="github_event_type"
                                    value={form.data.github_event_type}
                                    onChange={(e) => form.setData('github_event_type', e.target.value)}
                                />
                            </Field>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => router.post(route('site-settings.test-github'), {}, { preserveScroll: true })}
                            >
                                Tester la connexion GitHub
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">2. Jeton de lecture pour le site</CardTitle>
                            <CardDescription>
                                Le build du site lit les articles avec ce jeton. Copiez-le dans GitHub : Settings › Secrets and variables › Actions ›
                                secret <code>CMS_API_TOKEN</code>, avec <code>CMS_API_URL</code> = {apiUrl.replace('/api/v1/export', '')}
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-3">
                            {newToken && <NewToken token={newToken} />}
                            {tokens.length > 0 && (
                                <ul className="space-y-1 text-sm">
                                    {tokens.map((t) => (
                                        <li key={t.id} className="flex items-center gap-2">
                                            <KeyRound className="size-4" />
                                            <span className="flex-1">
                                                {t.name}{' '}
                                                <span className="text-muted-foreground text-xs">
                                                    · créé le {date(t.created_at)} · dernière utilisation {date(t.last_used_at)}
                                                </span>
                                            </span>
                                            <Button
                                                type="button"
                                                size="sm"
                                                variant="ghost"
                                                onClick={() =>
                                                    confirm('Révoquer ce jeton ? Le build du site ne pourra plus lire les articles.') &&
                                                    router.delete(route('site-settings.tokens.destroy', t.id), { preserveScroll: true })
                                                }
                                            >
                                                Révoquer
                                            </Button>
                                        </li>
                                    ))}
                                </ul>
                            )}
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => router.post(route('site-settings.tokens.store'), {}, { preserveScroll: true })}
                            >
                                {tokens.length ? 'Remplacer le jeton' : 'Créer le jeton'}
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">3. Google Search Console</CardTitle>
                            <CardDescription>
                                Google Cloud › créez un compte de service, téléchargez sa clé JSON et activez l'API « Google Search Console ». Dans
                                Search Console › Paramètres › Utilisateurs et autorisations, ajoutez l'email du compte de service (accès restreint
                                suffit).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Field
                                label="Propriété"
                                htmlFor="gsc_property"
                                error={err.gsc_property}
                                help="Domaine : sc-domain:fastdevweb.com · préfixe d'URL : https://fastdevweb.com/"
                            >
                                <Input
                                    id="gsc_property"
                                    value={form.data.gsc_property}
                                    onChange={(e) => form.setData('gsc_property', e.target.value)}
                                />
                            </Field>
                            <Field
                                label="Clé JSON du compte de service"
                                htmlFor="gsc_credentials_json"
                                error={err.gsc_credentials_json}
                                help={serviceAccount ? `Enregistrée : ${serviceAccount}` : 'Non renseignée.'}
                            >
                                <Textarea
                                    id="gsc_credentials_json"
                                    rows={4}
                                    className="font-mono text-xs"
                                    value={form.data.gsc_credentials_json}
                                    onChange={(e) => form.setData('gsc_credentials_json', e.target.value)}
                                    placeholder='{"type": "service_account", "client_email": "…", "private_key": "…"}'
                                />
                            </Field>
                            <Field label="Clé API PageSpeed Insights (facultatif)" htmlFor="pagespeed_api_key" help={secretHelp('pagespeed_api_key')}>
                                <Input
                                    id="pagespeed_api_key"
                                    type="password"
                                    autoComplete="off"
                                    value={form.data.pagespeed_api_key}
                                    onChange={(e) => form.setData('pagespeed_api_key', e.target.value)}
                                />
                            </Field>
                            <Field
                                label="Destinataires du rapport du lundi"
                                htmlFor="seo_report_recipients"
                                help="Emails séparés par des virgules. Vide = tous les administrateurs."
                            >
                                <Input
                                    id="seo_report_recipients"
                                    value={form.data.seo_report_recipients}
                                    onChange={(e) => form.setData('seo_report_recipients', e.target.value)}
                                />
                            </Field>
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                onClick={() => router.post(route('site-settings.test-google'), {}, { preserveScroll: true })}
                            >
                                Tester Search Console
                            </Button>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-base">4. Assistant IA (facultatif)</CardTitle>
                            <CardDescription>
                                Propositions de titres, meta descriptions, plans et FAQ dans l'éditeur, avec l'API Claude (payée à l'usage, quelques
                                centimes par suggestion).
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <Field label="Clé API Claude" htmlFor="anthropic_api_key" help={secretHelp('anthropic_api_key')}>
                                <Input
                                    id="anthropic_api_key"
                                    type="password"
                                    autoComplete="off"
                                    value={form.data.anthropic_api_key}
                                    onChange={(e) => form.setData('anthropic_api_key', e.target.value)}
                                    placeholder="sk-ant-…"
                                />
                            </Field>
                            <Field label="Modèle" htmlFor="anthropic_model" help="Vide = claude-sonnet-5-5">
                                <Input
                                    id="anthropic_model"
                                    value={form.data.anthropic_model}
                                    onChange={(e) => form.setData('anthropic_model', e.target.value)}
                                />
                            </Field>
                            {values.anthropic_api_key_set && (
                                <label className="flex items-center gap-2 text-sm">
                                    <input
                                        type="checkbox"
                                        checked={form.data.clear.includes('anthropic_api_key')}
                                        onChange={(e) =>
                                            form.setData(
                                                'clear',
                                                e.target.checked
                                                    ? [...form.data.clear, 'anthropic_api_key']
                                                    : form.data.clear.filter((k) => k !== 'anthropic_api_key'),
                                            )
                                        }
                                    />
                                    Désactiver l'assistant (supprimer la clé)
                                </label>
                            )}
                        </CardContent>
                    </Card>

                    <div className="xl:col-span-2">
                        <Button type="submit" disabled={form.processing}>
                            Enregistrer les paramètres
                        </Button>
                    </div>
                </form>
            </Page>
        </AppLayout>
    );
}

function NewToken({ token }: { token: string }) {
    const [copied, setCopied] = useState(false);
    return (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-950">
            <p className="mb-2 font-medium">Nouveau jeton (affiché une seule fois)</p>
            <div className="flex gap-2">
                <code className="flex-1 overflow-x-auto rounded bg-white px-2 py-1.5 text-xs">{token}</code>
                <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() => {
                        navigator.clipboard.writeText(token);
                        setCopied(true);
                    }}
                >
                    {copied ? <Check /> : <Copy />}
                </Button>
            </div>
        </div>
    );
}
