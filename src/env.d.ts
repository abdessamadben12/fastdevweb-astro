/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
  readonly PUBLIC_FORM_EMAIL: string;
  readonly PUBLIC_FORM_CC: string;
  readonly PUBLIC_META_PIXEL_ID: string;
  readonly PUBLIC_GA_ID: string;
  readonly PUBLIC_GADS_ID: string;
  readonly PUBLIC_GADS_LEAD_LABEL: string;
  readonly PUBLIC_GADS_WHATSAPP_LABEL: string;
  readonly PUBLIC_LOGIN_ENABLED: string;
  readonly PUBLIC_SHOW_REALISATIONS: string;
  readonly SMTP_HOST: string;
  readonly SMTP_PORT: string;
  readonly SMTP_SECURE: string;
  readonly SMTP_USER: string;
  readonly SMTP_PASS: string;
  readonly MAIL_FROM: string;
  readonly MAIL_TO: string;
  readonly PUBLIC_ADMIN_EMAIL: string;
  readonly PUBLIC_ADMIN_SALT: string;
  readonly PUBLIC_ADMIN_HASH: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
