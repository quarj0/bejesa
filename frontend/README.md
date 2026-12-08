# Bejesa Marketplace Frontend

Consumer marketplace frontend for Bejesa, built with Next.js, TypeScript, Tailwind CSS, TanStack Query, React Hook Form and Zod.

## Product model

- One customer account; the same user can enable selling.
- Public seller profiles plus private `/selling` tools.
- Listings/search/location are market-aware and support administrator-enabled countries.
- Seller plans, promotions, identity labels and payment methods come from backend market configuration.
- Buyers and sellers can arrange transactions independently; supported markets may also enable protected checkout through the backend.
- Provider capability is discovered at runtime from `/api/v1/market/`; there are no frontend payment/verification release flags.

## Development

```bash
cp --update=none .env.example .env.local
pnpm install --frozen-lockfile
pnpm dev --port 3001
pnpm lint
pnpm build
```

## Deployment configuration

Copy `.env.example` into your deployment settings and replace the local URLs. `NEXT_PUBLIC_BEJESA_MEDIA_ORIGIN` is only needed when public listing images are served from a separate CDN/storage origin.

Country enable/disable/default changes do not require rebuilding this frontend. They are controlled from the admin/backend.

### Cloudflare Worker Previews

Run `pnpm test:cloudflare-config` to check preview cache binding isolation.
Build preview output locally without deploying with
`CLOUDFLARE_PREVIEW_BUILD=true pnpm build:vinext`, then deploy with
`pnpm preview:vinext` in your authenticated Cloudflare environment.

Previews use a separate R2 bucket and a preview-owned `CacheMetadata` Durable
Object namespace. The preview binding intentionally uses cf's raw binding escape
hatch without `script_name`: setting `worker: "bejesa"` targets the production
script and can cause error 10061 even when the preview bundle exports the class.
Keep the `CacheMetadata` and `ResponseStoreBinding` export declarations in place.

## Error reporting

See [Sentry setup](docs/SENTRY.md) for project creation, deployment variables, source maps, and privacy defaults.
