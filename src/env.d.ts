/// <reference types="astro/client" />

declare namespace Cloudflare {
  interface Env {
    DB?: D1Database;
    RESEND_API_KEY?: string;
    FORM_SUBMISSION_EMAIL?: string;
    FORM_FROM_EMAIL?: string;
    NEWSLETTER_FROM_EMAIL?: string;
    RESEND_SEGMENT_RESEARCH?: string;
    RESEND_SEGMENT_ASSURANCE?: string;
    RESEND_SEGMENT_PRODUCTS?: string;
  }
}
