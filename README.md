# Ring-Sport — prototyp sklepu

Prototyp strony i pseudo-sklepu marki **Ring-Sport** (polski producent sprzętu do
sportów walki, Krasiejów). Next.js 16 (App Router, Turbopack), React 19,
TypeScript, Tailwind v4, shadcn/ui.

```bash
npm install
npm run dev     # http://localhost:3000 → przekierowanie na /pl
npm run build
npm run lint
npm test        # 197 testów, ~2,5 s
npx tsc --noEmit
```

Aplikacja działa **w pełni offline** — nie wykonuje żadnych zapytań do
zewnętrznych serwisów w runtime.

---

## ⚠️ Dane są ulotne

**Nie ma bazy danych.** Cały stan żyje w pamięci procesu Node:

| Dane | Źródło | Co się dzieje po restarcie |
|---|---|---|
| Produkty, kategorie | `src/lib/db/seed/*.json` | ładowane od nowa z seeda |
| Stany magazynowe | pamięć (zdejmowane przy zamówieniu) | **reset do wartości z seeda** |
| Użytkownicy | pamięć | **usunięte** (poza kontem testowym) |
| Koszyki | pamięć | **usunięte** |
| Zamówienia | pamięć | **usunięte** (poza 3 demo) |
| Tokeny resetu hasła | pamięć | **usunięte** |
| Zapytania ofertowe | pamięć + log do konsoli | **usunięte** |

Store jest singletonem odpornym na hot-reload (`src/lib/db/store.ts`), więc
edycja kodu w devie **nie** czyści koszyka — dopiero pełny restart serwera.

Cały dostęp do danych idzie przez repozytoria (`src/lib/db/repositories/*`) o
asynchronicznym interfejsie, żeby podmiana na Prismę była zmianą jednego
katalogu.

### Konto testowe

```
e-mail:  test@ring-sport.pl
hasło:   Test1234!
```

Konto ma 3 przykładowe zamówienia (`RS-2026-000001` … `000003`).

---

## Dane demo vs. dane realne

**Realne** (z ring-sport.pl) — dane firmy w `src/lib/site-data.ts` oraz pięć
produktów z dokładnymi nazwami i cenami:

| Produkt | Cena |
|---|---|
| Worek bokserski Super 160 x 40 cm 50 kg | 349,00 zł |
| Worek bokserski Kolos 180 x 45 cm 60 kg czerwony | 370,00 zł |
| Worek bokserski Super 140 x 40 cm 40 kg | 330,00 zł |
| Materac gimnastyczny 200 x 120 x 5 cm PVC T120 szary | 494,00 zł |
| Mata ProMat do sportów walki RING-SPORT 4 cm | 220,00 zł |

**Demo (mock)** — pozostałe 41 produktów, konto testowe, zamówienia demo
(oznaczone w `src/lib/db/seed/demo.ts`), wycena z konfiguratorów
(`src/lib/*/pricing.ts`), reguła dostawy, płatności.

Świadomie **nie** wymyślaliśmy: terminów dostawy, nazw kurierów, gwarancji,
certyfikatów, liczby realizacji, znanych klientów ani opinii pod produktami.
Pole `Product.rating` istnieje w modelu, ale **nie jest zaseedowane** — ocena per
produkt byłaby danymi wymyślonymi. Realna ocena firmy (4.9/5, 200 opinii) jest
używana tylko na poziomie strony.

**Zdjęcia:** wszystkie to lokalne placeholdery SVG w `public/products/`
(27 plików, po 3 warianty na kategorię). `next.config.ts` nie ma
`images.remotePatterns` — `next/image` sam pomija optymalizację dla `.svg`.

---

## Ceny — grosze

Wszystkie kwoty w sklepie to **całkowita liczba groszy** (`349,00 zł` → `34900`),
żeby arytmetyka nigdy nie trafiła na błąd zaokrąglenia float.

Wyjątek: oba konfiguratory (ring, worek) liczą w pełnych złotych — konwersja
zachodzi na granicy, w `src/lib/shop/money.ts` (`toGrosze`). Formatery:
`formatPrice(grosze)` dla sklepu i `formatPln(zloty)` dla wycen z konfiguratora.
Jeden format ceny w całej aplikacji — `349,00 zł`, zawsze z groszami.

Podsumowanie koszyka (ilość, wartość, dostawa, suma) liczy **jedna** funkcja
`summarizeLines()` w `src/lib/shop/cart-summary.ts`, używana i przez API, i przez
optymistyczne aktualizacje w kliencie — dzięki temu kwota nie mruga po
otrzymaniu odpowiedzi serwera.

---

## Kontrakt API

Wszystkie odpowiedzi mają jeden z dwóch kształtów:

```jsonc
// sukces
{ "data": <T>, "meta"?: { "page": 1, "perPage": 12, "total": 46, "totalPages": 4 } }

// błąd
{ "error": { "code": "VALIDATION_ERROR", "message": "…",
             "fields"?: { "customer.email": "Nieprawidłowy adres e-mail." } } }
```

Kody błędów: `VALIDATION_ERROR`, `UNAUTHORIZED`, `FORBIDDEN`, `NOT_FOUND`,
`CONFLICT`, `INVALID_CREDENTIALS`, `EMAIL_TAKEN`, `TOKEN_INVALID`,
`TOKEN_EXPIRED`, `INSUFFICIENT_STOCK`, `PRODUCT_NOT_PURCHASABLE`, `CART_EMPTY`,
`RATE_LIMITED`, `INTERNAL_ERROR`. Komunikaty są po polsku — trafiają
bezpośrednio do UI.

Klucze w `fields` to ścieżki z kropkami (`customer.email`), czyli dokładnie to,
czego oczekuje react-hook-form — dzięki temu walidacja serwerowa podpina się pod
właściwy input bez mapowania per formularz.

### Endpointy

#### Auth

| Metoda | Ścieżka | Opis |
|---|---|---|
| POST | `/api/auth/register` | tworzy konto, loguje, przejmuje koszyk gościa · rate limit |
| POST | `/api/auth/login` | loguje i **scala koszyk gościa** z koszykiem konta |
| POST | `/api/auth/logout` | czyści cookies sesji i koszyka |
| GET | `/api/auth/me` | zalogowany użytkownik (bez hasha) lub `401` |
| POST | `/api/auth/refresh` | wymienia refresh token na nową parę |
| POST | `/api/auth/password/forgot` | **zawsze `200`** · rate limit · link do konsoli |
| POST | `/api/auth/password/reset` | ustawia hasło, unieważnia token i wszystkie sesje |
| POST | `/api/auth/password/change` | wymaga sesji |

**Cookies:** `rs_access` (JWT, 15 min), `rs_refresh` (JWT, 7 dni),
`rs_cart` (UUID koszyka, 30 dni) — wszystkie `httpOnly`, `sameSite=lax`,
`secure` w produkcji, `path=/`.

Wyjątkiem jest `rs_cart_count`: **celowo bez `httpOnly`**, żeby licznik w
headerze narysował się przy pierwszym renderze klienta, bez czekania na
`/api/cart`. Zawiera wyłącznie liczbę sztuk — ani identyfikatora koszyka, ani
cen — i serwer nigdy jej nie ufa; to podpowiedź do wyświetlenia.

**Hasło:** min. 8 znaków, min. jedna cyfra i jedna litera. Jeden schemat zod
(`src/lib/validation/common.ts`) współdzielony przez API i formularze.

W produkcji wymagany `AUTH_SECRET`. W devie działa wbudowany fallback.

#### Katalog

| Metoda | Ścieżka | Opis |
|---|---|---|
| GET | `/api/products` | `q`, `category`, `minPrice`, `maxPrice`, `tags`, `inStock`, `sort`, `page`, `perPage` |
| GET | `/api/products/[slug]` | produkt + 4 powiązane z tej samej kategorii |
| GET | `/api/products/featured` | produkty z tagiem `polecany` (siatka na stronie głównej) |
| GET | `/api/categories` | kategorie z liczbą produktów |
| GET | `/api/categories/[slug]/products` | produkty w kategorii |

`sort`: `price-asc` \| `price-desc` \| `newest` \| `name-asc`.
`perPage`: domyślnie 12, max 48. Ceny w filtrach w groszach.

#### Koszyk

| Metoda | Ścieżka | Opis |
|---|---|---|
| GET | `/api/cart` | koszyk z rozwiniętymi produktami, `summary` i `warnings[]` |
| POST | `/api/cart/items` | `{ productId, quantity }` — istniejąca pozycja zwiększa ilość |
| POST | `/api/cart/custom-items` | pozycja z konfiguratora (patrz niżej) |
| PATCH | `/api/cart/items/[itemId]` | `{ quantity }` — `0` usuwa pozycję |
| DELETE | `/api/cart/items/[itemId]` | usuwa pozycję |
| DELETE | `/api/cart` | czyści koszyk |

Koszyk jest **rewalidowany przy każdym odczycie**: produkty, których już nie ma,
są usuwane, ilości przycinane do stanu magazynowego, a każda korekta wraca jako
komunikat w `warnings[]`.

Produkt z `pricingMode: 'quote'` (ringi, klatki) **nie da się dodać do koszyka** —
API odpowiada `400 PRODUCT_NOT_PURCHASABLE`.

**Dostawa (mock):** 2500 gr, gratis od 50000 gr. Bez terminów i nazw kurierów.

#### Zamówienia

| Metoda | Ścieżka | Opis |
|---|---|---|
| POST | `/api/orders` | checkout — także dla gościa |
| GET | `/api/orders` | zamówienia zalogowanego użytkownika (paginacja) |
| GET | `/api/orders/[id]` | szczegóły; cudze → `403`/`404` |

Numer w formacie `RS-2026-000123`. Status: `card` → `paid` od razu,
`transfer`/`cod` → `pending`. **Płatność jest symulowana**, żadna bramka nie jest
wołana. Pozycje zamówienia to snapshot (nazwa, cena, SKU z momentu zakupu), nie
referencja do produktu.

#### Zapytania ofertowe

| Metoda | Ścieżka | Opis |
|---|---|---|
| POST | `/api/quotes` | `{ name, company?, email, phone, productId?, message, type }` · rate limit |

`type`: `ring` \| `klatka` \| `wyposazenie-sali` \| `hurt`. Zapisywane w pamięci
i logowane do konsoli — **bez SMTP**.

**Rate limit:** 5 żądań / 10 min / IP na `/api/quotes`,
`/api/auth/register` i `/api/auth/password/forgot`.

---

## Przykłady `curl`

Sesja i koszyk siedzą w cookies, więc trzymaj je w słoiku:

```bash
JAR=$(mktemp)
BASE=http://localhost:3000/api
```

```bash
# Katalog: najtańsze worki, 3 na stronę
curl -s "$BASE/products?category=worki-bokserskie&sort=price-asc&perPage=3"

# Szukanie po nazwie i SKU + tylko dostępne
curl -s "$BASE/products?q=worek&inStock=true"

# Filtr ceny: 200–400 zł (w groszach)
curl -s "$BASE/products?minPrice=20000&maxPrice=40000"

# Produkt + powiązane
curl -s "$BASE/products/worek-bokserski-super-160x40-50kg"
```

```bash
# Koszyk gościa
curl -s -c $JAR -b $JAR -X POST "$BASE/cart/items" \
  -H 'content-type: application/json' \
  -d '{"productId":"prd_001","quantity":2}'

curl -s -c $JAR -b $JAR "$BASE/cart"

# Ring wyceniany indywidualnie → 400 PRODUCT_NOT_PURCHASABLE
curl -s -c $JAR -b $JAR -X POST "$BASE/cart/items" \
  -H 'content-type: application/json' \
  -d '{"productId":"prd_031","quantity":1}'
```

```bash
# Logowanie na konto testowe — koszyk gościa scala się z koszykiem konta
curl -s -c $JAR -b $JAR -X POST "$BASE/auth/login" \
  -H 'content-type: application/json' \
  -d '{"email":"test@ring-sport.pl","password":"Test1234!"}'

curl -s -c $JAR -b $JAR "$BASE/auth/me"
curl -s -c $JAR -b $JAR "$BASE/cart"      # pozycje gościa nadal na miejscu
```

```bash
# Checkout (kartą → status paid)
curl -s -c $JAR -b $JAR -X POST "$BASE/orders" \
  -H 'content-type: application/json' \
  -d '{
    "customer":{"firstName":"Jan","lastName":"Testowy",
                "email":"test@ring-sport.pl","phone":"600100200"},
    "shippingAddress":{"street":"Przykładowa 7","postalCode":"45-001",
                       "city":"Opole","country":"Polska"},
    "paymentMethod":"card"
  }'

curl -s -c $JAR -b $JAR "$BASE/orders"
```

```bash
# Reset hasła — token wypisuje się w konsoli serwera,
# a poza produkcją wraca też w odpowiedzi jako devToken/devResetUrl
curl -s -X POST "$BASE/auth/password/forgot" \
  -H 'content-type: application/json' \
  -d '{"email":"test@ring-sport.pl"}'

curl -s -X POST "$BASE/auth/password/reset" \
  -H 'content-type: application/json' \
  -d '{"token":"<TOKEN>","password":"NoweHaslo1"}'
```

```bash
# Zapytanie ofertowe
curl -s -X POST "$BASE/quotes" -H 'content-type: application/json' \
  -d '{"name":"Jan Nowak","email":"jan@example.com","phone":"600100200",
       "type":"ring","message":"Proszę o wycenę ringu na podeście 6 x 6 m."}'
```

```bash
# Kształt błędu walidacji
curl -s -X POST "$BASE/auth/register" -H 'content-type: application/json' \
  -d '{"email":"zly","password":"abc","firstName":"","lastName":"X"}'
```

---

## Trasy

Wszystkie strony są pod prefiksem locale (`/pl`, `/de`, `/en`) — `src/proxy.ts`
dobiera język z `Accept-Language`, gdy prefiksu brak. Treści sklepu są na razie
tylko po polsku.

| Trasa | Opis |
|---|---|
| `/[lang]` | strona główna |
| `/[lang]/sklep` | listing — filtry w URL (`searchParams`), sortowanie, paginacja |
| `/[lang]/sklep/[slug]` | karta produktu — koszyk **albo** „Zapytaj o wycenę" |
| `/[lang]/koszyk` | koszyk |
| `/[lang]/zamowienie` | checkout (także dla gościa) |
| `/[lang]/zamowienie/potwierdzenie/[id]` | potwierdzenie |
| `/[lang]/logowanie`, `/rejestracja` | auth |
| `/[lang]/przypomnij-haslo`, `/ustaw-nowe-haslo` | reset hasła |
| `/[lang]/konto` | dane konta + zmiana hasła |
| `/[lang]/konto/zamowienia[/id]` | historia zamówień |
| `/[lang]/konfigurator`, `/konfigurator-worka` | kreatory ringu i worka |

Filtry na `/sklep` w całości siedzą w query stringu, więc widok da się
zalinkować i przetrwa odświeżenie. Każda trasa ma `loading.tsx` (skeletony) i
`error.tsx`.

### Ochrona `/konto/**`

Podwójnie, świadomie:

1. `src/proxy.ts` — sprawdza **obecność** cookie `rs_access` i przekierowuje na
   `/logowanie?redirect=…`. Tanio, przed renderem.
2. `src/app/[lang]/konto/layout.tsx` — weryfikuje sesję naprawdę (podpis JWT,
   istnienie użytkownika, unieważnienie po zmianie hasła).

Proxy to skrót dla typowego przypadku, **nie** granica autoryzacji.

> Uwaga: w Next.js 16 `middleware` został przemianowany na **`proxy`** — stąd
> `src/proxy.ts`, a nie `middleware.ts`.

---

## Konfiguratory w koszyku

Ring i worek na wymiar trafiają do tego samego koszyka co produkty katalogowe,
jako pozycje `custom` z ceną **szacunkową** (`isEstimate`). Klient wysyła
wyłącznie stan konfiguratora — nazwę, specyfikację i **cenę wylicza serwer**
(`POST /api/cart/custom-items`), więc podmieniony request nie ustawi własnej
kwoty. Stan jest walidowany schematami z
`src/lib/validation/configurations.ts`.

Takie pozycje nie zdejmują stanów magazynowych, a zamówienie je zawierające ma
`hasEstimates: true` i jest w UI opisane jako wycena wstępna do potwierdzenia.

---

## Struktura

```
src/
  app/
    [lang]/…                 strony (locale-prefixed)
    api/…                    route handlers
  components/
    sections/                sekcje strony głównej
    shop/                    sklep, koszyk, checkout, auth, konto
    configurator/, bag-configurator/, ring-3d/, bag-3d/
    shared/, ui/
  lib/
    db/                      store, repozytoria, seed
      seed/products.json     46 produktów
      seed/categories.json   9 kategorii
    auth/                    hasła, JWT, cookies, sesja
    api/                     koperta odpowiedzi, kody błędów, rate limit
    validation/              schematy zod (API + formularze)
    shop/                    pieniądze, dostawa, serwis koszyka, klient API
    cart/                    kontekst React
    configurator/, bag-configurator/, i18n/
  proxy.ts
```

## Testy

Vitest, dwa projekty w jednym configu (`vitest.config.ts`):

```bash
npm test                        # wszystko
npx vitest run --project unit   # logika + endpointy
npx vitest --project components # tryb watch
```

| Katalog | Środowisko | Co pokrywa |
|---|---|---|
| `tests/unit` | node | pieniądze, dostawa, podsumowanie koszyka, schematy zod, JWT, integralność seeda, URL filtrów |
| `tests/integration` | node | route handlery wołane wprost: koszyk i rewalidacja, scalanie koszyków, auth, checkout, rate limit |
| `tests/components` | jsdom | checkout, filtry sklepu, dodawanie do koszyka, licznik w headerze |

Testy integracyjne **nie potrzebują serwera**. Route handlery to zwykłe funkcje,
a `next/headers` jest podmienione na pamięciowy słoik ciasteczek
(`tests/setup/cookie-jar.ts`), więc handler wywołuje się bezpośrednio i widzi
prawdziwą logikę cookies. Store jest resetowany przed każdym testem
(`resetDb()`), a każde żądanie dostaje własne IP, żeby liczniki rate limitu nie
przeciekały między testami.

Trzy testy są oznaczone jako **regresyjne** — pilnują błędów, które faktycznie
wystąpiły: pustego adresu do faktury blokującego cały checkout, przycisku
„Dodano do koszyka" bez resetu oraz utraty focusu w wyszukiwarce. Sprawdziłem,
że czerwienią się po przywróceniu starego kodu.

## Znane ograniczenia prototypu

- brak bazy — restart czyści wszystko poza seedem
- brak realnej płatności i brak SMTP (link resetu i zapytania → konsola)
- rate limit trzyma licznik w pamięci procesu; przy wielu instancjach potrzebny
  wspólny store
- treści sklepu tylko po polsku, mimo trzech locale w routingu
- brak testów E2E w przeglądarce (Playwright) — pokrycie kończy się na warstwie komponentów
