# Google Play Store Yayın Metinleri ve Kontrol Listesi — Ne Pişirsem?

Aşağıdaki metinleri doğrudan **Google Play Console → Ana mağaza girişi** alanlarına kopyalayıp yapıştırabilirsiniz.

---

## 1. Mağaza Girişi Metinleri (Türkçe)

### Uygulama Adı *(en fazla 30 karakter)*
```
Ne Pişirsem? - Tarif & Menü
```

### Kısa Açıklama *(en fazla 80 karakter — şu an 77 karakter)*
```
Dolabındaki malzemelerle tarif bul, haftanı planla ve birlikte karar ver!
```

### Tam Açıklama *(en fazla 4000 karakter)*
```
"Bugün ne pişirsem?" derdine 10 saniyede son! 🍲

Ne Pişirsem?, elinizdeki malzemelerle israfı önleyen, karar yorgunluğunu bitiren ve haftalık mutfak düzeninizi tek çatı altında toplayan sıcak ve pratik yemek asistanınızdır.

🔥 KEŞFET — KAYDIR & KARAR VER
• Uzun listelerde kaybolmak yerine sağa/sola kaydırarak anında karar verin.
• 5 farklı yaşam tarzı profili: 15 Dk / Tek Tencere, Öğrenci & Ekonomik, Klasik Türk Ev Yemeği, Sporcu / Yüksek Protein, Vejetaryen / Sağlıklı.
• Hiç karar veremiyor musunuz? "Karar Ver" butonuyla anında tek bir net öneri alın.

🧺 DOLABIM — ELİNDEKİLERLE PİŞİR, İSRAFI ÖNLE
• Evdeki malzemeleri işaretleyin veya tek dokunuşla hazır dolap şablonlarından (Öğrenci Dolabı, Klasik Türk Dolabı, Sporcu Dolabı, Yeşil & Hafif) birini yükleyin.
• Dolabınızla %100 uyumlu yemekleri en üstte görün, eksik malzemeleri tek tıkla alışveriş listesine aktarın.

📅 HAFTALIK MENÜ & AKILLI ALIŞVERİŞ LİSTESİ
• Pazartesi'den Pazar'a öğle ve akşam öğünlerinizi kolayca planlayın veya tek tıkla otomatik haftalık menü oluşturun.
• Akıllı alışveriş listesi, haftalık planınız için gereken tüm malzemeleri toplar ve dolabınızda zaten bulunanları otomatik düşerek gereksiz harcamayı önler.

🤝 ORTAK KARAR — ÇİFT & EV ARKADAŞI MODU
• "Ne yesek?" tartışmasını 60 saniyede bitirin!
• Üyelik gerektirmeden telefonu sırayla uzatıp ayrı ayrı kaydırın; sadece ikinizin de canının çektiği ortak yemekler ekranda eşleşsin.

⏱️ ADIM ADIM PİŞİRME MODU
• Kişi sayısına göre otomatik malzeme ölçüsü hesaplama
• Şefin püf noktaları ve kalori/protein değerleri
• İşaretlenebilir adımlar ve dahili geri sayım zamanlayıcısı

Üyelik gerekmez, internet olmadan da çalışır, verileriniz yalnızca kendi telefonunuzda kalır. Afiyet olsun!
```

---

## 2. Kategori ve Etiket Önerileri

- **Kategori:** Yeme ve İçme (Food & Drink)
- **Ücretlendirme:** Ücretsiz
- **Etiketler:** Yemek Tarifleri, Menü Planlayıcı, Alışveriş Listesi, Sağlıklı Beslenme, Ev Yemekleri

---

## 3. Hazır Mağaza Görselleri

Bu repoda Google Play'in istediği tam piksel ölçülerinde hazır dosyalar bulunuyor:
- **Uygulama İkonu (`512×512` PNG):** `store/play-store-icon-512x512.png`
- **Özellik Grafiği / Kapak (`1024×500` PNG):** `store/play-store-feature-1024x500.png`
- **Telefon Ekran Görüntüleri:** Uygulamayı telefonunuzda (`npm start` → Expo Go) veya web önizlemede açıp *Keşfet*, *Dolabım*, *Haftalık Plan*, *Alışveriş Listesi* ve *Ortak Karar* ekranlarından 4–5 adet dikey ekran görüntüsü almanız yeterli.

---

## 4. Gizlilik Politikası URL'si

`docs/privacy-policy.html` dosyası hazırlandı.
1. `docs/privacy-policy.html` içindeki `destek@nepisirsem.app` adresini kendi e-posta adresinizle güncelleyin.
2. Projeyi GitHub'a yükledikten sonra repo ayarlarından **Settings → Pages → Source: Deploy from a branch (`main` / `/docs`)** seçeneğini açın.
3. Oluşan herkese açık bağlantıyı (`https://<kullaniciadiniz>.github.io/ne-pisirsem/privacy-policy.html`) Play Console → **Gizlilik politikası** alanına yapıştırın.

---

## 5. Veri Güvenliği (Data Safety) Formu Cevapları

Mevcut sürüm (v1.0.0) için Play Console Veri Güvenliği soruları:
- **Uygulamanız gerekli kullanıcı verisi türlerinden herhangi birini topluyor veya paylaşıyor mu?** → **Hayır** *(Tüm veriler yalnızca cihazda `AsyncStorage` içinde saklanır, sunucuya gönderilmez.)*
- **Hesap oluşturma / silme gerektiriyor mu?** → **Hayır**
- **Reklam içeriyor mu?** → **Hayır**

---

## 6. `.aab` Paketi Üretme (EAS Build) Adımları

> **Not:** Play Console'da paket adının benzersiz olması için isterseniz `app.json` içindeki `android.package` değerini (`com.nepisirsem.app`) kendi alan adınız/kullanıcı adınızla (ör. `com.adiniz.nepisirsem`) değiştirebilirsiniz.

```bash
npm install
npm install -g eas-cli
eas login
eas build:configure

# Kendi Android telefonunuzda doğrudan test etmek için APK:
eas build -p android --profile preview

# Google Play Console'a yüklemek için imzalı AAB:
eas build -p android --profile production
```

## 7. Kapalı Test (Bireysel Hesaplar İçin)

1. Üretilen `.aab` dosyasını **Test ve yayınlama → Test → Kapalı test (Closed testing)** kanalına yükleyin.
2. **Test kullanıcıları** sekmesinden en az **15–18 Android kullanıcısının** Gmail adresini ekleyin (Google'ın 12 kişi / kesintisiz 14 gün şartında 1–2 kişi çıkarsa sayaç bozulmaması için).
3. Test bağlantısını paylaşın, kullanıcıların katılıp uygulamayı yüklemesini sağlayın.
4. Kesintisiz **14 gün** tamamlandığında Play Console kontrol panelinden **Üretim erişimi iste** formunu doldurup gönderin.
