# 8. Nasazení (Deployment)

Tento dokument popisuje proces nasazení a provozu aplikace na platformě **Cloudflare**.

## Přehled architektury nasazení

Aplikace je nasazena jako moderní Jamstack projekt s využitím ekosystému Cloudflare.

- **Hosting frontendu**: [**Cloudflare Pages**](https://pages.cloudflare.com/) se používá pro sestavení (build) a distribuci Next.js aplikace. Cloudflare Pages zajišťují globální dostupnost a rychlost díky své CDN síti.
- **Databáze**: Projekt využívá **PostgreSQL** databázi. Tato databáze je hostována u externího poskytovatele (např. Supabase, Neon, AWS RDS, DigitalOcean) a je připojena k aplikaci pomocí připojovacího řetězce (`DATABASE_URL`).
- **Správa domény**: DNS a správa domény jsou řešeny přes Cloudflare DNS.

## Proces nasazení (CI/CD)

Cloudflare Pages jsou přímo napojeny na Git repozitář (např. na GitHubu). Proces je plně automatizovaný:

1.  **Trigger**: Vývojář odešle `git push` do jedné ze sledovaných větví (např. `main` pro produkci nebo jakýkoli pull request pro náhled).
2.  **Build**: Cloudflare automaticky spustí nový build. Vytáhne si nejnovější kód a spustí příkazy definované v nastavení projektu.
3.  **Deploy**: Po úspěšném dokončení buildu Cloudflare atomicky nasadí novou verzi aplikace. Během pár sekund je nová verze dostupná globálně. Nedochází k žádnému výpadku.

## Konfigurace v Cloudflare Pages

V dashboardu Cloudflare je potřeba vytvořit nový "Pages" projekt s následující konfigurací:

- **Připojit Git repozitář**: Propojte projekt s vaším GitHub/GitLab repozitářem.
- **Produkční větev**: `main` (nebo jiná, dle vaší strategie).
- **Konfigurace sestavení (Build settings)**:
    - **Framework preset**: `Next.js`
    - **Build command**: `npm run build`
    - **Build output directory**: `.next`
    - **Root directory**: (ponechat prázdné, pokud je `package.json` v kořeni projektu)

## Proměnné prostředí (Environment Variables)

**Toto je naprosto klíčová část konfigurace.** Veškeré tajné klíče a proměnné specifické pro dané prostředí se musí nastavit v Cloudflare dashboardu pod `Settings > Environment Variables`.

- **Důležité**: Je nutné nastavit proměnné jak pro **Produkční prostředí (Production)**, tak pro **Náhledová prostředí (Preview)**.
- **Nikdy neukládejte tajné klíče přímo do kódu ani do `.env.local` souboru v Gitu!**

**Seznam potřebných proměnných pro produkci:**
```
# Databáze (PostgreSQL)
DATABASE_URL="postgresql://user:password@host:port/database?sslmode=require"

# Autentizace (NextAuth.js)
NEXTAUTH_URL="https://vasa-domena.com"
NEXTAUTH_SECRET="dlouhy-nahodne-vygenerovany-retezec"

# Platby (Stripe)
STRIPE_PUBLIC_KEY="pk_live_..."
STRIPE_SECRET_KEY="sk_live_..."
STRIPE_WEBHOOK_SECRET="whsec_..."

# Emailing (Nodemailer pro Magic Links)
EMAIL_SERVER="smtp://user:password@smtp.example.com:465"
EMAIL_FROM="noreply@vasa-domena.com"

# Notifikace
INQUIRY_NOTIFICATION_EMAIL="internal.email@example.com"
```

## Náhledová nasazení (Preview Deployments)

Cloudflare Pages automaticky vytváří unikátní URL pro každý nový pull request. To umožňuje celému týmu (včetně designérů, manažerů) otestovat a okomentovat změny ještě před jejich sloučením do produkční větve.

- Každé náhledové nasazení má svou vlastní sadu "Preview" proměnných prostředí.
- To umožňuje používat testovací (staging) databázi a testovací klíče pro Stripe v náhledových verzích, aniž by byla ovlivněna produkční data.

## Poznámka k schématu databáze

Repozitář obsahuje dva soubory se schématem:
- `schema.prisma`: Používá `provider = "sqlite"`, ideální pro lokální vývoj.
- `schema.postgres.prisma`: Používá `provider = "postgresql"`.

Před nasazením na Cloudflare je nutné zajistit, že se pro produkční build použije schéma pro PostgreSQL. Obvykle se to řeší skriptem v `package.json`, který před `npm run build` přepíše `schema.prisma` obsahem z `schema.postgres.prisma`.
