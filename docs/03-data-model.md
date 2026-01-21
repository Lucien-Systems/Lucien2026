# 3. Datový model

Tento dokument vysvětluje základní stavební kameny celé aplikace, jak jsou definovány v databázovém schématu (`prisma/schema.prisma`). Pochopení těchto modelů a jejich vztahů je klíčové pro porozumění business logice.

## Základní koncepty

Aplikace je postavena na několika hlavních konceptech, které reprezentují celý životní cyklus klientské zakázky.

- **Uživatelé a Organizace (`User`, `Org`)**: Základní kameny systému. Každý klient je `Org` a každý uživatel (`User`) patří do právě jedné `Org`. Uživatelé mají role (např. `org_admin`, `lucien_admin`), které definují jejich oprávnění.

- **Poptávka (`Inquiry`)**: První krok v obchodním procesu. Je to nezávazná poptávka služby od potenciálního nebo existujícího klienta.

- **Zakázka (`Engagement`)**: Hlavní kontejner pro veškerou práci pro klienta. Má definované fáze (`stage`) a status (`status`), a jsou na ni navázány všechny ostatní entity jako dokumenty, milníky a faktury.

- **Audit a řízení změn (`AuditEvent`, `EditEvent`, `ChangeRequest`)**: Sofistikovaný systém pro sledování veškeré aktivity a řízení změn v projektu. Každá důležitá akce je zaznamenána a každá významná změna dat musí projít schvalovacím procesem.

---

## Popis klíčových modelů

### `Org` (Organizace)
- **Účel**: Reprezentuje klientskou společnost. Všechny ostatní objekty jsou nějakým způsobem navázány na `Org`, což zajišťuje oddělení dat mezi klienty (multi-tenancy).
- **Klíčové vztahy**:
    - Má mnoho `User` (uživatelů).
    - Má mnoho `Engagement` (zakázek).
    - Má mnoho `Document` (dokumentů).

### `User` (Uživatel)
- **Účel**: Představuje konkrétní osobu, která se může přihlásit do systému.
- **Klíčové atributy**:
    - `role`: Nejdůležitější pole, definuje oprávnění uživatele (`UserRole` enum).
- **Klíčové vztahy**:
    - Patří do jedné `Org`.
    - Může vlastnit (`owner`) `Engagement`.
    - Vytváří a spravuje `Document`, `ChangeRequest` atd.

### `Inquiry` (Poptávka)
- **Účel**: Vstupní bod pro potenciální obchod. Zachycuje prvotní zájem o službu.
- **Klíčové atributy**:
    - `status`: Sleduje stav poptávky (`new`, `triaged`, `converted`, `closed`).
- **Klíčové vztahy**:
    - Může být převedena na `Engagement`.
    - Může z ní vzniknout jeden či více `ScopeProposal`.

### `Engagement` (Zakázka)
- **Účel**: Centrální objekt pro správu projektu/zakázky. Sdružuje veškerou komunikaci, dokumentaci a finanční plnění.
- **Klíčové atributy**:
    - `stage`: Fáze životního cyklu zakázky (od `triage` po `closed`).
    - `status`: Aktuální stav "zdraví" zakázky (`on_track`, `at_risk`, `blocked`).
- **Klíčové vztahy**:
    - Patří jedné `Org`.
    - Má mnoho `Document`, `Milestone`, `Deliverable`, `Invoice`, `ChangeRequest`.

### `Milestone` a `Deliverable` (Milník a Výstup)
- **Účel**: Slouží k detailnímu plánování a sledování průběhu `Engagement`.
    - `Milestone`: Časově definovaný cíl (např. "Dokončení analýzy do konce měsíce").
    - `Deliverable`: Konkrétní výstup, který má být dodán klientovi (často reprezentován souborem v `Document`). Má vlastní schvalovací proces.

### `ScopeProposal` (Návrh rozsahu)
- **Účel**: Formální nabídka práce pro klienta, často vytvořená na základě `Inquiry`. Obsahuje popis práce a fixní cenu.
- **Klíčové atributy**:
    - `status`: Sleduje stav návrhu (`draft`, `sent`, `approved`, `rejected`).
- **Klíčové vztahy**:
    - Po schválení (`approved`) se na jeho základě obvykle vytváří `Engagement` a/nebo `Invoice`.

### `Invoice` a `Order` (Faktura a Objednávka)
- **Účel**: Finanční nástroje.
    - `Order`: Pro jednoduché, jednorázové nákupy služeb z "Marketplace".
    - `Invoice`: Pro fakturaci práce v rámci komplexní `Engagement`.

### `Document` (Dokument)
- **Účel**: Reprezentuje jakýkoli soubor nahraný do systému (např. smlouva, report, zadání od klienta).
- **Klíčové atributy**:
    - `category`: Kategorizuje typ dokumentu (`sow`, `invoice`, `deliverable`, atd.).
    - `storageKey`: Odkaz na soubor v cloudovém úložišti.

### `AuditEvent`, `EditEvent` a `ChangeRequest` (Audit a Změnové řízení)
Tyto modely tvoří robustní systém pro governance.
- **`AuditEvent`**: "Kdo, co, kdy udělal". Zaznamenává každou významnou akci v systému (např. `user.login`, `document.upload`).
- **`ChangeRequest`**: Formální proces pro žádost o změnu v rozsahu, ceně nebo termínu probíhající `Engagement`. Každá změna musí být zdokumentována a schválena.
- **`EditEvent`**: "Důkaz o změně". Když dojde k řízené úpravě důležitého záznamu (např. změna v `Engagement`), vytvoří se `EditEvent`, který obsahuje popis změny, důvod a `diff` původních a nových dat. Často je navázán na schválený `ChangeRequest`.
