# Manuál pro zprovoznění projektu (Getting Started)

Tento dokument popisuje kroky potřebné k instalaci, konfiguraci a spuštění této aplikace ve vývojovém prostředí.

## 1. Předpoklady

Před zahájením instalace se ujistěte, že máte na svém systému nainstalovaný následující software:

- **Node.js**: Verze `18.17.0` nebo vyšší.
- **npm**: (obvykle se instaluje s Node.js). Tento projekt používá `npm` pro správu závislostí.
- **Git**: Pro klonování repozitáře.
- **PostgreSQL**: Aktivní a běžící instance PostgreSQL databáze.

## 2. Instalace

Postupujte podle následujících kroků pro stažení a instalaci projektu:

```bash
# 1. Klonujte repozitář z GitHubu
git clone <URL_VASEHO_REPOZITARE>
cd <NAZEV_SLOZKY_PROJEKTU>

# 2. Instalujte všechny potřebné závislosti
npm install
```

## 3. Konfigurace prostředí

Aplikace vyžaduje řadu citlivých klíčů a konfiguračních proměnných. Ty se spravují prostřednictvím souboru `.env.local` v kořenovém adresáři projektu.

**a) Vytvořte soubor:**
```bash
touch .env.local
```

**b) Zkopírujte a vložte následující obsah do `.env.local` a doplňte vlastní hodnoty:**

```env
# -----------------------------------------------------------------------------
# DATABÁZE (Prisma & PostgreSQL)
# -----------------------------------------------------------------------------
# Připojovací řetězec k vaší lokální PostgreSQL databázi.
# Formát: postgresql://<UZIVATEL>:<HESLO>@<HOST>:<PORT>/<NAZEV_DB>
DATABASE_URL="postgresql://user:password@localhost:5432/lucien_dev"

# -----------------------------------------------------------------------------
# AUTENTIZACE (NextAuth.js)
# -----------------------------------------------------------------------------
# URL vaší lokální aplikace.
NEXTAUTH_URL="http://localhost:3000"

# Tajný klíč pro podepisování session cookies. Vygenerujte si vlastní, např. pomocí:
# openssl rand -base64 32
NEXTAUTH_SECRET="VASE_SUPER_TAJNE_HESLO_PRO_NEXTAUTH"

# -----------------------------------------------------------------------------
# PLATBY (Stripe)
# -----------------------------------------------------------------------------
# Vaše klíče získáte z Stripe Dashboard (v testovacím módu).
STRIPE_PUBLIC_KEY="pk_test_..."
STRIPE_SECRET_KEY="sk_test_..."

# Tajný klíč pro ověřování událostí z webhooků. Získáte ho při vytváření webhooku v Stripe Dashboard.
STRIPE_WEBHOOK_SECRET="whsec_..."

# -----------------------------------------------------------------------------
# OSTATNÍ
# -----------------------------------------------------------------------------
# Adresa, na kterou se mají posílat notifikace o nových poptávkách.
INQUIRY_NOTIFICATION_EMAIL="vas.email@example.com"
```

## 4. Databázová migrace

Po nastavení `DATABASE_URL` je potřeba aplikovat databázové schéma pomocí Prisma Migrate.

```bash
npx prisma migrate dev
```
Tento příkaz:
1. Vytvoří databázi, pokud neexistuje.
2. Aplikuje všechny existující migrace ze složky `/prisma/migrations`.
3. Vygeneruje klienta Prisma pro TypeScript.

## 5. Spuštění aplikace

Nyní můžete spustit lokální vývojový server:

```bash
npm run dev
```

Aplikace by měla být dostupná na adrese [http://localhost:3000](http://localhost:3000).

## 6. Spuštění testů

Projekt používá Playwright pro end-to-end testování. Testy můžete spustit pomocí příkazu:

```bash
npx playwright test
```
