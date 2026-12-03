/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    RESEND_API_KEY?: string;
    FORM_SUBMISSION_EMAIL?: string;
    FORM_FROM_EMAIL?: string;
  }
}
