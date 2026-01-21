# 2. Přehled architektury

Tento dokument poskytuje přehled architektury aplikace, hlavních použitých technologií a struktury projektového adresáře.

## Cíl aplikace

Aplikace je komplexní platforma pro řízení klientských zakázek (zakázkový ERP/CRM systém). Jejím účelem je spravovat celý proces od počáteční poptávky až po fakturaci a dodání, a to vše v bezpečném, auditovatelném a uživatelsky přívětivém prostředí.

## Technologický stack

Projekt je postaven na moderním a osvědčeném technologickém stacku, který zajišťuje výkon, bezpečnost a dobrou vývojářskou zkušenost.

- **Framework**: [Next.js](https://nextjs.org/) (verze 14+ s App Routerem)
- **Jazyk**: [TypeScript](https://www.typescriptlang.org/)
- **Frontend**: [React](https://react.dev/)
- **Stylování**: [Tailwind CSS](https://tailwindcss.com/) (přes PostCSS)
- **Databáze a ORM**: [PostgreSQL](https://www.postgresql.org/) s [Prisma](https://www.prisma.io/) jako ORM klientem.
- **Autentizace**: [NextAuth.js](https://next-auth.js.org/) pro správu přihlašování a sessions.
- **Platby**: [Stripe](https://stripe.com/) pro zpracování plateb a správu produktů.
- **Testování**: [Playwright](https://playwright.dev/) pro end-to-end testy.
- **Linting a formátování**: ESLint a Prettier.

## Struktura projektu

Kořenový adresář projektu je organizován podle zavedených konvencí pro Next.js aplikace. Níže je popis nejdůležitějších složek:

```
/
├── app/            # Hlavní složka aplikace (Next.js App Router)
├── components/     # Sdílené a znovupoužitelné React komponenty
├── content/        # Statický obsah (např. články, definice služeb)
├── docs/           # Projektová dokumentace
├── lib/            # Pomocné funkce, utility a business logika
├── prisma/         # Vše spojené s databází (schéma, migrace, seed)
├── public/         # Statické soubory (obrázky, ikony, fonty)
├── tests/          # End-to-end testy (Playwright)
└── ...             # Konfigurační soubory (package.json, next.config.ts, atd.)
```

### `/app`
Srdce aplikace, které využívá **App Router** z Next.js. Struktura složek zde přímo odpovídá URL adresám a trasám v aplikaci.
- **`/app/api`**: Obsahuje všechny backendové API endpointy (např. pro webhooky, checkout).
- **`/app/portal`**: Zabezpečená klientská zóna. Všechny pod-složky jsou dostupné pouze po přihlášení.
- **`/app/(ostatní)`**: Veřejně dostupné stránky jako `/about`, `/contact`, `/marketplace`.
- **`layout.tsx`**: Kořenový layout, který definuje společné prvky pro celou aplikaci (např. hlavičku, patičku).
- **`page.tsx`**: Vstupní stránka pro danou trasu.

### `/components`
Zde se nacházejí znovupoužitelné React komponenty, které jsou využívány napříč celou aplikací.
- **`/components/icons`**: Komponenty pro práci s ikonami.
- **`/components/portal`**: Komponenty specifické pro klientský portál (např. `PortalShell`, `StatusBadge`).
- **`Header.tsx`, `Footer.tsx`**: Globální komponenty pro hlavičku a patičku.
- **`InquiryForm.tsx`**: Formulář pro odeslání poptávky.

### `/lib`
Tato složka obsahuje veškerou logiku, která není přímo svázaná s UI. Jsou zde pomocné funkce, klientské SDK pro externí služby a klíčová business logika.
- `auth.ts`: Konfigurace NextAuth.js.
- `prisma.ts`: Inicializace a export Prisma klienta.
- `stripe.ts`: Funkce pro komunikaci se Stripe API.
- `commerce.ts`, `org.ts`, `portal.ts`: Soubory obsahující specifickou business logiku pro danou doménu.

### `/prisma`
Vše, co se týká databáze.
- `schema.prisma`: **Nejdůležitější soubor definující celý datový model aplikace.**
- `/migrations`: Adresář s SQL migračními soubory, automaticky generovanými Prisma Migrate.
- `seed.js`: Skript pro naplnění databáze počátečními daty (seeding).

### `/content`
Zdrojové soubory pro obsah, který je oddělen od kódu. To usnadňuje jeho správu.
- `insights.ts`: Pravděpodobně exportuje data pro blogové příspěvky.
- `services.ts`: Exportuje definice a popis služeb nabízených v "Marketplace".
