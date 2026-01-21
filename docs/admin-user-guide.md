# Příručka pro Administrátora

Tento dokument je určen pro interní tým (role `lucien_admin` a `lucien_operator`). Popisuje klíčové procesy správy klientských zakázek v portálu.

## 1. Správa poptávek (Inquiries)

Poptávky jsou vstupní branou pro nové obchody. Je nutné je pravidelně kontrolovat a zpracovávat.

1.  **Nová poptávka**: Systém automaticky odešle notifikaci na email `INQUIRY_NOTIFICATION_EMAIL`, když přijde nová poptávka.
2.  **Triáž**: V sekci `/portal/inquiries` najdete seznam všech poptávek. Otevřete poptávku se statusem `new`.
3.  **Posouzení**: Posuďte relevanci poptávky. Pokud je relevantní, změňte její status na `triaged`. Můžete přidat interní poznámky.
4.  **Konverze nebo uzavření**:
    - Pokud je poptávka slibná, dalším krokem je vytvoření **Návrhu rozsahu (`ScopeProposal`)**.
    - Pokud poptávka není relevantní, změňte její status na `closed` a uveďte důvod.

## 2. Od návrhu k zakázce

**Návrh rozsahu (`ScopeProposal`)** je formální nabídka pro klienta.

1.  **Vytvoření**: V detailu poptávky (`Inquiry`) nebo přímo v sekci zakázky vytvořte nový `ScopeProposal`.
2.  **Specifikace**: Pečlivě vyplňte název, souhrn rozsahu (`scopeSummary`), seznam výstupů (`deliverablesJson`) a fixní cenu (`fixedPriceEUR`).
3.  **Odeslání klientovi**: Změňte status návrhu na `sent`. Klient bude notifikován a uvidí návrh ve svém portálu.
4.  **Schválení**: Jakmile klient návrh schválí (`status: 'approved'`), je čas vytvořit zakázku.
5.  **Vytvoření zakázky (`Engagement`)**: Na základě schváleného `ScopeProposal` vytvořte novou `Engagement`. Převezměte do ní klíčové informace. Tím se z obchodu stává aktivní projekt.

## 3. Správa běžící zakázky (Engagement)

Detail zakázky je vaše hlavní pracovní plocha pro řízení projektu.

- **Aktualizace stavu**: Pravidelně aktualizujte pole `stage` (fáze projektu) a `status` ("zdraví" projektu: `on_track`, `at_risk`, `blocked`), aby měl klient i tým aktuální přehled.
- **Správa milníků a výstupů**: Udržujte aktuální seznam milníků (`Milestones`) a výstupů (`Deliverables`). Když je výstup hotový, změňte jeho status na `review` a nahrajte příslušný soubor do `Documents`.
- **Správa dokumentů**: Všechny relevantní soubory nahrávejte do sekce `Documents` a správně je kategorizujte.

## 4. Změnové řízení (Change Requests)

Každá podstatná změna musí projít formálním procesem.

1.  **Vytvoření**: Pokud potřebujete změnit rozsah, cenu nebo termín, vytvořte v detailu zakázky nový `ChangeRequest`. Jasně popište, o co žádáte a jaký to má dopad.
2.  **Komunikace**: Sledujte komentáře od klienta a doplňte potřebné informace.
3.  **Implementace**: Po schválení žádosti (`status: 'approved'`) proveďte danou změnu v systému. Nezapomeňte při ukládání změny (např. úprava termínu `Engagement`) referencovat schválenou žádost, aby se správně vytvořil záznam `EditEvent` pro audit.

## 5. Správa uživatelů a organizací

Jako `lucien_admin` máte přístup ke správě uživatelů a organizací.

- **Přehled**: V příslušné sekci portálu vidíte všechny organizace a jejich uživatele.
- **Změna role**: Můžete měnit role uživatelů (např. povýšit `org_user` na `org_admin`).
- **Přiřazení k projektům**: Můžete spravovat, ke kterým projektům mají konkrétní `org_user` přístup.
