import { IngredientCategory, IngredientItem } from '../types/models';

export const INGREDIENT_CATEGORIES: {
  key: IngredientCategory;
  label: string;
  emoji: string;
}[] = [
  { key: 'sebze', label: 'Sebze & Yeşillik', emoji: '🥬' },
  { key: 'protein', label: 'Et, Tavuk & Yumurta', emoji: '🍗' },
  { key: 'sut', label: 'Süt & Kahvaltılık', emoji: '🧀' },
  { key: 'bakliyat', label: 'Bakliyat & Tahıl', emoji: '🌾' },
  { key: 'temel', label: 'Temel & Soslar', emoji: '🫒' },
];

export const INGREDIENTS: IngredientItem[] = [
  // Sebze & Yeşillik
  { id: 'domates', name: 'Domates', category: 'sebze', emoji: '🍅', aisle: 'Manav' },
  { id: 'sogan', name: 'Soğan', category: 'sebze', emoji: '🧅', aisle: 'Manav' },
  { id: 'sarimsak', name: 'Sarımsak', category: 'sebze', emoji: '🧄', aisle: 'Manav' },
  { id: 'yesil_biber', name: 'Yeşil Biber', category: 'sebze', emoji: '🫑', aisle: 'Manav' },
  { id: 'kapya_biber', name: 'Kapya Biber', category: 'sebze', emoji: '🌶️', aisle: 'Manav' },
  { id: 'patates', name: 'Patates', category: 'sebze', emoji: '🥔', aisle: 'Manav' },
  { id: 'havuc', name: 'Havuç', category: 'sebze', emoji: '🥕', aisle: 'Manav' },
  { id: 'kabak', name: 'Kabak', category: 'sebze', emoji: '🥒', aisle: 'Manav' },
  { id: 'patlican', name: 'Patlıcan', category: 'sebze', emoji: '🍆', aisle: 'Manav' },
  { id: 'mantar', name: 'Mantar', category: 'sebze', emoji: '🍄', aisle: 'Manav' },
  { id: 'ispanak', name: 'Ispanak', category: 'sebze', emoji: '🥬', aisle: 'Manav' },
  { id: 'maydanoz', name: 'Maydanoz', category: 'sebze', emoji: '🌿', aisle: 'Manav' },
  { id: 'dereotu', name: 'Dereotu', category: 'sebze', emoji: '🌱', aisle: 'Manav' },
  { id: 'salatalik', name: 'Salatalık', category: 'sebze', emoji: '🥒', aisle: 'Manav' },
  { id: 'marul', name: 'Marul / Roka', category: 'sebze', emoji: '🥗', aisle: 'Manav' },
  { id: 'limon', name: 'Limon', category: 'sebze', emoji: '🍋', aisle: 'Manav' },
  { id: 'avokado', name: 'Avokado', category: 'sebze', emoji: '🥑', aisle: 'Manav' },
  { id: 'brokoli', name: 'Brokoli', category: 'sebze', emoji: '🥦', aisle: 'Manav' },

  // Protein
  { id: 'yumurta', name: 'Yumurta', category: 'protein', emoji: '🥚', aisle: 'Süt & Kahvaltılık' },
  { id: 'tavuk_gogsu', name: 'Tavuk Göğsü', category: 'protein', emoji: '🍗', aisle: 'Kasap & Şarküteri' },
  { id: 'kiyma', name: 'Dana Kıyma', category: 'protein', emoji: '🥩', aisle: 'Kasap & Şarküteri' },
  { id: 'sucuk', name: 'Sucuk', category: 'protein', emoji: '🌭', aisle: 'Kasap & Şarküteri' },
  { id: 'ton_baligi', name: 'Ton Balığı', category: 'protein', emoji: '🐟', aisle: 'Bakliyat & Market' },
  { id: 'somon', name: 'Somon Fileto', category: 'protein', emoji: '🍣', aisle: 'Kasap & Şarküteri' },

  // Süt & Kahvaltılık
  { id: 'yogurt', name: 'Yoğurt', category: 'sut', emoji: '🥣', aisle: 'Süt & Kahvaltılık' },
  { id: 'kasar', name: 'Kaşar Peyniri', category: 'sut', emoji: '🧀', aisle: 'Süt & Kahvaltılık' },
  { id: 'beyaz_peynir', name: 'Beyaz Peynir', category: 'sut', emoji: '🧈', aisle: 'Süt & Kahvaltılık' },
  { id: 'tereyagi', name: 'Tereyağı', category: 'sut', emoji: '🧈', aisle: 'Süt & Kahvaltılık' },
  { id: 'sut', name: 'Süt', category: 'sut', emoji: '🥛', aisle: 'Süt & Kahvaltılık' },
  { id: 'krema', name: 'Krema', category: 'sut', emoji: '🥛', aisle: 'Süt & Kahvaltılık' },

  // Bakliyat & Tahıl
  { id: 'makarna', name: 'Makarna', category: 'bakliyat', emoji: '🍝', aisle: 'Bakliyat & Market' },
  { id: 'pirinc', name: 'Pirinç', category: 'bakliyat', emoji: '🍚', aisle: 'Bakliyat & Market' },
  { id: 'bulgur', name: 'Bulgur', category: 'bakliyat', emoji: '🌾', aisle: 'Bakliyat & Market' },
  { id: 'kirmizi_mercimek', name: 'Kırmızı Mercimek', category: 'bakliyat', emoji: '🟠', aisle: 'Bakliyat & Market' },
  { id: 'nohut', name: 'Haşlanmış Nohut', category: 'bakliyat', emoji: '🫘', aisle: 'Bakliyat & Market' },
  { id: 'kuru_fasulye', name: 'Kuru Fasulye', category: 'bakliyat', emoji: '🫘', aisle: 'Bakliyat & Market' },
  { id: 'lavas', name: 'Lavaş / Tortilla', category: 'bakliyat', emoji: '🫓', aisle: 'Bakliyat & Market' },
  { id: 'ekmek', name: 'Ekmek / Tost Ekmeği', category: 'bakliyat', emoji: '🍞', aisle: 'Bakliyat & Market' },
  { id: 'yulaf', name: 'Yulaf Ezmesi', category: 'bakliyat', emoji: '🥣', aisle: 'Bakliyat & Market' },
  { id: 'un', name: 'Un', category: 'bakliyat', emoji: '🌾', aisle: 'Bakliyat & Market' },

  // Temel & Soslar
  { id: 'salca', name: 'Domates Salçası', category: 'temel', emoji: '🥫', aisle: 'Bakliyat & Market' },
  { id: 'zeytinyagi', name: 'Zeytinyağı', category: 'temel', emoji: '🫒', aisle: 'Bakliyat & Market' },
  { id: 'soya_sosu', name: 'Soya Sosu', category: 'temel', emoji: '🫙', aisle: 'Bakliyat & Market' },
  { id: 'nar_eksisi', name: 'Nar Ekşisi', category: 'temel', emoji: '🍷', aisle: 'Bakliyat & Market' },
  { id: 'pesto', name: 'Pesto Sos', category: 'temel', emoji: '🌿', aisle: 'Bakliyat & Market' },
];

export const INGREDIENT_MAP: Record<string, IngredientItem> = INGREDIENTS.reduce(
  (acc, item) => {
    acc[item.id] = item;
    return acc;
  },
  {} as Record<string, IngredientItem>
);

export interface FridgePreset {
  id: string;
  label: string;
  emoji: string;
  description: string;
  ingredientIds: string[];
}

export const FRIDGE_PRESETS: FridgePreset[] = [
  {
    id: 'ogrenci',
    label: 'Öğrenci Dolabı',
    emoji: '🎓',
    description: 'Yumurta, makarna, salça, domates, kaşar...',
    ingredientIds: [
      'yumurta',
      'domates',
      'yesil_biber',
      'sogan',
      'makarna',
      'salca',
      'kasar',
      'tereyagi',
      'ekmek',
      'patates',
      'yogurt',
      'zeytinyagi',
    ],
  },
  {
    id: 'turk_evi',
    label: 'Klasik Türk Dolabı',
    emoji: '🏠',
    description: 'Kıyma, tavuk, pirinç, mercimek, taze sebzeler',
    ingredientIds: [
      'domates',
      'sogan',
      'sarimsak',
      'yesil_biber',
      'patates',
      'havuc',
      'patlican',
      'kiyma',
      'tavuk_gogsu',
      'yumurta',
      'yogurt',
      'tereyagi',
      'pirinc',
      'bulgur',
      'kirmizi_mercimek',
      'salca',
      'zeytinyagi',
      'maydanoz',
      'limon',
    ],
  },
  {
    id: 'sporcu',
    label: 'Sporcu Dolabı',
    emoji: '💪',
    description: 'Tavuk, yumurta, ton balığı, bulgur, brokoli',
    ingredientIds: [
      'tavuk_gogsu',
      'yumurta',
      'ton_baligi',
      'yogurt',
      'bulgur',
      'yulaf',
      'lavas',
      'brokoli',
      'marul',
      'salatalik',
      'domates',
      'avokado',
      'zeytinyagi',
      'limon',
    ],
  },
  {
    id: 'vejetaryen',
    label: 'Yeşil & Hafif',
    emoji: '🌿',
    description: 'Nohut, mercimek, kabak, mantar, ıspanak',
    ingredientIds: [
      'nohut',
      'kirmizi_mercimek',
      'kabak',
      'mantar',
      'ispanak',
      'domates',
      'sogan',
      'sarimsak',
      'havuc',
      'maydanoz',
      'dereotu',
      'yogurt',
      'beyaz_peynir',
      'bulgur',
      'zeytinyagi',
      'limon',
      'nar_eksisi',
    ],
  },
];

export const DEFAULT_FRIDGE_IDS = [
  'yumurta',
  'domates',
  'yesil_biber',
  'sogan',
  'sarimsak',
  'patates',
  'makarna',
  'salca',
  'zeytinyagi',
  'yogurt',
  'kasar',
  'tavuk_gogsu',
];
