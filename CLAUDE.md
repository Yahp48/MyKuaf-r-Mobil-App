# BiBakım

Kadınlara yönelik güzellik işletmeleri (kuaför, güzellik, tırnak, cilt, spa…) için mobil uygulama + backend + işletme
ve yönetim paneli: harita üzerinden işletme bulma, randevu, ürün mağazası, sepet ve ödeme, cüzdan, bildirimler.
Arayüz dili Türkçe. Uygulama adı "BiBakım" (eski adları MyKuaför, Bakımca. Dikkat: bibakim.com.tr ve "Bibakım"
adlı mobil araç servisi uygulaması başka şirkete ait; marka araştırması gerekli — klasör, veritabanı ve `@mykuafor.test`
demo e-postaları bilerek eski adla kaldı). Paket kimliği `com.symmetrygroup.bibakim`, derin bağlantı şeması `bibakim://`.
İşleten şirket Symmetry Group Ltd. Şti.
Hedef: Play Store ve App Store'da yayın — prototip değil, mağaza kurallarına uygun olmalı.

## Yapı
- Kök dizin: Expo mobil uygulaması (saf JavaScript) — müşteriler
- `backend/`: Node.js + TypeScript API (ayrıntılar `backend/README.md`)
- `dashboard/`: işletme paneli, React + Vite + TypeScript (ayrıntılar `dashboard/README.md`, tasarım `dashboard/DESIGN.md`)
- İki işletme türü: `SALON` (hizmet işletmesi) ve `SELLER` (ürün satıcısı). Hesap rolü `BUSINESS_OWNER`;
  işletme hesapları mobil uygulamaya, müşteri hesapları panele giremez
- Hizmet işletmesi alt türü `Salon.kind`: HAIR (kuaför), BEAUTY, NAIL, SKIN, MASSAGE (kadınlara özel spa), BROW_LASH, MAKEUP.
  Panel türe göre uyarlanır (`dashboard/src/lib/kinds.ts`); hazır hizmet kataloğu `backend/src/modules/catalog/services.ts`
  (tıbbi işlemler — dolgu, botoks — bilerek yok). Masaj işletmesi rehbere OSM'den alınmaz, yalnızca doğrulanmış kayıtla

## Mobil teknoloji
- Expo SDK 58, React Native 0.88, React 19.3 (Expo Go mağaza sürümü yalnızca güncel SDK'yı açar)
- Expo CNG: `android/` ve `ios/` git'te YOK; native ayarlar `app.config.js`'te (EAS Build / `npx expo prebuild`)
- Navigasyon: `@react-navigation/stack`. `App.js` oturuma göre `AuthStack` (giriş/kayıt) veya `MainStack` gösterir
- Global durum: `context/AppContext.js` → oturum, sunucudaki sepet, okunmamış bildirim sayısı
- Canlı bağlantı: `services/realtime.js` (Socket.IO). `salons:changed`, `catalog:changed`, `availability:changed`
  (boş saatler), `appointment:updated`, `order:updated`, `notification:new`, `payment:updated`; ekranlarda `useRealtimeEvent`.
  Sunucu odaları: `user:<id>`, `business:<id>` (randevu/sipariş/yorum, `business:updated`, `product:moderated`),
  `admins` (`admin:activity`). Panel: `dashboard/src/lib/realtime.ts` (TanStack Query anahtarlarını tazeler)
- Alt menü App kökünde tek (`PersistentBottomNav`, `components/BottomNav.js`); ekranlar yalnızca `<BottomNavSpacer />` koyar.
  Hangi ekranda görüneceği `ROUTE_TAB`'da
- Geri bildirim: `Alert.alert` KULLANILMAZ. `components/Feedback.js` → `toast.success/error/info` (kısa, akışı durdurmaz),
  `confirm({...})` yalnızca geri alınamaz işlemler için. Gereksiz "eklendi" mesajı yok (sepet rozeti zıplar)
- API: `services/api.js` tek istemci. Yenileme token'ı `expo-secure-store`'da, erişim token'ı bellekte; 401'de otomatik yenileme
- API adresi: `config.js` → `.env`'deki `EXPO_PUBLIC_API_URL`; geliştirmede boşsa Expo host IP'si:5000
- Ödeme: `services/checkout.js` sağlayıcının güvenli sayfasını uygulama içi pencerede açar (`components/PaymentSheet.js`,
  App kökünde `<PaymentHost />`; WebView, dönüş adresini yakalar), sonucu sunucudan sorgular.
  Uygulama kart bilgisi ASLA toplamaz (PCI-DSS)
- Ortak bileşenler: `components/` (AppHeader, BottomNav, DraggableSheet, SalonSheet, PhotoViewer, ProductCard, ContactList, ui.js, theme.js, useRemote.js)
- Canlı deneme (alt menüde "Dene", `screens/TryOnScreen.js`): WebView içinde MediaPipe Tasks Vision
  (`components/tryon/page.js`, sürüm sabit); yüz şekli, saç modeli (2B saç katmanı, 3 noktalı afin yerleşim,
  kendi saçı push-pull dolgu ile gizlenir), saç rengi, makyaj cihazda işlenir, görüntü sunucuya gitmez.
  Saç katmanları `assets/tryon/hair/` (Unsplash kaynaklı, CREDITS.md), katalog `components/tryon/catalog.js`
- Yapay zekâ ile gerçekçi deneme (`screens/AiTryOnScreen.js`, API `/api/tryon/ai`): fotoğraf açık rızayla
  AILabTools'a gider (TRYON_AI_PROVIDER + AILABTOOLS_API_KEY; boşsa özellik gizli), günlük sınır TRYON_AI_DAILY_LIMIT
- Uygulama yalnızca kadınlara yöneliktir: erkek/unisex içerik, salon türü veya seçenek eklenmez
- Salonlar: randevu alınabilen (işletme panelden yönetir) + rehber kaydı (`isListing`, gerçek İstanbul salonları,
  `backend/prisma/data/istanbul-salons.ts`, kaynak OpenStreetMap/ODbL — atıf zorunlu; fotoğraf/puan kopyalanmaz,
  saat bilinmiyorsa uydurulmaz). Randevu/müsaitlik yalnızca `bookableSalonWhere`
- Kayıtlı kart: kart ödeme kuruluşunda saklanır, bizde yalnızca anahtar + son 4 hane (`SavedCard`); kart ekleme 1 TL doğrulama + iade
- Yönetim paneli (`dashboard/src/pages/admin`, API `/api/admin` + `admin/center.ts`, rol ADMIN): canlı özet (bugün,
  30 gün, 14 günlük grafik), işletme doğrulama (vergi levhası `private-uploads/` içinde), askıya alma, rehber sahiplenme,
  müşteriler (askıya alma → giriş/yenileme kapanır), tüm randevu/sipariş/ödemeler, ürün denetimi (`blockedAt`,
  satıcı açamaz), kategoriler, destek yanıtı, yorum gizleme, işlem geçmişi (`AdminAction`, her değiştirici işlem
  `audit(res, …)` ile yazılır). Hatırlatma/bekleme listesi işleri `backend/src/modules/appointments/jobs.ts`, puan `modules/loyalty`
- Ürün rozetleri (`backend/src/modules/products/metrics.ts`) yalnızca gerçek satış/favori verisinden; mağaza logosunu satıcı kendisi yükler
- İndirim: hizmet başına yüzde + tarih aralığı; fiyat randevu gününe göre sunucuda hesaplanır (`backend/src/modules/salons/discount.ts`).
  Son 30 günde fiyatı artırılan hizmette indirim yok, indirim sürerken fiyat artırılamaz
- Şirket bilgisi (faturayı kesen taraf, Symmetry Group): backend `.env` → `COMPANY_*`, API `/api/meta/company`;
  uygulamada Hakkında + KVKK, panelde yasal sayfalar. Boşsa gösterilmez; production'da zorunlu. İletişim alanı
  `SUPPORT_EMAIL`'den gelir (şirketin genel e-postası değil)
- Harita: `components/AppMap.js` (react-native-maps). Derlenmiş ANDROID uygulamasında harita ŞİMDİLİK KAPALI
  (`MAP_AVAILABLE`), ana ekran işletme listesini açar: Google Maps anahtarlı ve MapLibre'li derlemeler telefonda
  açılışta kapandı, sebep cihaz kaydı (adb logcat) okunmadan bulunamadı. Haritayı açmadan önce logcat ile teşhis edin.
  iOS'ta Apple Haritalar, Expo Go'da react-native-maps. İmza SHA-1 (EAS): 19:94:8F:CE:84:3B:AB:28:DD:2D:DE:62:55:AD:79:C8:95:B7:8F:17
- Telefona kurulan deneme: `eas build -p android --profile preview` (APK, yerel sunucuya 192.168.0.6 üzerinden bağlanır)
- iOS: `app.config.js` → `ios.privacyManifests` (izleme yok, konum cihazda kalır); iOS haritası Apple Maps
- Tasarım: tek vurgu rengi `#C9184A` (`colors.primary`), beyaz başlık ve alt menü, gri yüzey üzerinde gruplu kartlar,
  Ionicons çizgi ikonlar. Renkleri ekranlara sabit yazma; `components/theme.js`'ten al

## Backend teknoloji
- Express 5, PostgreSQL 17 + Prisma ORM 7 (driver adapter `@prisma/adapter-pg`), Zod 4, JWT + Argon2id
- Para kuruş cinsinden Int; API'de TL ondalık. Fiyatlar her zaman sunucuda hesaplanır
- Çift rezervasyon PostgreSQL exclusion constraint ile engellenir (migration'da elle eklenmiş SQL)
- Ödeme sağlayıcısı soyut (`payments/providers.ts`): `PAYMENT_PROVIDER=mock` (geliştirme) | `paytr` (iFrame API: bizim
  barındırdığımız sayfada PayTR iframe'i, hash'li bildirim `POST /api/payments/paytr/callback`, iade, durum sorgusu;
  `PAYTR_TEST_MODE=1` denemede) | `iyzico` (yazılmadı). Production'da mock ve PayTR test modu yasak.
  PayTR iFrame kart saklamaz → `supportsSavedCards=false`, "Kayıtlı kartlarım" gizlenir

## Komutlar
Mobil (kök dizin):
- `npm install`, `npx expo start`
- `npx expo export --platform android --output-dir dist` — derleme kontrolü (her değişiklikten sonra)
- `npx expo-doctor` — bağımlılık/yapılandırma kontrolü
Backend (`backend/`):
- `docker compose up -d` (PostgreSQL), `npm run db:deploy`, `npm run db:seed`, `npm run dev`
- `npm test` (82 test, `mykuafor_test` veritabanı), `npm run typecheck`
- Şema değişikliği: `prisma/schema.prisma` düzenle → `npm run db:migrate -- --name <ad>`
- Demo hesapları (yalnızca yerel seed, şifre `Demo12345`): müşteri `demo@mykuafor.test`,
  kuaför paneli `salon@mykuafor.test` ("BiBakım Demo Salon", Kadıköy), satıcı paneli `satici@mykuafor.test`,
  yönetim paneli `admin@mykuafor.test` (/yonetim). Her işletme türü için örnek işletme ("Örnek …"):
  `guzellik@`, `tirnak@`, `cilt@`, `spa@`, `kirpik@`, `makyaj@` (hepsi `mykuafor.test`). Production'da yönetici: `npm run admin:create -- <e-posta> "<Ad>"`
Panel (`dashboard/`): `npm run dev` (http://localhost:5173, /api'yi :5000'e yönlendirir), `npm run build`
Telefonla test: backend `.env` → `PUBLIC_BASE_URL=http://<bilgisayar-IP>:5000`; `npx expo start` → Expo Go ile QR

## Kurallar
- `.env` asla commit edilmez. Yeni anahtar → ilgili `.env.example`'a boş olarak ekle
- `EXPO_PUBLIC_*` değerleri uygulama paketine gömülür: gizli anahtar koyma (gizli anahtarlar backend'de)
- Yeni mobil paket: `npx expo install <paket>` (SDK 58 uyumlu sürüm)
- Ekran metinleri Türkçe; kod içi isimler İngilizce
- Mağaza kuralları: hesap silme uygulama içinde kalmalı (AccountSettings), sahte veri/yorum/indirim gösterilmez,
  çalışmayan özellik menüde yer almaz, izin metinleri Türkçe ve gerekçeli
- Her adım ayrı commit; doğrulama: mobil bundle + `backend` testleri

## Bilinen eksikler / sıradaki işler
1. PayTR mağaza hesabı: başvuru → panel BİLGİ sayfasındaki `PAYTR_MERCHANT_ID/KEY/SALT`, panelde Bildirim URL'si.
   Satıcılara para bölüşümü için PayTR Pazaryeri (platform transfer API) ayrıca entegre edilmeli
2. Cüzdana kartla para yükleme elektronik para sayılabilir (6493 sayılı Kanun, lisans gerekir): yayından önce
   kaldırılmalı veya hukukçuya sorulmalı (iade/puan bakiyesi ayrı tutulabilir)
3. Production altyapısı: barındırma, alan adı + HTTPS, SMTP, EAS projectId (push bildirimleri için)
4. Gerçek içerik: şirket bilgileri yerel `.env`'de girildi; production ortamına da aynen girilmeli:
   unvan "SYMMETRY GROUP TERCÜME-TURİZM-TASARIM-YAZILIM-MATBAA-REKLAM SANATLARI İÇ ve DIŞ TİC. LTD. ŞTİ.",
   kısa ad "Symmetry Group Ltd. Şti.", adres "İstiklal Cad. No:36-1 K:4 D:19 Beyoğlu/İstanbul", Beyoğlu VD 7840321396.
   Symmetry Group yalnızca projeyi yapan ve faturayı kesen şirkettir; genel iletişimi (info@symmetrygroup.com.tr,
   +90 212 274 9571) üründe GÖSTERİLMEZ, yalnızca faturalama/sözleşme için. Platformun kendi iletişimi ayrı:
   backend `SUPPORT_EMAIL`/`SUPPORT_PHONE`, uygulama `EXPO_PUBLIC_SUPPORT_*` (boşsa gizli).
   EKSİK: platform e-postası `SUPPORT_EMAIL` (production'da zorunlu), `COMPANY_MERSIS`, `COMPANY_KEP`; KVKK metni (PrivacyScreen) ve mesafeli satış sözleşmesi hukukçu onayından geçmeli;
   destek telefonu/WhatsApp/e-posta/sosyal medya `.env` → `EXPO_PUBLIC_SUPPORT_*` ile girilmeli (boşsa gösterilmez)
5. Görsel yükleme yerel diskte (`backend/uploads`); production'da S3 uyumlu depolamaya taşınmalı
7. Simge geçici (`scripts/make-icons.js`, geometrik "b"); profesyonel logo gelince değiştirilmeli.
   Mağaza kaydı: gizlilik politikası `/gizlilik`, hesap silme `/hesap-silme` (panel sitesinde), App Store inceleme
   için production demo hesabı, ekran görüntüleri, `eas.json` + EAS projectId
6. Alan adı alınmadı (bibakim.com, .com.tr, .tr başkasında; yalnızca bibakim.app boştu): panel (`isletme.bibakim.app`) index.html, robots.txt ve sitemap.xml'de yer tutucu
