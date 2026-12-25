# Ne Pişirsem? 🍲

Karar yorgunluğunu bitiren, dolabındaki malzemelerle israfı önleyen ve haftalık mutfak planını tek yerde toplayan **React Native (Expo + TypeScript)** mobil uygulaması.

## Özellikler

- **Keşfet (Kaydır & Karar Ver):** Sağa/sola kaydırmalı kart destesi, 5 farklı profil filtresi (*15 Dk / Tek Tencere*, *Öğrenci & Ekonomik*, *Klasik Ev Yemeği*, *Sporcu / Protein*, *Vejetaryen / Sağlıklı*), hızlı süre/tek tencere filtreleri ve tek tıkla **"Karar Ver"** sürpriz seçici.
- **Dolabım (Buzdolabı Eşleştirici):** Hızlı dolap şablonları (*Öğrenci Dolabı*, *Klasik Türk Dolabı*, *Sporcu Dolabı*, *Yeşil & Hafif*), fotoğrafla tarama demosu, kategorize malzeme seçimi ve dolaptaki malzemelere göre `%` uyumlu anlık tarif sıralaması.
- **Haftalık Plan & Akıllı Alışveriş Listesi:** Pazartesi–Pazar (Öğle/Akşam) menü planlayıcı, dolabı önceliklendiren tek tıkla **Otomatik Haftalık Menü Oluşturucu** ve dolabında zaten bulunan malzemeleri otomatik düşen reyon bazlı alışveriş listesi.
- **Ortak Karar (Çift / Ev Arkadaşı Modu):** Üyelik gerektirmeyen **"Telefonu Uzat"** sırayla seçim akışı ve gizli devir ekranı. `src/services/matchSession.ts` içindeki `MatchSessionService` arayüzü oda kodu tabanlı gerçek zamanlı online eşleşmeye bağlanmaya hazırdır.
- **Tarif Detay & Pişirme Modu:** Kişi sayısına göre dinamik malzeme ölçekleyici, dolap durumu işaretleri, işaretlenebilir pişirme adımları ve adım bazlı canlı geri sayım zamanlayıcısı.

## Kurulum ve Çalıştırma

```bash
npm install
```

- **Telefonda (Expo Go):**
  ```bash
  npm start
  ```
  QR kodu iOS/Android Expo Go uygulamasıyla okutun.
- **Web Önizleme:**
  ```bash
  npm run web
  ```
- **Tip Kontrolü & Web Derlemesi:**
  ```bash
  npx tsc --noEmit
  npx expo export --platform web
  ```

## Proje Yapısı

- `App.tsx` — 4 sekmeli ana navigasyon kabuğu ve bildirim (toast) katmanı
- `src/theme/tokens.ts` — Sıcak mutfak renk paleti (krem, terracotta, zeytin yeşili, espresso)
- `src/data/ingredients.ts` — Türk mutfağı malzeme kataloğu ve hızlı dolap şablonları
- `src/data/recipes.ts` — 24 özgün Türk mutfağı tarifi
- `src/services/recommendation.ts` — Dolap eşleştirme, akıllı haftalık menü ve israf-önleyen alışveriş motoru
- `src/services/matchSession.ts` — Çift/ev arkadaşı eşleşme servisi (online oda mimarisine hazır)
- `src/screens/` — `DiscoverScreen`, `FridgeScreen`, `PlanScreen`, `MatchScreen`
- `src/components/` — `SwipeDeck`, `RecipeHeroCard`, `RecipeDetailModal`, `ProfileChipBar`
