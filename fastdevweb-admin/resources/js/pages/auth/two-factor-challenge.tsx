import { Head, useForm } from '@inertiajs/react';
import { LoaderCircle } from 'lucide-react';
import { FormEventHandler, useState } from 'react';

import InputError from '@/components/input-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import AuthLayout from '@/layouts/auth-layout';

export default function TwoFactorChallenge() {
    const [recovery, setRecovery] = useState(false);
    const { data, setData, post, processing, errors, reset } = useForm({ code: '', recovery_code: '' });

    const submit: FormEventHandler = (e) => {
        e.preventDefault();
        post('/two-factor-challenge', { onFinish: () => reset() });
    };

    return (
        <AuthLayout
            title="Double authentification"
            description={
                recovery ? 'Saisissez un de vos codes de secours.' : "Saisissez le code à 6 chiffres de votre application d'authentification."
            }
        >
            <Head title="Double authentification" />
            <form className="grid gap-6" onSubmit={submit}>
                {recovery ? (
                    <div className="grid gap-2">
                        <Label htmlFor="recovery_code">Code de secours</Label>
                        <Input
                            id="recovery_code"
                            autoFocus
                            autoComplete="off"
                            value={data.recovery_code}
                            onChange={(e) => setData('recovery_code', e.target.value)}
                        />
                        <InputError message={errors.recovery_code} />
                    </div>
                ) : (
                    <div className="grid gap-2">
                        <Label htmlFor="code">Code</Label>
                        <Input
                            id="code"
                            inputMode="numeric"
                            autoComplete="one-time-code"
                            autoFocus
                            maxLength={6}
                            className="text-center text-lg tracking-[0.4em]"
                            value={data.code}
                            onChange={(e) => setData('code', e.target.value.replace(/\D/g, ''))}
                        />
                        <InputError message={errors.code} />
                    </div>
                )}
                <Button type="submit" disabled={processing}>
                    {processing && <LoaderCircle className="h-4 w-4 animate-spin" />}
                    Valider
                </Button>
                <button type="button" className="text-muted-foreground text-sm underline" onClick={() => setRecovery(!recovery)}>
                    {recovery ? "Utiliser l'application d'authentification" : 'Utiliser un code de secours'}
                </button>
            </form>
        </AuthLayout>
    );
}
