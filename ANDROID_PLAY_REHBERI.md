# Tete Mod — Google Play & Android (TWA) Kurulum Rehberi

Tete Mod bir **PWA (Progressive Web App)** olarak hazırlandı. Google Play kişisel kitaplığınızda (dahili/kapalı test olarak) görünmesi için **Bubblewrap (TWA)** veya **PWABuilder** ile Android `.aab` paketine dönüştürmeniz gerekir.

## 1. Yöntem: PWABuilder (En Kolay, Kodsuz)
1. Uygulamayı yayınladıktan (Publish) sonra herkese açık HTTPS adresini kopyalayın:
   `https://ais-pre-t23pqcqoy6joxlglhn2yvh-785026393075.europe-west1.run.app`
2. [pwabuilder.com](https://www.pwabuilder.com) adresine girip bağlantıyı yapıştırın.
3. **Package for stores → Android** seçin.
4. Paket adını **`com.tetemod.app`**, uygulama adını **`Tete Mod`** olarak bırakıp `.aab` + `.apk` paketini indirin.

## 2. Yöntem: Bubblewrap CLI (Bu Projedeki `twa-manifest.json` ile)
Bilgisayarınızda Node.js kuruluysa proje klasöründe şu komutları çalıştırın:

```bash
npm i -g @bubblewrap/cli
bubblewrap init --manifest=https://ais-pre-t23pqcqoy6joxlglhn2yvh-785026393075.europe-west1.run.app/manifest.webmanifest
bubblewrap build
```

Bu komut `app-release-bundle.aab` (Google Play için) ve `app-release-signed.apk` (telefona doğrudan kurmak için) dosyalarını üretir.

## 3. Google Play Console Kişisel Kitaplığa Ekleme
1. [play.google.com/console](https://play.google.com/console) → **Uygulama oluştur** → Ad: **Tete Mod**.
2. **Test et ve yayınla → Dahili test** bölümüne gidip `.aab` dosyasını yükleyin.
3. Kendi Gmail adresinizi test kullanıcısı olarak ekleyin ve verilen test bağlantısına tıklayın.
4. Uygulama artık **Google Play kişisel kitaplığınızda** görünür ve doğrudan indirilebilir.

## 4. Adres Çubuğunu Gizlemek (Digital Asset Links)
1. Play Console → **Uygulama bütünlüğü → Uygulama imzalama** sayfasından **SHA-256 sertifika parmak izini** kopyalayın.
2. `public/.well-known/assetlinks.json` dosyasındaki `BURAYA_PLAY_CONSOLE_APP_SIGNING_SHA256_DEGERINI_YAPISTIRIN` yerine yapıştırın ve uygulamayı yeniden yayınlayın.

> **Önemli Not:** Resmi Google Play Store yalnızca Google'ın sürücü güvenliği kurallarına uyan (sürüş sırasında video oynatmayan) uygulamaları genel mağazada onaylar. Kendi **dahili test** kitaplığınızda veya **Android multimedya / APK** kullanımınızda doğrudan kurabilirsiniz.
