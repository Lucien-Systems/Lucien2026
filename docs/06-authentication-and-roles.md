# 6. Autentizace a role

Tento dokument popisuje, jak funguje přihlašování uživatelů, správa sessions a systém rolí, který řídí oprávnění v aplikaci.

## Použitá technologie

Celý systém je postaven na knihovně **NextAuth.js**, která se stará o většinu komplexity spojené s bezpečnou autentizací. Konfigurace se nachází v `lib/auth.ts`.

## Metody přihlášení

Aplikace podporuje dvě hlavní metody přihlášení:

1.  **Magic Link (Email Provider)**:
    - Standardní a produkční metoda přihlášení.
    - Uživatel zadá svou emailovou adresu.
    - Na tuto adresu je mu odeslán unikátní, časově omezený odkaz ("Magic Link").
    - Kliknutím na odkaz se uživatel přihlásí bez potřeby hesla.
    - V produkčním prostředí vyžaduje nastavení emailového serveru (`EMAIL_SERVER` v `.env.local`).
    - Ve vývojovém prostředí se odkaz nikam neposílá, ale pouze se vypíše do konzole serveru, což usnadňuje testování.

2.  **Dev Login (Credentials Provider)**:
    - **Pouze pro vývojové prostředí.**
    - Na přihlašovací stránce (`/login`) se objeví speciální formulář, který umožňuje přihlásit se jako kterýkoli předdefinovaný uživatel pouhým zadáním jeho emailu, bez ověřování.
    - Seznam povolených emailů je definován v proměnné prostředí `DEV_LOGIN_EMAILS`.

## Automatické vytváření uživatelů a organizací

Když se uživatel přihlásí poprvé, systém pro něj automaticky vytvoří záznam `User` a přiřadí ho k organizaci (`Org`).

- **Logika je v souboru `lib/auth.ts` v `adapter.createUser`.**
- **Vytvoření organizace (`Org`)**:
    - Pokud se email uživatele shoduje s interní doménou (obsahuje "lucien"), je přiřazen k jediné interní organizaci "Lucien Internal".
    - Pro externí uživatele se systém pokusí vytvořit organizaci na základě domény jejich emailu. Pokud `Org` s danou doménou již existuje, je k ní uživatel přiřazen. Pokud ne, vytvoří se nová.
- **Přiřazení role (`UserRole`)**:
    - Role je přiřazena na základě emailové adresy při prvním vytvoření uživatele.
    - **Interní uživatelé** (email obsahuje "lucien"):
        - `lucien_admin`: Výchozí role pro interní zaměstnance.
        - `lucien_operator`: Speciální role, pokud email začíná na `ops@` nebo `operator@`.
    - **Externí uživatelé**:
        - `org_user`: Výchozí role pro všechny klienty.

## Systém rolí (`UserRole`)

Role definují, co uživatel v aplikaci může a nemůže dělat. Oprávnění jsou vynucována jak na frontendu (zobrazení/skrytí prvků UI), tak na backendu (ochrana API endpointů).

- `lucien_admin`
    - **Účel**: Super-administrátor systému.
    - **Oprávnění**: Plný přístup ke všem datům všech organizací. Může spravovat zakázky, uživatele a systémové nastavení.

- `lucien_operator`
    - **Účel**: Omezená interní role pro provozní úkoly.
    - **Oprávnění**: Může mít přístup k určitým částem systému pro správu, ale ne tak rozsáhlý jako admin.

- `org_admin`
    - **Účel**: Hlavní kontaktní osoba na straně klienta.
    - **Oprávnění**: Může spravovat uživatele a nastavení v rámci *své vlastní* organizace (`Org`). Vidí všechny projekty své organizace.

- `org_user`
    - **Účel**: Běžný uživatel na straně klienta.
    - **Oprávnění**: Vidí pouze projekty, ke kterým byl explicitně přiřazen. Nemůže spravovat ostatní uživatele.

## Správa Session

- Aplikace používá **JWT (JSON Web Tokens)** jako strategii pro sessions (`strategy: "jwt"`).
- Informace o uživateli, včetně jeho ID, role a ID organizace, jsou zakódovány do JWT.
- Tento token je pak posílán s každým požadavkem na server, což umožňuje efektivní a bezstavovou autorizaci na straně serveru.
- Obsah tokenu je rozšířen o role a ID v sekci `callbacks` v `lib/auth.ts`.
