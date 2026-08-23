# MailCheck — mail.waweup.com

Inspect a domain's email DNS configuration — MX, SPF, DMARC and optional DKIM
selector — using DNS-over-HTTPS. Part of the WaweUp tool family.

- MX, SPF, DMARC evaluated with real RFC-based rules (single-record SPF,
  lookup limit, `all` mechanism, DMARC policy/pct/rua)
- DKIM is **Not tested** unless a selector is supplied — the tool never claims
  DKIM is missing without one
- DNS queries are relayed through the tool's own API (Google Public DNS with
  Cloudflare fallback) so it works on networks that block public DoH endpoints
- No SMTP connections, no test emails — DNS reads only

## Environment

Optional shared Upstash Redis for rate limiting and short-TTL caching
(`KV_REST_API_URL` / `KV_REST_API_TOKEN`). Works without it.

## Development

```bash
pnpm install
pnpm dev
pnpm lint && pnpm typecheck && pnpm test && pnpm build
```

## Deployment

Deployed on Vercel as `waweup-mail` → https://mail.waweup.com
