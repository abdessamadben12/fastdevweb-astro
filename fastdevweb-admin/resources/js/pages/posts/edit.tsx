import { FaqEditor, type Faq } from '@/components/admin/editor/faq-editor';
import { MarkdownEditor } from '@/components/admin/editor/markdown-editor';
import { MediaPicker, type MediaItem } from '@/components/admin/editor/media-picker';
import { type Translation } from '@/components/admin/editor/seo-checks';
import { SeoPanel } from '@/components/admin/editor/seo-panel';
import { Field } from '@/components/admin/field';
import { Page } from '@/components/admin/page-header';
import { StatusBadge } from '@/components/admin/status-badge';
import { Tabs } from '@/components/admin/tabs';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import AppLayout from '@/layouts/app-layout';
import { date, slugify } from '@/lib/format';
import { cn } from '@/lib/utils';
import { type QueryRow } from '@/types';
import { Head, Link, router, useForm } from '@inertiajs/react';
import { ExternalLink, History, ImageIcon, LoaderCircle, Trash2 } from 'lucide-react';
import { FormEventHandler, useEffect, useRef, useState } from 'react';

type Action = 'draft' | 'save' | 'publish' | 'schedule';

type PostForm = {
    action: Action;
    published_at: string | null;
    category_id: number | null;
    cover_media_id: number | null;
    byline: string;
    is_featured: boolean;
    mark_updated: boolean;
    services: string[];
    translations: Record<string, Translation>;
    faqs: Record<string, Faq[]>;
};

type Props = {
    post: { id: number; status: string; is_live: boolean; urls: Record<string, string>; updated_at: string; revisions: number } | null;
    form: PostForm;
    locales: string[];
    categories: { id: number; name: string }[];
    services: Record<string, string>;
    cover: { id: number; url: string; width: number; height: number } | null;
    canPublish: boolean;
    canEdit: boolean;
    aiEnabled: boolean;
    gsc: { period: string; byLocale: Record<string, { path: string; clicks: number; impressions: number; queries: QueryRow[] }> } | null;
    keywords: { id: number; keyword: string; locale: string; market: string; status: string }[];
    tasks: { id: number; type: string; title: string; recommendation: string; estimated_gain_clicks: number | null; status: string }[];
    otherTitles: Record<string, string[]>;
    siteUrl: string;
    postPaths: Record<string, string>;
};

const LOCALE_NAMES: Record<string, string> = { fr: 'Français', en: 'English', ar: 'العربية' };

export default function EditPost(props: Props) {
    const { post, locales, categories, services, canPublish, canEdit, aiEnabled, gsc, siteUrl, postPaths } = props;
    const [locale, setLocale] = useState(locales[0]);
    const [cover, setCover] = useState(props.cover);
    const [picker, setPicker] = useState<{ open: boolean; target: 'cover' | 'body'; insert?: (md: string) => void }>({
        open: false,
        target: 'cover',
    });
    const slugTouched = useRef<Record<string, boolean>>(Object.fromEntries(locales.map((l) => [l, !!props.form.translations[l]?.slug])));

    const form = useForm<PostForm>(props.form);
    const { data, setData, errors, processing, isDirty } = form;
    const t = data.translations[locale];
    const err = errors as Record<string, string>;

    // Warn before leaving with unsaved changes
    useEffect(() => {
        const handler = (e: BeforeUnloadEvent) => {
            if (isDirty) e.preventDefault();
        };
        window.addEventListener('beforeunload', handler);
        return () => window.removeEventListener('beforeunload', handler);
    }, [isDirty]);

    const setTranslation = (field: keyof Translation, value: string | boolean | number | null) =>
        setData((d) => {
            const next = { ...d.translations[locale], [field]: value };
            if (field === 'title' && locale === locales[0] && !slugTouched.current[locale] && !post?.is_live) next.slug = slugify(String(value));
            return { ...d, translations: { ...d.translations, [locale]: next } };
        });

    const setFaqs = (items: Faq[]) => setData((d) => ({ ...d, faqs: { ...d.faqs, [locale]: items } }));

    const submit = (action: Action) => {
        if (action === 'publish' && !post?.is_live && !confirm('Publier cet article sur fastdevweb.com (FR et EN) ?')) return;
        form.transform((d) => ({ ...d, action }));
        const options = { preserveScroll: true, onSuccess: () => form.setDefaults() };
        if (post) form.put(route('posts.update', post.id), options);
        else form.post(route('posts.store'), options);
    };

    const onSubmit: FormEventHandler = (e) => {
        e.preventDefault();
        submit(post ? 'save' : 'draft');
    };

    // Ctrl+S / Cmd+S saves
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                e.preventDefault();
                if (!processing && canEdit) submit(post ? 'save' : 'draft');
            }
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    });

    const localeHasErrors = (l: string) => Object.keys(err).some((k) => k.startsWith(`translations.${l}.`) || k.startsWith(`faqs.${l}.`));
    const localeComplete = (l: string) => {
        const x = data.translations[l];
        return !!(x.title && data.translations[locales[0]].slug && x.excerpt && x.body);
    };
    const slug = data.translations[locales[0]].slug;
    const path = (postPaths[locale] ?? '/{slug}/').replace('{slug}', slug || 'url-de-l-article');
    const title = post ? data.translations.fr.title || 'Article' : 'Nouvel article';
    const isScheduledDate = data.published_at && new Date(data.published_at) > new Date();

    return (
        <AppLayout
            breadcrumbs={[
                { title: 'Articles', href: '/posts' },
                { title: post ? title : 'Nouvel article', href: '#' },
            ]}
        >
            <Head title={post ? `Modifier : ${title}` : 'Nouvel article'} />
            <form onSubmit={onSubmit}>
                <Page>
                    <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                        <div className="flex flex-wrap items-center gap-3">
                            <h1 className="text-2xl font-semibold tracking-tight">{post ? title : 'Nouvel article'}</h1>
                            {post && <StatusBadge status={post.status} />}
                            {isDirty && <span className="text-xs text-amber-600">Modifications non enregistrées</span>}
                        </div>
                        <Tabs
                            value={locale}
                            onChange={setLocale}
                            items={locales.map((l) => ({
                                value: l,
                                label: (
                                    <span className="flex items-center gap-1.5">
                                        <span
                                            className={cn(
                                                'size-2 rounded-full',
                                                localeHasErrors(l) ? 'bg-red-500' : localeComplete(l) ? 'bg-emerald-500' : 'bg-zinc-300',
                                            )}
                                        />
                                        {LOCALE_NAMES[l] ?? l.toUpperCase()}
                                    </span>
                                ),
                            }))}
                        />
                    </div>

                    {!canEdit && (
                        <p className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
                            Cet article est publié ou planifié : seul un administrateur peut le modifier.
                        </p>
                    )}

                    <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
                        {/* Main column */}
                        <fieldset disabled={!canEdit} className="min-w-0 space-y-5">
                            <Field
                                label={`Titre (H1) · ${locale.toUpperCase()}`}
                                htmlFor="title"
                                error={err[`translations.${locale}.title`]}
                                count={t.title.length}
                                max={200}
                            >
                                <Input
                                    id="title"
                                    value={t.title}
                                    className="h-11 text-base"
                                    onChange={(e) => setTranslation('title', e.target.value)}
                                    placeholder="Titre de l'article"
                                />
                            </Field>

                            <Field
                                label="Adresse (slug)"
                                htmlFor="slug"
                                error={err[`translations.${locale}.slug`]}
                                help={
                                    locale !== locales[0]
                                        ? 'Même adresse que la version française (le site ajoute /en devant).'
                                        : post?.is_live
                                          ? "Article publié : changer l'adresse crée automatiquement une redirection 301 depuis l'ancienne."
                                          : 'Lettres minuscules, chiffres et tirets. Généré depuis le titre.'
                                }
                            >
                                <div className="flex items-center rounded-md border">
                                    <span className="text-muted-foreground hidden px-3 text-sm sm:block">
                                        {siteUrl.replace(/^https?:\/\//, '') + path.replace(slug || 'url-de-l-article', '').replace(/\/$/, '')}
                                    </span>
                                    <Input
                                        id="slug"
                                        className="border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                                        value={data.translations[locales[0]].slug}
                                        readOnly={locale !== locales[0]}
                                        onChange={(e) => {
                                            slugTouched.current[locale] = true;
                                            setTranslation('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '-'));
                                        }}
                                    />
                                </div>
                            </Field>

                            <Field
                                label="Résumé"
                                htmlFor="excerpt"
                                error={err[`translations.${locale}.excerpt`]}
                                count={t.excerpt.length}
                                max={400}
                                help="Affiché sur la page Blog. Sert de meta description si celle-ci est vide."
                            >
                                <Textarea id="excerpt" rows={3} value={t.excerpt} onChange={(e) => setTranslation('excerpt', e.target.value)} />
                            </Field>

                            <div className="grid gap-1.5">
                                <Label htmlFor="body">Contenu</Label>
                                <MarkdownEditor
                                    id="body"
                                    value={t.body}
                                    onChange={(v) => setTranslation('body', v)}
                                    error={err[`translations.${locale}.body`]}
                                    onRequestImage={(insert) => setPicker({ open: true, target: 'body', insert })}
                                />
                            </div>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">FAQ · {locale.toUpperCase()}</CardTitle>
                                    <p className="text-muted-foreground text-sm">
                                        Affichée en bas de l'article et envoyée à Google (données structurées FAQPage).
                                    </p>
                                </CardHeader>
                                <CardContent>
                                    <FaqEditor items={data.faqs[locale] ?? []} onChange={setFaqs} />
                                </CardContent>
                            </Card>
                        </fieldset>

                        {/* Side column */}
                        <div className="min-w-0 space-y-5">
                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Publication</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-4">
                                    <Field
                                        label="Date de publication"
                                        htmlFor="published_at"
                                        error={err.published_at}
                                        help={isScheduledDate ? 'Date future : utilisez « Planifier ».' : 'Vide = maintenant, au moment de publier.'}
                                    >
                                        <Input
                                            id="published_at"
                                            type="datetime-local"
                                            value={data.published_at ?? ''}
                                            disabled={!canEdit}
                                            onChange={(e) => setData('published_at', e.target.value || null)}
                                        />
                                    </Field>

                                    {post?.is_live && (
                                        <div className="flex items-start gap-2">
                                            <Checkbox
                                                id="mark_updated"
                                                checked={data.mark_updated}
                                                onCheckedChange={(v) => setData('mark_updated', v === true)}
                                            />
                                            <Label htmlFor="mark_updated" className="text-sm leading-snug font-normal">
                                                Mise à jour importante : afficher « Mis à jour le » (date envoyée à Google)
                                            </Label>
                                        </div>
                                    )}

                                    <div className="flex flex-col gap-2">
                                        {post?.is_live || post?.status === 'scheduled' ? (
                                            <Button type="button" disabled={processing || !canEdit} onClick={() => submit('save')}>
                                                {processing && <LoaderCircle className="animate-spin" />}
                                                Mettre à jour
                                            </Button>
                                        ) : (
                                            <>
                                                {canPublish && (
                                                    <Button
                                                        type="button"
                                                        disabled={processing}
                                                        onClick={() => submit(isScheduledDate ? 'schedule' : 'publish')}
                                                    >
                                                        {processing && <LoaderCircle className="animate-spin" />}
                                                        {isScheduledDate ? 'Planifier' : 'Publier'}
                                                    </Button>
                                                )}
                                                <Button
                                                    type="button"
                                                    variant="outline"
                                                    disabled={processing || !canEdit}
                                                    onClick={() => submit('draft')}
                                                >
                                                    Enregistrer le brouillon
                                                </Button>
                                            </>
                                        )}
                                        {post && canPublish && (post.is_live || post.status === 'scheduled') && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                onClick={() =>
                                                    confirm('Retirer cet article du site (il repasse en brouillon) ?') &&
                                                    router.post(route('posts.unpublish', post.id))
                                                }
                                            >
                                                Dépublier
                                            </Button>
                                        )}
                                    </div>
                                    <p className="text-muted-foreground text-xs">
                                        Ctrl + S pour enregistrer. Le site est reconstruit environ 2 minutes après une publication.
                                    </p>

                                    {post && (
                                        <div className="space-y-1.5 border-t pt-3 text-sm">
                                            {Object.entries(post.urls).map(([l, url]) =>
                                                post.is_live ? (
                                                    <a
                                                        key={l}
                                                        href={url}
                                                        target="_blank"
                                                        rel="noreferrer"
                                                        className="flex items-center gap-1.5 hover:underline"
                                                    >
                                                        <ExternalLink className="size-3.5" /> Voir ({l.toUpperCase()})
                                                    </a>
                                                ) : null,
                                            )}
                                            <Link href={route('posts.revisions', post.id)} className="flex items-center gap-1.5 hover:underline">
                                                <History className="size-3.5" /> Historique ({post.revisions} version{post.revisions > 1 ? 's' : ''})
                                            </Link>
                                            <p className="text-muted-foreground text-xs">Modifié le {date(post.updated_at, true)}</p>
                                            <button
                                                type="button"
                                                className="flex items-center gap-1.5 text-red-600 hover:underline"
                                                onClick={() =>
                                                    confirm('Placer cet article dans la corbeille ?') &&
                                                    router.delete(route('posts.destroy', post.id))
                                                }
                                            >
                                                <Trash2 className="size-3.5" /> Mettre à la corbeille
                                            </button>
                                        </div>
                                    )}
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">SEO · {locale.toUpperCase()}</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <fieldset disabled={!canEdit} className="min-w-0">
                                        <SeoPanel
                                            locale={locale}
                                            t={{ ...t, slug }}
                                            setField={setTranslation}
                                            faqs={data.faqs[locale] ?? []}
                                            onAddFaq={(items) => setFaqs([...(data.faqs[locale] ?? []).filter((f) => f.question), ...items])}
                                            onAppendBody={(md) => setTranslation('body', `${t.body.trimEnd()}\n\n${md}`)}
                                            otherTitles={props.otherTitles[locale] ?? []}
                                            siteUrl={siteUrl}
                                            path={path}
                                            gsc={gsc?.byLocale[locale]}
                                            gscPeriod={gsc?.period}
                                            aiEnabled={aiEnabled}
                                            postId={post?.id}
                                            errors={err}
                                        />
                                    </fieldset>
                                </CardContent>
                            </Card>

                            {(props.tasks.length > 0 || props.keywords.length > 0) && (
                                <Card>
                                    <CardHeader className="pb-3">
                                        <CardTitle className="text-base">Tâches SEO de cet article</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-3 text-sm">
                                        {props.keywords.length > 0 && (
                                            <p className="text-muted-foreground text-xs">
                                                Mots-clés ciblés : {props.keywords.map((k) => `${k.keyword} (${k.market})`).join(', ')}
                                            </p>
                                        )}
                                        {props.tasks.map((task) => (
                                            <div key={task.id} className="space-y-1">
                                                <p className="font-medium">{task.title}</p>
                                                <p className="text-muted-foreground text-xs">{task.recommendation}</p>
                                            </div>
                                        ))}
                                        <Link href={route('seo.tasks')} className="text-xs underline">
                                            Toutes les tâches
                                        </Link>
                                    </CardContent>
                                </Card>
                            )}

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Image de couverture</CardTitle>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {cover ? (
                                        <div className="bg-muted flex aspect-video items-center justify-center overflow-hidden rounded-lg border">
                                            <img src={cover.url} alt="" className="max-h-full max-w-full object-contain" />
                                        </div>
                                    ) : (
                                        <div className="text-muted-foreground flex aspect-video flex-col items-center justify-center gap-2 rounded-lg border border-dashed text-sm">
                                            <ImageIcon className="size-6" /> Aucune image
                                        </div>
                                    )}
                                    <div className="flex gap-2">
                                        <Button
                                            type="button"
                                            variant="outline"
                                            size="sm"
                                            disabled={!canEdit}
                                            onClick={() => setPicker({ open: true, target: 'cover' })}
                                        >
                                            Choisir
                                        </Button>
                                        {cover && (
                                            <Button
                                                type="button"
                                                variant="ghost"
                                                size="sm"
                                                disabled={!canEdit}
                                                onClick={() => {
                                                    setCover(null);
                                                    setData('cover_media_id', null);
                                                }}
                                            >
                                                Retirer
                                            </Button>
                                        )}
                                    </div>
                                    <p className="text-muted-foreground text-xs">
                                        1200 × 630 px conseillé (aussi utilisée pour le partage sur les réseaux).
                                    </p>
                                </CardContent>
                            </Card>

                            <Card>
                                <CardHeader className="pb-3">
                                    <CardTitle className="text-base">Organisation</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <fieldset disabled={!canEdit} className="min-w-0 space-y-4">
                                        <Field label="Catégorie" htmlFor="category" error={err.category_id}>
                                            <select
                                                id="category"
                                                className="border-input bg-background h-10 rounded-md border px-3 text-sm"
                                                value={data.category_id ?? ''}
                                                onChange={(e) => setData('category_id', e.target.value ? Number(e.target.value) : null)}
                                            >
                                                <option value="">Aucune</option>
                                                {categories.map((c) => (
                                                    <option key={c.id} value={c.id}>
                                                        {c.name}
                                                    </option>
                                                ))}
                                            </select>
                                        </Field>
                                        <div className="grid gap-2">
                                            <Label>Services liés (bas de l'article)</Label>
                                            {Object.entries(services).map(([slug, label]) => (
                                                <label key={slug} className="flex items-center gap-2 text-sm">
                                                    <Checkbox
                                                        checked={data.services.includes(slug)}
                                                        onCheckedChange={(v) =>
                                                            setData(
                                                                'services',
                                                                v === true ? [...data.services, slug] : data.services.filter((s) => s !== slug),
                                                            )
                                                        }
                                                    />
                                                    {label}
                                                </label>
                                            ))}
                                        </div>
                                        <Field label="Auteur affiché" htmlFor="byline" help="Vide = FastDevWeb">
                                            <Input id="byline" value={data.byline} onChange={(e) => setData('byline', e.target.value)} />
                                        </Field>
                                        <label className="flex items-center gap-2 text-sm">
                                            <Checkbox checked={data.is_featured} onCheckedChange={(v) => setData('is_featured', v === true)} />
                                            Article à la une sur la page Blog
                                        </label>
                                    </fieldset>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </Page>
            </form>

            <MediaPicker
                open={picker.open}
                onOpenChange={(open) => setPicker((p) => ({ ...p, open }))}
                onSelect={(m: MediaItem) => {
                    if (picker.target === 'cover') {
                        setCover({ id: m.id, url: m.url, width: m.width ?? 0, height: m.height ?? 0 });
                        setData('cover_media_id', m.id);
                    } else {
                        const alt = (locale === 'en' ? m.alt_en : m.alt_fr) || '';
                        picker.insert?.(`![${alt || 'Décrivez l’image'}](${m.url})`);
                    }
                }}
            />
        </AppLayout>
    );
}
