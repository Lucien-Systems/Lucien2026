# 5. API Endpoints

Tento dokument poskytuje přehled hlavních API endpointů v aplikaci. Všechny endpointy se nacházejí ve složce `/app/api`.

## Princip fungování

Aplikace využívá Next.js App Router, kde API trasy jsou definovány pomocí souborů `route.ts` ve složkách. Většina API endpointů, které modifikují data, je chráněna a vyžaduje autentizovaného uživatele. Autorizace (ověření role) je implementována uvnitř každého endpointu.

---

## Přehled API tras

### `POST /api/inquiry`
- **Účel**: Zpracovává nové poptávky z veřejného formuláře.
- **Vstup**: Data z formuláře (`organization`, `contactName`, `contactEmail`, `serviceSlug`, atd.).
- **Proces**:
    1. Validuje vstupní data.
    2. Vytvoří nový záznam `Inquiry` v databázi.
    3. Odešle emailovou notifikaci internímu týmu.
- **Ochrana**: Žádná, tento endpoint je veřejně přístupný.

### `POST /api/checkout`
- **Účel**: Vytváří platební session pro Stripe.
- **Vstup**: `{ serviceId: string, quantity: number }`.
- **Proces**:
    1. Načte informace o službě (`Service`) z databáze.
    2. Zavolá Stripe API a vytvoří `Stripe Checkout Session`.
    3. Vrátí `sessionId`, které frontend použije pro přesměrování na platební bránu.
- **Ochrana**: Vyžaduje autentizovaného uživatele.

### `POST /api/webhooks/stripe`
- **Účel**: Naslouchá asynchronním událostem (webhookům) od Stripe. **Toto je kritický endpoint pro spolehlivé fungování plateb.**
- **Vstup**: Požadavek od Stripe obsahující objekt události a hlavičku `Stripe-Signature`.
- **Proces**:
    1. Ověří `Stripe-Signature` pro zajištění původu a integrity požadavku.
    2. Zpracuje událost podle jejího typu (`type`):
        - `checkout.session.completed`: Finalizuje objednávku, vytvoří záznamy `Order` a `Payment`, případně udělí přístup ke službě.
        - `invoice.paid`, `invoice.payment_failed`: Aktualizuje stav faktur.
    3. Vrátí stavový kód `200` službě Stripe, aby potvrdil úspěšné přijetí.
- **Ochrana**: Zabezpečeno ověřením podpisu Stripe.

### `GET /api/auth/[...nextauth]`
- **Účel**: Sada endpointů automaticky spravovaných knihovnou `NextAuth.js`.
- **Proces**: Zajišťuje přihlašování, odhlašování, správu session a integraci s poskytovateli identity (např. Google, GitHub, email). Konfigurace se nachází v `lib/auth.ts`.
- **Ochrana**: Spravováno interně knihovnou NextAuth.js.

### `/api/portal/*`
- **Účel**: Sada interních API endpointů pro obsluhu klientského portálu. Tyto endpointy jsou volány z klientských komponent portálu a zajišťují dynamické operace.
- **Příklady (hypotetické, na základě datového modelu)**:
    - `POST /api/portal/documents/upload`: Pro nahrávání souborů.
    - `POST /api/portal/engagements/{id}/change-requests`: Pro vytvoření nové žádosti o změnu.
    - `PATCH /api/portal/deliverables/{id}/status`: Pro změnu stavu výstupu (např. schválení).
- **Ochrana**: Všechny endpointy v této složce vyžadují autentizovaného uživatele a dále ověřují jeho roli a příslušnost k organizaci (`Org`).
