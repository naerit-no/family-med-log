# Family Med Log · Ailemin İlaç Takibi

An ad-free family medicine log for Android and the web, built by naerit-no together with GPT.

When everyone at home is sick, even filling in a form can feel like too much. Family Med Log makes it easy to answer one question at the next handover. *Who took what, and when?*

Choose a person, type or say a medicine name, check the time and save. You can add the amount and unit later. The journal marks missing amounts as unknown.

**Android and web · Türkçe · Norsk bokmål · English · No ads or subscriptions**

## How we built it

The idea came from @naerit-no’s experience keeping track of medicines at home. @naerit-no set the priorities, tried the prototype on a phone and shared feedback. ChatGPT helped design the interface, write the code and tests, and prepare the documentation. One change came directly from that feedback. Saying a medicine name alone is enough to fill the form once a person is selected.

**Türkçe**  
Bu projeyi [@naerit-no](https://github.com/naerit-no) ve ChatGPT birlikte geliştirdi. Fikir, bütün aile hastayken ilaç saatlerini hatırlamanın ne kadar zor olabildiğinden doğdu. Kişiyi seçip yalnızca ilaç adını söyleyebilir, miktarı sonra ekleyebilirsin.

**Norsk bokmål**  
[@naerit-no](https://github.com/naerit-no) utviklet appen sammen med ChatGPT. Når hele familien er syk, kan det være vanskelig å huske hvem som fikk hvilken medisin og når. Velg en person, si navnet på medisinen og sjekk klokkeslettet før du lagrer. Mengden kan du fylle inn senere.

**Preview 0.2.0.** Use fictional records for testing. The app does not calculate doses or recommend when to take medicine. An empty history does not establish that a medicine was never taken.

## Hızlı başlangıç

Node.js 24 ve npm gerekir. Proje klasöründe çalıştırın.

```sh
npm ci
npm run check
npm test
npm run dev
```

Terminalde görünen yerel adresi açın. Değişikliklerden sonra süreci yeniden başlatın. Uygulama, telefonun diline göre Türkçe, Norveççe Bokmål veya İngilizce açılır. Ayarlardan dil ve tema değişir.

- Bir profil seçin. İlaç adına dokunun veya yazın. **Kaydet** ile tamamlayın.
- Kişiyi seçtikten sonra sadece ilaç adını söyleyebilirsiniz. Sesli giriş kaydı kendiliğinden göndermez.
- Geçmişteki bir satırdan miktar, saat ve notu sonradan düzenleyebilirsiniz. Kaydı silmek için ayrıca onay gerekir.
- Ayarlardaki ad etiketi her cihaza özeldir. Kayıt sahibini doğrulamaz.
- Kişisel hesaplar, aile fotoğrafları, yedekler, günlük verileri ve imza anahtarları depoya eklenmemelidir.

## What runs here

| Target | How to run | Storage |
| --- | --- | --- |
| Portable web | npm run build, serve dist at the root of a dedicated HTTPS origin | Browser-local storage. The service worker caches static app resources only. |
| Android test APK | npm run android | Local WebView storage. A configurable web link opens a separate journal in a system browser. |
| Hosted family journal | See [server notes](server/README.md) | Separate server adapter for the private authenticated deployment. |
| iOS | Open the web build in Safari | Native iOS distribution is outside this preview. |

The portable build and Android do **not** automatically sync with each other or the hosted journal. Use the shared site on both devices to work on the same history. Clearing browser or Android app data removes local records. Microphone support and accuracy depend on the OS, language and browser. Speech may be processed by an external service. No credentials are needed to build the portable app.

The web build expects absolute paths under /. Serving this build at a repository subpath without adjusting its root URLs will break it. No public deployment workflow is enabled.

## Android test build

Use Linux, macOS or WSL with Node.js 24, JDK 17, zip, the Android SDK platform 35 and build-tools 35.0.0. Point ANDROID_HOME at the SDK. Use a recent Android System WebView. The minimum Android API is 26.

```sh
npm ci
npm run android
```

Output is `build/FamilyMedLog-test.apk`. The Node script compiles Android resources, Java and DEX, packages the offline app, aligns it, signs it with a local **test-only** key and verifies the result. The source also accepts BUILD_TOOLS, ANDROID_JAR, ECJ_JAR and TEST_KEYSTORE overrides. It requires no online application credentials. APKs from different test keys cannot update one another directly. Removing a previous build can delete its local history.

The home-screen widget exposes three launch actions. It does not put names, medication or times on the launcher. Android uses the installed speech recognition activity and the system photo picker. The optional SHARED_SITE HTTPS environment variable adds a link to a separately hosted family journal. Do not put secrets in it. The original private site address is intentionally omitted here.

This is a test APK project. A store release needs a permanent application ID, release signing, a release bundle, platform checks and a privacy review.

## Testing and feedback

Run `npm run check`, `npm test` and `npm run build` locally. GitHub Actions runs the web checks on pushes to main and on pull requests. Use **Actions → Check and build → Run workflow** for a test APK. The workflow retains artifacts for seven days and does not publish a release.

Feedback on the quick-entry flow, speech recognition and translations is welcome. Use made-up names and examples. Keep family photos, medication histories, account details and private links out of issues, logs and screenshots.

## Source and privacy

This repository contains source code and synthetic test cases. It does not include a live family journal, credentials or signing keys. The hosted edition requires separate authentication. See [privacy notes](PRIVACY.md) before testing.

No open-source license has been selected for the project. Third-party dependencies retain their own licenses.

## Optional funding

The SUPPORT_URL setting in app/config.ts is empty. To enable a voluntary support link later, set it to a reviewed HTTPS URL and rebuild. No in-app payments, trackers or feature gates are included. Check the relevant store rules before enabling a link in a distributed app.

## Files

- [Storage, consent and planned sync](PRIVACY.md)
- [Verification checklist](TESTING.md)
- [Server adapter](server/README.md)
- [Dependency notices](THIRD_PARTY.md)

The release is a developer preview. It does not determine whether a dose is correct, safe or due.
