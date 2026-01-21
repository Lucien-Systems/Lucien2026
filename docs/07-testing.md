# 7. Testování

Tento dokument popisuje strategii testování v projektu a poskytuje návod, jak spouštět a psát nové testy.

## Použitá technologie

Projekt využívá **Playwright** pro end-to-end (E2E) testování. Playwright je moderní framework, který umožňuje testovat webové aplikace v reálných prohlížečích (Chromium, Firefox, WebKit), simulovat akce uživatele a ověřovat funkčnost z jeho pohledu.

Konfigurační soubor pro Playwright se nachází v kořenovém adresáři jako `playwright.config.ts`. Samotné testovací scénáře jsou umístěny ve složce `/tests`.

## Spuštění testů

Před spuštěním testů se ujistěte, že máte spuštěnou lokální vývojovou instanci aplikace.

```bash
# Ujistěte se, že aplikace běží na http://localhost:3000
npm run dev
```

Poté v druhém terminálu můžete spustit testy.

### Spuštění všech testů v interaktivním režimu (UI Mode)

Toto je doporučený způsob pro vývoj a ladění testů. Otevře se okno, kde můžete sledovat průběh testů krok za krokem, prohlížet si stav DOM a ladit.

```bash
npx playwright test --ui
```

### Spuštění všech testů v "headless" režimu

Tento režim se používá pro automatizované běhy (např. v CI/CD pipeline). Testy běží na pozadí bez viditelného okna prohlížeče.

```bash
npx playwright test
```

### Spuštění konkrétního testu

Pokud chcete spustit pouze jeden specifický soubor s testy, zadejte cestu k němu:

```bash
npx playwright test tests/navigation.spec.ts
```

## Struktura testů

Testovací soubory ve složce `/tests` jsou pojmenovány s příponou `.spec.ts`.

- **`tests/navigation.spec.ts`**: Pravděpodobně obsahuje základní testy ověřující, že je možné navigovat na hlavní stránky aplikace a že se zobrazují očekávané nadpisy.
- **`tests/portal-hardening.spec.ts`**: Název napovídá, že se jedná o bezpečnostní testy, které ověřují, že nepřihlášený uživatel se nedostane na stránky portálu a je správně přesměrován na přihlašovací stránku.

## Psaní nových testů

Při přidávání nové funkcionality je silně doporučeno přidat i odpovídající E2E test.

### Příklad jednoduchého testu:

```typescript
// tests/example.spec.ts
import { test, expect } from '@playwright/test';

test('should display the main headline on the homepage', async ({ page }) => {
  // 1. Přejdi na hlavní stránku
  await page.goto('/');

  // 2. Najdi element s nadpisem
  const headline = page.getByRole('heading', { name: /Vítejte/i });

  // 3. Ověř, že je element viditelný
  await expect(headline).toBeVisible();
});
```

### Doporučené postupy:
- **Používejte lokátory orientované na uživatele**: Dávejte přednost `getByRole`, `getByLabel`, `getByText` před CSS selektory nebo XPath. Je to odolnější vůči změnám ve struktuře HTML.
- **Testujte klíčové procesy**: Místo testování každého malého detailu se zaměřte na celé uživatelské scénáře (např. "uživatel se může přihlásit, přejít do portálu a vidí své zakázky").
- **Využívejte `test.describe`**: Seskupujte související testy do bloků `test.describe('Feature Name', () => { ... });` pro lepší organizaci.
- **Přidejte komentáře**: U složitějších testovacích kroků vysvětlete, *proč* se daný krok dělá.
