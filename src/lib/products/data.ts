import type {
  Category,
  Product,
  ProductImage,
  ProductVariant,
} from "./types";

/* -------------------------------------------------------------------------- */
/*  Derivation helpers                                                        */
/* -------------------------------------------------------------------------- */

/** A product as it is authored — derived price fields are computed below. */
type ProductSeed = Omit<Product, "basePrice" | "priceOnRequest">;

/** Format an Unsplash photo id into a sized, quality-capped URL. */
function img(id: string, alt: string): ProductImage {
  return { url: `https://images.unsplash.com/photo-${id}?w=800&q=80`, alt };
}

/** Lowest price across variants that have one; `null` if all are on request. */
function deriveBasePrice(variants: ProductVariant[]): number | null {
  const prices = variants
    .map((variant) => variant.price)
    .filter((price): price is number => price !== null);
  return prices.length > 0 ? Math.min(...prices) : null;
}

/** `true` only when every variant is priced on request. */
function derivePriceOnRequest(variants: ProductVariant[]): boolean {
  return variants.every((variant) => variant.priceOnRequest);
}

function buildProduct(seed: ProductSeed): Product {
  return {
    ...seed,
    basePrice: deriveBasePrice(seed.variants),
    priceOnRequest: derivePriceOnRequest(seed.variants),
  };
}

/** Build a priced, in-stock variant (the common case). */
function variant(
  id: string,
  sku: string,
  label: string,
  price: number,
  attributes: Record<string, string>,
): ProductVariant {
  return { id, sku, label, price, priceOnRequest: false, inStock: true, attributes };
}

/** Build an on-request variant (price is always `null`). */
function onRequestVariant(
  id: string,
  sku: string,
  label: string,
  attributes: Record<string, string>,
): ProductVariant {
  return {
    id,
    sku,
    label,
    price: null,
    priceOnRequest: true,
    inStock: true,
    attributes,
  };
}

/* -------------------------------------------------------------------------- */
/*  Categories                                                                */
/* -------------------------------------------------------------------------- */

/** Category metadata. `productCount` is filled in by the service layer. */
export const categoryDefinitions: Omit<Category, "productCount">[] = [
  {
    slug: "worki-bokserskie",
    name: "Worki bokserskie",
    description:
      "Worki treningowe i gruszki do boksu — od wersji dla dzieci po ciężkie worki 60 kg do klubów.",
    intents: ["training"],
  },
  {
    slug: "rekawice-ochraniacze",
    name: "Rękawice i ochraniacze",
    description:
      "Rękawice bokserskie i ochraniacze do treningu i sparingu, w pełnym zakresie gramatur i rozmiarów.",
    intents: ["training"],
  },
  {
    slug: "maty-materace",
    name: "Maty i materace",
    description:
      "Maty do sportów walki, materace gimnastyczne i maty puzzle — wykończenie sal MMA, judo i zapasów.",
    intents: ["gym-equipment"],
  },
  {
    slug: "wyposazenie-sal",
    name: "Wyposażenie sal",
    description:
      "Mocowania, stojaki i kompletne zestawy do uruchomienia klubu lub sali treningowej.",
    intents: ["gym-equipment", "wholesale"],
  },
  {
    slug: "ringi-bokserskie",
    name: "Ringi bokserskie",
    description:
      "Ringi amatorskie i profesjonalne produkowane na wymiar pod kluby, hale i zawody.",
    intents: ["rings-cages", "wholesale"],
  },
  {
    slug: "klatki-mma",
    name: "Klatki MMA",
    description:
      "Oktagony i klatki MMA na wymiar — stalowa konstrukcja, siatka i panele podłogowe z montażem.",
    intents: ["rings-cages", "wholesale"],
  },
  {
    slug: "akcesoria",
    name: "Akcesoria",
    description:
      "Bandaże, tarcze i drobny sprzęt uzupełniający wyposażenie każdego trenującego.",
    intents: ["training"],
  },
];

/* -------------------------------------------------------------------------- */
/*  Products                                                                  */
/* -------------------------------------------------------------------------- */

const productSeeds: ProductSeed[] = [
  /* ---------------------- GRUPA 1 — Worki bokserskie ---------------------- */
  {
    id: "prod-worek-super",
    slug: "worek-bokserski-super",
    name: "Worek bokserski Super",
    shortDescription:
      "Worek treningowy ze skóry syntetycznej, wypełniony trocinami, w wariantach 40 i 50 kg.",
    description:
      "Worek bokserski Super to podstawowy worek treningowy do regularnej pracy uderzeniowej. Płaszcz ze skóry syntetycznej przenosi uderzenia bez pękania szwów, a wypełnienie trocinami daje twardą, stabilną pracę. Wersja 140 x 40 cm / 40 kg sprawdza się w domu, a 160 x 40 cm / 50 kg w salach klubowych. Worek wieszany jest na czterech taśmach z karabińczykiem.",
    categorySlug: "worki-bokserskie",
    intents: ["training"],
    images: [
      img("1517438476312-10d79c077509", "Worek bokserski Super zawieszony w sali treningowej"),
      img("1549719386-74dfcbf7dbed", "Trening uderzeń na worku bokserskim"),
    ],
    variants: [
      variant("v-super-140", "WB-SUPER-140", "140 x 40 cm / 40 kg", 330, {
        height: "140cm",
        diameter: "40cm",
        weight: "40kg",
      }),
      variant("v-super-160", "WB-SUPER-160", "160 x 40 cm / 50 kg", 349, {
        height: "160cm",
        diameter: "40cm",
        weight: "50kg",
      }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna" },
      { label: "Wypełnienie", value: "Trociny" },
      { label: "Średnica", value: "40 cm" },
      { label: "Mocowanie", value: "4 taśmy z karabińczykiem" },
    ],
    badge: "bestseller",
    featured: true,
    relatedSlugs: ["worek-bokserski-kolos", "belka-sufitowa-worki", "rekawice-bokserskie-treningowe"],
  },
  {
    id: "prod-worek-kolos",
    slug: "worek-bokserski-kolos",
    name: "Worek bokserski Kolos",
    shortDescription:
      "Ciężki worek 180 x 45 cm / 60 kg do mocnej pracy uderzeniowej, w wersji czerwonej i czarnej.",
    description:
      "Kolos to duży worek dla osób, którym za mało wersji 40–50 kg. Przy 180 cm długości i 60 kg wagi pochłania mocne kopnięcia i serie uderzeń bez nadmiernego rozbujania. Płaszcz ze skóry syntetycznej z podwójnymi szwami znosi intensywną eksploatację klubową. Dostępny w kolorze czerwonym i czarnym, mocowany na taśmach.",
    categorySlug: "worki-bokserskie",
    intents: ["training"],
    images: [
      img("1583473848882-f9a5bc7fd2ee", "Ciężki worek bokserski Kolos w sali"),
      img("1591117207239-788bf8de6c3b", "Worek treningowy o dużej masie"),
    ],
    variants: [
      variant("v-kolos-czerwony", "WB-KOLOS-CZE", "180 x 45 cm / 60 kg — czerwony", 370, {
        height: "180cm",
        diameter: "45cm",
        weight: "60kg",
        color: "czerwony",
      }),
      variant("v-kolos-czarny", "WB-KOLOS-CZA", "180 x 45 cm / 60 kg — czarny", 370, {
        height: "180cm",
        diameter: "45cm",
        weight: "60kg",
        color: "czarny",
      }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna, podwójne szwy" },
      { label: "Wymiary", value: "180 x 45 cm" },
      { label: "Waga", value: "60 kg" },
      { label: "Kolory", value: "Czerwony, czarny" },
    ],
    badge: "hit cenowy",
    featured: true,
    relatedSlugs: ["worek-bokserski-super", "stojak-na-worek-wolnostojacy"],
  },
  {
    id: "prod-gruszka",
    slug: "gruszka-bokserska",
    name: "Gruszka bokserska",
    shortDescription:
      "Lekka gruszka do treningu szybkości i koordynacji, w trzech rozmiarach od małej do dużej.",
    description:
      "Gruszka bokserska rozwija szybkość rąk, refleks i pracę nóg. Lekkie wypełnienie i krótki czas powrotu wymuszają rytmiczne, precyzyjne uderzenia. Rozmiar mały nadaje się do pracy nad tempem, standardowy to uniwersalny wybór do sali, duży daje wolniejszy odbój dla początkujących. Płaszcz ze skóry syntetycznej.",
    categorySlug: "worki-bokserskie",
    intents: ["training"],
    images: [
      img("1544717297-fa95b6ee9643", "Gruszka bokserska do treningu szybkości"),
      img("1606889464198-fcb18894cf50", "Trening na gruszce bokserskiej"),
    ],
    variants: [
      variant("v-gruszka-mala", "WB-GRU-S", "Mała", 180, { size: "mała" }),
      variant("v-gruszka-std", "WB-GRU-M", "Standardowa", 230, { size: "standardowa" }),
      variant("v-gruszka-duza", "WB-GRU-L", "Duża", 280, { size: "duża" }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna" },
      { label: "Przeznaczenie", value: "Szybkość, refleks, koordynacja" },
      { label: "Rozmiary", value: "Mała / standardowa / duża" },
    ],
    featured: false,
    relatedSlugs: ["worek-bokserski-super", "rekawice-bokserskie-treningowe"],
  },
  {
    id: "prod-worek-dzieciecy",
    slug: "worek-bokserski-dla-dzieci",
    name: "Worek bokserski dla dzieci",
    shortDescription:
      "Mniejszy worek 15–20 kg dostosowany do siły i wzrostu dziecka, w dwóch rozmiarach.",
    description:
      "Worek dla dzieci ma obniżoną masę i krótszy płaszcz, dzięki czemu młody zawodnik trenuje technikę bez przeciążania nadgarstków. Wersja 80 x 30 cm / 15 kg jest przeznaczona dla najmłodszych, a 100 x 35 cm / 20 kg dla starszych dzieci i nastolatków. Skóra syntetyczna i wypełnienie trocinami zapewniają stabilną pracę przy lżejszych uderzeniach.",
    categorySlug: "worki-bokserskie",
    intents: ["training"],
    images: [
      img("1599058917765-a780eda07a3e", "Worek bokserski dla dzieci w mniejszym rozmiarze"),
      img("1571019613454-1cb2f99b2d8b", "Dziecięcy trening bokserski"),
    ],
    variants: [
      variant("v-dziec-80", "WB-KID-80", "80 x 30 cm / 15 kg", 180, {
        height: "80cm",
        diameter: "30cm",
        weight: "15kg",
      }),
      variant("v-dziec-100", "WB-KID-100", "100 x 35 cm / 20 kg", 220, {
        height: "100cm",
        diameter: "35cm",
        weight: "20kg",
      }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna" },
      { label: "Wypełnienie", value: "Trociny" },
      { label: "Waga", value: "15–20 kg" },
      { label: "Dla kogo", value: "Dzieci i młodzież" },
    ],
    featured: false,
    relatedSlugs: ["worek-bokserski-super", "rekawice-bokserskie-treningowe"],
  },

  /* ------------------ GRUPA 2 — Rękawice i ochraniacze ------------------- */
  {
    id: "prod-rekawice-treningowe",
    slug: "rekawice-bokserskie-treningowe",
    name: "Rękawice bokserskie treningowe",
    shortDescription:
      "Rękawice ze skóry syntetycznej o anatomicznym kształcie, z zapięciem na rzep, w gramaturach 8–16 oz.",
    description:
      "Treningowe rękawice do pracy na worku, tarczach i w lekkim sparingu. Anatomiczny kształt utrzymuje pięść w naturalnym zwarciu, a wielowarstwowa pianka rozkłada siłę uderzenia. Szerokie zapięcie na rzep stabilizuje nadgarstek i pozwala szybko zakładać oraz zdejmować rękawice. Gramatury 8–10 oz do pracy szybkościowej, 12–16 oz do worka i sparingu.",
    categorySlug: "rekawice-ochraniacze",
    intents: ["training"],
    images: [
      img("1583473848882-f9a5bc7fd2ee", "Rękawice bokserskie treningowe"),
      img("1517438476312-10d79c077509", "Rękawice bokserskie z zapięciem na rzep"),
    ],
    variants: [
      variant("v-rek-8", "REK-TR-08", "8 oz", 120, { weight: "8oz" }),
      variant("v-rek-10", "REK-TR-10", "10 oz", 140, { weight: "10oz" }),
      variant("v-rek-12", "REK-TR-12", "12 oz", 160, { weight: "12oz" }),
      variant("v-rek-14", "REK-TR-14", "14 oz", 190, { weight: "14oz" }),
      variant("v-rek-16", "REK-TR-16", "16 oz", 220, { weight: "16oz" }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna" },
      { label: "Zapięcie", value: "Rzep" },
      { label: "Kształt", value: "Anatomiczny" },
      { label: "Gramatury", value: "8, 10, 12, 14, 16 oz" },
    ],
    featured: true,
    relatedSlugs: ["rekawice-sparingowe-skorzane", "bandaze-bokserskie", "worek-bokserski-super"],
  },
  {
    id: "prod-rekawice-sparingowe",
    slug: "rekawice-sparingowe-skorzane",
    name: "Rękawice sparingowe skórzane",
    shortDescription:
      "Rękawice ze skóry naturalnej do sparingu i zawodników zaawansowanych, w gramaturach 12–16 oz.",
    description:
      "Sparingowe rękawice ze skóry naturalnej z myślą o regularnej pracy w parach. Grubsza warstwa pianki chroni partnera i własne dłonie podczas wymiany ciosów, a skóra licowa znosi długą eksploatację. Profil dłoni utrzymuje zwarte uderzenie, a wzmocniony mankiet stabilizuje nadgarstek. Gramatury 12–16 oz dobiera się do masy ciała i intensywności sparingu.",
    categorySlug: "rekawice-ochraniacze",
    intents: ["training"],
    images: [
      img("1549719386-74dfcbf7dbed", "Skórzane rękawice sparingowe"),
      img("1591117207239-788bf8de6c3b", "Sparing bokserski w skórzanych rękawicach"),
    ],
    variants: [
      variant("v-spar-12", "REK-SP-12", "12 oz", 280, { weight: "12oz" }),
      variant("v-spar-14", "REK-SP-14", "14 oz", 330, { weight: "14oz" }),
      variant("v-spar-16", "REK-SP-16", "16 oz", 380, { weight: "16oz" }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra naturalna" },
      { label: "Przeznaczenie", value: "Sparing, zawodnicy zaawansowani" },
      { label: "Zapięcie", value: "Rzep, wzmocniony mankiet" },
      { label: "Gramatury", value: "12, 14, 16 oz" },
    ],
    badge: "premium",
    featured: false,
    relatedSlugs: ["rekawice-bokserskie-treningowe", "ochraniacze-golen-stopa", "bandaze-bokserskie"],
  },
  {
    id: "prod-ochraniacze-golen",
    slug: "ochraniacze-golen-stopa",
    name: "Ochraniacze na goleń i stopę",
    shortDescription:
      "Nakolanniki typu goleń-stopa chroniące piszczel i podbicie podczas sparingu, w rozmiarach S–XL.",
    description:
      "Ochraniacze osłaniają goleń i stopę w jednym elemencie, co jest standardem w sparingu kickbokserskim i MMA. Pianka o zmiennej gęstości tłumi kopnięcia, a elastyczne taśmy na rzep utrzymują ochraniacz w miejscu podczas dynamicznej pracy nóg. Rozmiar dobiera się według długości podudzia — od S do XL.",
    categorySlug: "rekawice-ochraniacze",
    intents: ["training"],
    images: [
      img("1606889464198-fcb18894cf50", "Ochraniacze na goleń i stopę"),
      img("1544717297-fa95b6ee9643", "Trening kopnięć w ochraniaczach"),
    ],
    variants: [
      variant("v-ochr-s", "OCH-GS-S", "S", 80, { size: "S" }),
      variant("v-ochr-m", "OCH-GS-M", "M", 95, { size: "M" }),
      variant("v-ochr-l", "OCH-GS-L", "L", 115, { size: "L" }),
      variant("v-ochr-xl", "OCH-GS-XL", "XL", 130, { size: "XL" }),
    ],
    specs: [
      { label: "Ochrona", value: "Goleń i stopa" },
      { label: "Wypełnienie", value: "Pianka o zmiennej gęstości" },
      { label: "Mocowanie", value: "Taśmy na rzep" },
      { label: "Rozmiary", value: "S, M, L, XL" },
    ],
    featured: false,
    relatedSlugs: ["rekawice-sparingowe-skorzane", "rekawice-bokserskie-treningowe"],
  },

  /* --------------------- GRUPA 3 — Maty i materace ----------------------- */
  {
    id: "prod-mata-promat",
    slug: "mata-promat-ring-sport",
    name: "Mata ProMat do sportów walki RING-SPORT",
    shortDescription:
      "Antypoślizgowa mata do sal MMA, judo i zapasów, cięta na wymiar, w grubości 4 i 6 cm.",
    description:
      "ProMat to mata pokrywająca całą powierzchnię sali do sportów walki. Antypoślizgowy spód utrzymuje matę w miejscu podczas obaleń i pracy w parterze, a warstwa amortyzująca chroni przy upadkach. Grubość 4 cm sprawdza się w salach stand-up i MMA, 6 cm w judo i zapasach z większą liczbą rzutów. Matę dobiera się i wycenia za metr kwadratowy pod wymiar pomieszczenia.",
    categorySlug: "maty-materace",
    intents: ["gym-equipment"],
    images: [
      img("1534438327276-14e5300c3a48", "Mata ProMat na podłodze sali MMA"),
      img("1571902943202-507ec2618e8f", "Trening w parterze na macie do sportów walki"),
    ],
    variants: [
      variant("v-promat-4", "MAT-PRO-4", "Grubość 4 cm — cena za m²", 220, {
        thickness: "4cm",
        unit: "m²",
      }),
      variant("v-promat-6", "MAT-PRO-6", "Grubość 6 cm — cena za m²", 290, {
        thickness: "6cm",
        unit: "m²",
      }),
    ],
    specs: [
      { label: "Spód", value: "Antypoślizgowy" },
      { label: "Grubość", value: "4 cm lub 6 cm" },
      { label: "Przeznaczenie", value: "MMA, judo, zapasy" },
      { label: "Wymiar", value: "Cięta na wymiar, cena za m²" },
    ],
    badge: "bestseller",
    featured: true,
    relatedSlugs: ["mata-puzzle-eva", "materac-gimnastyczny-t120", "klatka-mma-oktagon-6m"],
  },
  {
    id: "prod-materac-t120",
    slug: "materac-gimnastyczny-t120",
    name: "Materac gimnastyczny T120",
    shortDescription:
      "Materac 200 x 120 cm w pokryciu PVC, w grubości 5 i 8 cm, do sal gimnastycznych i stref upadku.",
    description:
      "Materac T120 zabezpiecza strefy upadku w salach gimnastycznych, treningu sprawnościowym i ćwiczeniach akrobatycznych. Pokrycie PVC jest łatwe do dezynfekcji i odporne na ścieranie, a uchwyty boczne ułatwiają przenoszenie i układanie materacy w ciąg. Wersja 5 cm to standardowa ochrona, 8 cm pochłania mocniejsze upadki. Dostępny w kolorze szarym i niebieskim.",
    categorySlug: "maty-materace",
    intents: ["gym-equipment"],
    images: [
      img("1517649763962-0c623066013b", "Materac gimnastyczny T120 w sali"),
      img("1599058917765-a780eda07a3e", "Materace gimnastyczne ułożone w strefie treningowej"),
    ],
    variants: [
      variant("v-t120-szary", "MAT-T120-SZ5", "200 x 120 x 5 cm — szary", 494, {
        dimensions: "200x120x5cm",
        color: "szary",
      }),
      variant("v-t120-nieb", "MAT-T120-NB5", "200 x 120 x 5 cm — niebieski", 494, {
        dimensions: "200x120x5cm",
        color: "niebieski",
      }),
      variant("v-t120-8", "MAT-T120-08", "200 x 120 x 8 cm", 620, {
        dimensions: "200x120x8cm",
      }),
    ],
    specs: [
      { label: "Pokrycie", value: "PVC" },
      { label: "Wymiary", value: "200 x 120 cm" },
      { label: "Grubość", value: "5 cm lub 8 cm" },
      { label: "Uchwyty", value: "Boczne, do przenoszenia" },
    ],
    featured: false,
    relatedSlugs: ["mata-promat-ring-sport", "mata-puzzle-eva"],
  },
  {
    id: "prod-mata-puzzle",
    slug: "mata-puzzle-eva",
    name: "Mata puzzle EVA",
    shortDescription:
      "Łączone maty EVA w zestawie 9 sztuk, w grubości 20 i 30 mm, do szybkiego ułożenia strefy treningowej.",
    description:
      "Maty puzzle z pianki EVA układa się jak panele — łączone krawędzie tworzą jednolitą powierzchnię bez przerw. Sprawdzają się w domowej strefie treningowej, na siłowni i jako mata pod sprzęt. Grubość 20 mm to lekka amortyzacja, 30 mm daje wyraźne tłumienie przy ćwiczeniach na podłodze. Zestaw zawiera 9 sztuk z listwami brzegowymi.",
    categorySlug: "maty-materace",
    intents: ["gym-equipment"],
    images: [
      img("1571902943202-507ec2618e8f", "Maty puzzle EVA ułożone na podłodze"),
      img("1534438327276-14e5300c3a48", "Strefa treningowa na matach puzzle"),
    ],
    variants: [
      variant("v-puzzle-20", "MAT-EVA-20", "20 mm — zestaw 9 szt.", 150, {
        thickness: "20mm",
        pieces: "9",
      }),
      variant("v-puzzle-30", "MAT-EVA-30", "30 mm — zestaw 9 szt.", 240, {
        thickness: "30mm",
        pieces: "9",
      }),
    ],
    specs: [
      { label: "Materiał", value: "Pianka EVA" },
      { label: "Łączenie", value: "Krawędzie puzzle + listwy brzegowe" },
      { label: "Grubość", value: "20 mm lub 30 mm" },
      { label: "Zestaw", value: "9 sztuk" },
    ],
    featured: false,
    relatedSlugs: ["mata-promat-ring-sport", "materac-gimnastyczny-t120"],
  },

  /* --------------------- GRUPA 4 — Wyposażenie sal ----------------------- */
  {
    id: "prod-zestaw-startowy",
    slug: "zestaw-startowy-klub-bokserski",
    name: "Zestaw startowy dla klubu bokserskiego",
    shortDescription:
      "Komplet wyposażenia do uruchomienia sali bokserskiej: 4 worki, 2 gruszki, 8 par rękawic i maty.",
    description:
      "Zestaw zbiera w jeden pakiet sprzęt potrzebny do otwarcia sali bokserskiej. W skład wchodzą 4 worki Super, 2 gruszki bokserskie, 8 par rękawic treningowych oraz maty pokrywające strefę roboczą. Konfiguracja pokrywa jednoczesny trening grupy na stanowiskach workowych i szybkościowych. Skład można rozszerzyć o mocowania i ring — dobieramy je przy wycenie obiektu.",
    categorySlug: "wyposazenie-sal",
    intents: ["gym-equipment", "wholesale"],
    images: [
      img("1599058917765-a780eda07a3e", "Wyposażenie sali bokserskiej — worki i stanowiska"),
      img("1517438476312-10d79c077509", "Stanowiska workowe w klubie bokserskim"),
    ],
    variants: [
      variant("v-zestaw-klub", "SET-KLUB-01", "Zestaw startowy — komplet", 4200, {
        worki: "4x Super",
        gruszki: "2",
        rekawice: "8 par treningowych",
        maty: "strefa robocza",
      }),
    ],
    specs: [
      { label: "Worki", value: "4 x Worek bokserski Super" },
      { label: "Gruszki", value: "2 x gruszka bokserska" },
      { label: "Rękawice", value: "8 par treningowych" },
      { label: "Maty", value: "Pokrycie strefy roboczej" },
    ],
    badge: "hit cenowy",
    featured: true,
    relatedSlugs: ["worek-bokserski-super", "belka-sufitowa-worki", "mata-promat-ring-sport"],
  },
  {
    id: "prod-belka-sufitowa",
    slug: "belka-sufitowa-worki",
    name: "Belka sufitowa do wieszania worków",
    shortDescription:
      "Belka z ocynkowanej stali o nośności min. 300 kg, w długości 2, 3 i 4 m, do montażu stanowisk workowych.",
    description:
      "Belka sufitowa tworzy trwały punkt podwieszenia worków treningowych w sali. Konstrukcja z ocynkowanej stali ma nośność minimum 300 kg na punkt, co pozwala wieszać nawet ciężkie worki klasy Kolos. Wersje 2, 3 i 4 m pozwalają rozplanować kilka stanowisk wzdłuż jednej ściany. Belkę montuje się do stropu lub ściany nośnej.",
    categorySlug: "wyposazenie-sal",
    intents: ["gym-equipment", "wholesale"],
    images: [
      img("1540497077202-7c8a3999166f", "Belka sufitowa z zawieszonymi workami"),
      img("1517438476312-10d79c077509", "Stanowiska workowe na belce sufitowej"),
    ],
    variants: [
      variant("v-belka-2", "MOC-BEL-2", "2 m", 280, { length: "2m", material: "stal ocynkowana" }),
      variant("v-belka-3", "MOC-BEL-3", "3 m", 430, { length: "3m", material: "stal ocynkowana" }),
      variant("v-belka-4", "MOC-BEL-4", "4 m", 580, { length: "4m", material: "stal ocynkowana" }),
    ],
    specs: [
      { label: "Materiał", value: "Stal ocynkowana" },
      { label: "Nośność", value: "Min. 300 kg na punkt" },
      { label: "Długości", value: "2, 3, 4 m" },
      { label: "Montaż", value: "Strop lub ściana nośna" },
    ],
    featured: false,
    relatedSlugs: ["worek-bokserski-super", "worek-bokserski-kolos", "stojak-na-worek-wolnostojacy"],
  },
  {
    id: "prod-stojak-worek",
    slug: "stojak-na-worek-wolnostojacy",
    name: "Stojak na worek wolnostojący",
    shortDescription:
      "Wolnostojący stojak do podwieszenia worka bez wiercenia w stropie, w wersji podstawowej i z platformą obciążeniową.",
    description:
      "Stojak pozwala ustawić worek tam, gdzie nie da się go zawiesić u sufitu — w wynajmowanej sali, garażu czy na hali o wysokim stropie. Wersja podstawowa stabilizowana jest płytami obciążeniowymi, a wersja z platformą obciążeniową ma poszerzoną podstawę pod większe obciążenie i mocniejszą pracę. Konstrukcja stalowa malowana proszkowo.",
    categorySlug: "wyposazenie-sal",
    intents: ["gym-equipment", "wholesale"],
    images: [
      img("1583473848882-f9a5bc7fd2ee", "Wolnostojący stojak na worek bokserski"),
      img("1540497077202-7c8a3999166f", "Stojak z workiem treningowym w sali"),
    ],
    variants: [
      variant("v-stojak-podst", "MOC-STO-01", "Podstawowy", 490, { base: "płyty obciążeniowe" }),
      variant("v-stojak-platf", "MOC-STO-02", "Z platformą obciążeniową", 720, {
        base: "platforma obciążeniowa",
      }),
    ],
    specs: [
      { label: "Konstrukcja", value: "Stal malowana proszkowo" },
      { label: "Stabilizacja", value: "Płyty / platforma obciążeniowa" },
      { label: "Montaż", value: "Bez wiercenia w stropie" },
    ],
    featured: false,
    relatedSlugs: ["worek-bokserski-super", "belka-sufitowa-worki"],
  },

  /* --------------------- GRUPA 5 — Ringi bokserskie ---------------------- */
  {
    id: "prod-ring-amatorski",
    slug: "ring-bokserski-amatorski-5x5",
    name: "Ring bokserski amatorski 5x5m",
    shortDescription:
      "Ring 5 x 5 m na drewnianym podeście, z linami i narożnikami Ring-Sport, do klubów i zawodów amatorskich.",
    description:
      "Ring amatorski o polu walki 5 x 5 m budowany na drewnianym podeście z linami i narożnikami produkcji Ring-Sport. Przeznaczony do klubów oraz zawodów amatorskich, gdzie liczy się stabilny podest i powtarzalne wymiary. Każdą realizację dobieramy do wysokości podestu i kolorystyki obiektu, dlatego cenę ustalamy indywidualnie. Produkcja i montaż po stronie zespołu Ring-Sport.",
    categorySlug: "ringi-bokserskie",
    intents: ["rings-cages", "wholesale"],
    images: [
      img("1549719386-74dfcbf7dbed", "Ring bokserski amatorski z linami"),
      img("1517438476312-10d79c077509", "Narożnik ringu bokserskiego"),
    ],
    variants: [
      onRequestVariant("v-ring-amat", "RING-AMAT-5", "Pole walki 5 x 5 m", {
        ring: "5x5m",
        podest: "drewniany",
      }),
    ],
    specs: [
      { label: "Pole walki", value: "5 x 5 m" },
      { label: "Podest", value: "Drewniany" },
      { label: "Wyposażenie", value: "Liny i narożniki Ring-Sport" },
      { label: "Przeznaczenie", value: "Kluby, zawody amatorskie" },
    ],
    badge: "premium",
    featured: true,
    relatedSlugs: ["ring-bokserski-profesjonalny-6x6", "klatka-mma-oktagon-6m"],
  },
  {
    id: "prod-ring-profesjonalny",
    slug: "ring-bokserski-profesjonalny-6x6",
    name: "Ring bokserski profesjonalny 6x6m",
    shortDescription:
      "Ring 6 x 6 m zgodny z wymogami federacji, z certyfikowanymi linami i opcją podłogi sprężystej.",
    description:
      "Ring profesjonalny o polu walki 6 x 6 m spełnia wymogi federacji dotyczące wymiarów i lin. Certyfikowane liny i osłony narożników zapewniają powtarzalne, bezpieczne warunki walki. Opcjonalna podłoga sprężysta amortyzuje pracę nóg podczas długich gal i turniejów. Wymiary, wysokość podestu i branding ustalamy przy wycenie — produkcję i montaż realizuje zespół Ring-Sport.",
    categorySlug: "ringi-bokserskie",
    intents: ["rings-cages", "wholesale"],
    images: [
      img("1591117207239-788bf8de6c3b", "Profesjonalny ring bokserski na hali"),
      img("1549719386-74dfcbf7dbed", "Liny i narożnik profesjonalnego ringu"),
    ],
    variants: [
      onRequestVariant("v-ring-prof", "RING-PRO-6", "Pole walki 6 x 6 m", {
        ring: "6x6m",
        podloga: "opcja sprężysta",
      }),
    ],
    specs: [
      { label: "Pole walki", value: "6 x 6 m" },
      { label: "Liny", value: "Certyfikowane" },
      { label: "Podłoga", value: "Opcja sprężysta" },
      { label: "Zgodność", value: "Wymogi federacji" },
    ],
    badge: "premium",
    featured: false,
    relatedSlugs: ["ring-bokserski-amatorski-5x5", "klatka-mma-oktagon-6m"],
  },

  /* ------------------------ GRUPA 6 — Klatki MMA ------------------------- */
  {
    id: "prod-klatka-oktagon-6m",
    slug: "klatka-mma-oktagon-6m",
    name: "Klatka MMA oktagon 6m",
    shortDescription:
      "Ośmiokątna klatka MMA o średnicy 6 m: stalowa konstrukcja, siatka octagon i panele podłogowe, z montażem.",
    description:
      "Oktagon o średnicy 6 m to pełnowymiarowa klatka MMA do klubów i gal. Stalowa konstrukcja i siatka octagon utrzymują napięcie ścian podczas walki w zwarciu, a panele podłogowe pokrywają całe pole. Wysokość ścian, kolorystykę powłok i branding ustalamy przy wycenie. Montaż wykonuje zespół Ring-Sport na miejscu, dlatego cenę podajemy po poznaniu obiektu.",
    categorySlug: "klatki-mma",
    intents: ["rings-cages", "wholesale"],
    images: [
      img("1534438327276-14e5300c3a48", "Ośmiokątna klatka MMA na hali"),
      img("1571902943202-507ec2618e8f", "Siatka i panele podłogowe klatki MMA"),
    ],
    variants: [
      onRequestVariant("v-okt-6", "MMA-OKT-6", "Oktagon — średnica 6 m", {
        shape: "oktagon",
        diameter: "6m",
      }),
    ],
    specs: [
      { label: "Kształt", value: "Oktagon" },
      { label: "Średnica", value: "6 m" },
      { label: "Konstrukcja", value: "Stal + siatka octagon" },
      { label: "Podłoga", value: "Panele podłogowe" },
    ],
    badge: "premium",
    featured: true,
    relatedSlugs: ["klatka-mma-4m", "mata-promat-ring-sport", "ring-bokserski-profesjonalny-6x6"],
  },
  {
    id: "prod-klatka-4m",
    slug: "klatka-mma-4m",
    name: "Klatka MMA 4m",
    shortDescription:
      "Mniejsza klatka MMA o średnicy 4 m do szkół MMA i mniejszych sal treningowych.",
    description:
      "Klatka 4 m to wersja do mniejszych sal, szkół MMA i ośrodków treningowych, w których pełny oktagon 6 m nie mieści się w obrysie pomieszczenia. Zachowuje stalową konstrukcję i siatkę, dając realistyczne warunki pracy przy ścianie i w zwarciu. Wymiary, wysokość i wykończenie dobieramy do sali, a montaż prowadzi zespół Ring-Sport — stąd wycena indywidualna.",
    categorySlug: "klatki-mma",
    intents: ["rings-cages", "wholesale"],
    images: [
      img("1571902943202-507ec2618e8f", "Klatka MMA o średnicy 4 m w sali treningowej"),
      img("1534438327276-14e5300c3a48", "Trening w mniejszej klatce MMA"),
    ],
    variants: [
      onRequestVariant("v-okt-4", "MMA-OKT-4", "Klatka — średnica 4 m", {
        diameter: "4m",
      }),
    ],
    specs: [
      { label: "Średnica", value: "4 m" },
      { label: "Konstrukcja", value: "Stal + siatka" },
      { label: "Przeznaczenie", value: "Szkoły MMA, mniejsze sale" },
    ],
    featured: false,
    relatedSlugs: ["klatka-mma-oktagon-6m", "mata-promat-ring-sport"],
  },

  /* ------------------------- GRUPA 7 — Akcesoria ------------------------- */
  {
    id: "prod-bandaze",
    slug: "bandaze-bokserskie",
    name: "Bandaże bokserskie",
    shortDescription:
      "Bandaże do owijania dłoni pod rękawice, bawełniane i elastyczne, w długości 2–3 m i trzech kolorach.",
    description:
      "Bandaże stabilizują nadgarstek i kostki dłoni pod rękawicami, ograniczając ryzyko kontuzji podczas pracy uderzeniowej. Wersja bawełniana 2 m sprawdza się przy lżejszym treningu, 3 m daje pełne owinięcie dłoni, a bandaż elastyczny 3 m dopasowuje ucisk do nadgarstka. Dostępne w kolorach czarnym, czerwonym i białym, z rzepem i pętlą na kciuk.",
    categorySlug: "akcesoria",
    intents: ["training"],
    images: [
      img("1606889464198-fcb18894cf50", "Zwinięte bandaże bokserskie"),
      img("1544717297-fa95b6ee9643", "Owijanie dłoni bandażem bokserskim"),
    ],
    variants: [
      variant("v-band-2-baw", "ACC-BAND-2B", "2 m — bawełna", 20, {
        length: "2m",
        material: "bawełna",
        color: "czarny / czerwony / biały",
      }),
      variant("v-band-3-baw", "ACC-BAND-3B", "3 m — bawełna", 30, {
        length: "3m",
        material: "bawełna",
        color: "czarny / czerwony / biały",
      }),
      variant("v-band-3-el", "ACC-BAND-3E", "3 m — elastyczne", 45, {
        length: "3m",
        material: "elastyczne",
        color: "czarny / czerwony / biały",
      }),
    ],
    specs: [
      { label: "Długości", value: "2 m, 3 m" },
      { label: "Materiał", value: "Bawełna lub bandaż elastyczny" },
      { label: "Kolory", value: "Czarny, czerwony, biały" },
      { label: "Zapięcie", value: "Rzep + pętla na kciuk" },
    ],
    featured: false,
    relatedSlugs: ["rekawice-bokserskie-treningowe", "rekawice-sparingowe-skorzane"],
  },
  {
    id: "prod-tarcza-lapka",
    slug: "tarcza-lapka-treningowa",
    name: "Tarcza łapka treningowa",
    shortDescription:
      "Łapa trenerska do pracy nad ciosami i kombinacjami, dostępna pojedynczo lub w zestawie 2 sztuk.",
    description:
      "Łapki trenerskie służą do podawania ciosów i ćwiczenia kombinacji w parze trener–zawodnik. Wyprofilowana powierzchnia trafień i amortyzująca pianka chronią nadgarstek trzymającego przy seriach uderzeń. Wariant pojedynczy uzupełnia braki w sali, zestaw 2 sztuk to komplet na jedno stanowisko. Powierzchnia ze skóry syntetycznej z uchwytem i pętlą na dłoń.",
    categorySlug: "akcesoria",
    intents: ["training"],
    images: [
      img("1544717297-fa95b6ee9643", "Tarcza łapka treningowa w pracy z trenerem"),
      img("1606889464198-fcb18894cf50", "Para łapek trenerskich"),
    ],
    variants: [
      variant("v-lapka-1", "ACC-LAP-1", "Pojedyncza", 90, { pieces: "1" }),
      variant("v-lapka-2", "ACC-LAP-2", "Zestaw 2 szt.", 160, { pieces: "2" }),
    ],
    specs: [
      { label: "Materiał", value: "Skóra syntetyczna" },
      { label: "Wypełnienie", value: "Pianka amortyzująca" },
      { label: "Warianty", value: "Pojedyncza lub zestaw 2 szt." },
    ],
    featured: false,
    relatedSlugs: ["rekawice-bokserskie-treningowe", "bandaze-bokserskie"],
  },
];

/** Public, derived catalog. `basePrice` and `priceOnRequest` are computed. */
export const products: Product[] = productSeeds.map(buildProduct);
