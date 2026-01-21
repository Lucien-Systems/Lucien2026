# 4. Klíčové procesy (Workflows)

Tento dokument popisuje hlavní business procesy a tok dat v aplikaci. Propojuje datové modely s konkrétními uživatelskými akcemi.

## 1. Od poptávky k projektu

Tento proces popisuje cestu nového potenciálního klienta od prvního kontaktu až po vytvoření aktivní zakázky.

1.  **Vytvoření poptávky (`Inquiry`)**:
    - Uživatel (potenciální klient) vyplní a odešle poptávkový formulář (komponenta `InquiryForm.tsx`).
    - Formulář odešle data na API endpoint `POST /api/inquiry`.
    - Endpoint validuje data a vytvoří v databázi nový záznam v tabulce `Inquiry` se statusem `new`.
    - Systém odešle notifikaci na email definovaný v `INQUIRY_NOTIFICATION_EMAIL`.

2.  **Zpracování a nabídka (`Triage & ScopeProposal`)**:
    - Interní administrátor v `/portal/inquiries` zkontroluje novou poptávku a změní její status na `triaged`.
    - Pokud je poptávka relevantní, administrátor vytvoří `ScopeProposal` (návrh rozsahu), kde specifikuje práci, výstupy a cenu. Tento návrh je navázán na původní `Inquiry`.
    - Návrh je odeslán klientovi (změna statusu na `sent`).

3.  **Schválení a vytvoření zakázky (`Engagement`)**:
    - Klient si v portálu prohlédne `ScopeProposal` a schválí ho.
    - Po schválení (`status: 'approved'`) systém automaticky (nebo manuálně administrátorem) vytvoří nový záznam v `Engagement`.
    - Tím vzniká aktivní projekt a původní `Inquiry` je označena jako `converted`.

## 2. Platební proces (Stripe)

Tento proces se týká především jednorázových plateb za služby z "Marketplace", ale princip je podobný i pro faktury.

1.  **Iniciace platby**:
    - Uživatel klikne na tlačítko pro zaplacení (např. komponenta `CheckoutButton.tsx`).
    - Frontend odešle požadavek na API endpoint `POST /api/checkout`, kde předá ID služby (`serviceId`) a množství.
    - Endpoint komunikuje se Stripe API, vytvoří `Stripe Checkout Session` s definovanými položkami, cenou a přesměrovacími URL.
    - API vrátí na frontend `sessionId`, které se použije k přesměrování uživatele na platební bránu Stripe.

2.  **Zpracování platby**:
    - Uživatel provede platbu na stránce Stripe.
    - Po úspěšné (nebo neúspěšné) platbě ho Stripe přesměruje zpět do aplikace na určenou `success_url` nebo `cancel_url`. Stránka úspěchu (např. `/receipt/[id]`) zobrazí potvrzení.

3.  **Potvrzení přes Webhook**:
    - **Toto je nejdůležitější krok.** Současně s přesměrováním uživatele odešle Stripe na server aplikace asynchronní událost (webhook) na endpoint `POST /api/webhooks/stripe`.
    - Tento endpoint nejprve ověří podpis (`Stripe-Signature`), aby se ujistil, že požadavek je skutečně od Stripe.
    - Na základě typu události (např. `checkout.session.completed`) provede finální akce:
        - Vytvoří záznam `Order` a `Payment` v databázi.
        - Aktualizuje stav zakázky nebo přístup ke službě.
        - Odešle emailové potvrzení.
    - Tento mechanismus zaručuje, že objednávka je zpracována, i kdyby uživatel po zaplacení zavřel prohlížeč.

## 3. Změnové řízení

Tento proces zajišťuje, že jakákoli změna v běžící zakázce je formálně zdokumentována a schválena.

1.  **Vytvoření žádosti (`ChangeRequest`)**:
    - Administrátor nebo klient identifikuje potřebu změny (v rozsahu, termínu, ceně).
    - V portálu v detailu `Engagement` vytvoří novou `ChangeRequest`, kde podrobně popíše změnu, její dopad (`impact`) a závažnost (`severity`). Záznam se vytvoří se statusem `proposed`.

2.  **Schválení změny**:
    - Druhá strana (klient nebo administrátor) je notifikována o nové žádosti.
    - V portálu si žádost prohlédne a může ji buď `approved` (schválit), `rejected` (zamítnout), nebo `needs_info` (požádat o doplnění).
    - Celá diskuze a rozhodnutí se zaznamenávají.

3.  **Implementace a audit (`EditEvent`)**:
    - Po schválení `ChangeRequest` provede administrátor samotnou změnu v systému (např. upraví termín v `Engagement`).
    - Při této úpravě se v kódu vytvoří záznam `EditEvent`.
    - Tento `EditEvent` obsahuje:
        - Odkaz na schválenou `ChangeRequest`.
        - Důvod změny.
        - `diffJson`: Přesný záznam, jaká data byla změněna (původní vs. nová hodnota).
    - Tím je zajištěna plná auditní stopa každé významné změny v systému.
