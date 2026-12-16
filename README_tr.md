# RPG Maker MV/MZ Cheat UI + Çeviri

<p align="left">
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases">
    <img src="https://img.shields.io/github/v/release/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Release" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/blob/main/LICENSE">
    <img src="https://img.shields.io/github/license/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="License" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/stargazers">
    <img src="https://img.shields.io/github/stars/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin?style=social" alt="GitHub Stars" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/network/members">
    <img src="https://img.shields.io/github/forks/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Forks" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues">
    <img src="https://img.shields.io/github/issues/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Issues" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/commits/main">
    <img src="https://img.shields.io/github/last-commit/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin" alt="GitHub Last Commit" />
  </a>
  <a href="https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/pulls">
    <img src="https://img.shields.io/badge/PRs-welcome-brightgreen.svg" alt="PRs Welcome" />
  </a>
  <br/>
  <a href="https://deepwiki.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin">
    <img src="https://deepwiki.com/badge.svg" alt="Ask DeepWiki" />
  </a>
</p>

[English](README.md) · [Português (Brasil)](README_pt-br.md) · [Español](README_es.md) · [Français](README_fr.md) · [Deutsch](README_de.md) · [Русский](README_ru.md) · [Polski](README_pl.md) · **Türkçe** · [简体中文](README_zh-cn.md) · [日本語](README_ja.md) · [한국어](README_ko-kr.md)

RPG Maker MV ve MZ için canlı veritabanı düzenleyicileri, etkileşimli harita,
aranabilir diyalog günlüğü ve isteğe bağlı gerçek zamanlı çeviri içeren kompakt,
yerel öncelikli bir Cheat katmanı.

Standart MV/MZ oyunlarıyla ve [FOSSIL](https://github.com/FossilMZ/fossil-MV-MZ)
üzerinden açılan MZ oyunlarıyla çalışır. Katman, oyunun kendi NW.js sürecinde
çalışır — harici hile aracı, bellek tarayıcısı veya hesap gerekmez.

**[Belgeler](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/)** ·
**[Kurulum](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)** ·
**[Özellikler](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)** ·
**[Uyumluluk](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)** ·
**[Sürüm notları](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)**

## Yerel öncelikli ve güvenli

- **Bilgisayarınızda çalışır.** Arayüz oyun sürecinin parçasıdır. Proje sunucusuna
  hiçbir şey gönderilmez ve telemetri yoktur.
- **İnternet olmadan çalışır.** **Offline** sürümü eksiksiz, paketlenmemiş
  eklentiyi — kaynak modülleri, temaları, simgeleri ve yazı tiplerini — içerir;
  yalnızca yerel dosyalardan çalışır. Ağı kapatın, Cheat yine açılır.
- **Daha küçük çevrimiçi paket.** **Online (önbellekte)** kompakt bir paket
  içerir. Sabitlenmiş bağımlılıkları bir kez indirir, SHA-256 ile doğrular, sonra
  çevrimdışı çalışır.
- **Çeviri isteğe bağlıdır.** Metin yalnızca seçtiğiniz uç noktaya gider. Yerel
  LibreTranslate, Ollama ve ezTrans metni makinenizde tutar; genel veya bulut
  motorları yalnızca çevrilen metni alır.
- **Geri alınabilir kurulum.** Yükleyici orijinal oyun dosyalarını yedekler; geri
  yükleme ve kaldırmayı destekler. Veritabanı düzenlemeleri `data/*.json`
  dosyalarını asla yeniden yazmaz.
- **Tek otomatik istek.** Eklenti başlangıçta GitHub'da daha yeni bir sürüm olup
  olmadığını kontrol eder. Çevrimdışıyken sessizce başarısız olur.

[Yerel, çevrimdışı ve gizlilik kılavuzunu okuyun →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)

![Cheat UI Genel paneli](docs/public/images/overlay-general.png)

## Hızlı başlangıç

1. [Sürümler sayfasından](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/releases)
   `RPGMakerCheatInstaller-v*-windows.zip` dosyasını indirin.
2. Yükleyiciyi çalıştırın, oyun klasörünüzü seçin, **Offline** (önerilir) veya
   **Online (önbellekte)** seçeneğini belirleyin ve **Kur**'a tıklayın.
3. Oyunu başlatın ve **`Ctrl + C`** tuşlarına basın.

Yükleyici MV veya MZ'yi algılar, orijinal dosyaları yedekler ve FOSSIL
oyunlarını destekler. Elle kurulum adımları
[kurulum kılavuzlarında](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started).

[Yükleyici kılavuzu](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/installer) ·
[Elle MV kurulumu](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mv) ·
[Elle MZ kurulumu](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/installation/install-mz) ·
[Sorun giderme](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)

## Bir bakışta

- Altın, istatistikler, eşyalar, karakterler, düşmanlar, düşman grupları,
  yetenekler, sınıflar, anahtarlar ve değişkenler için canlı düzenleyiciler.
- Çevrilebilir ön yüzleri ve ayrıntılı arka yüzleri olan koleksiyon kartı tarzı
  ipuçları; eşya, silah ve zırhlar için yerel tür filtreleri.
- Görsel, simgeler, istatistikler, özellikler ve durumlar içeren karakter ve
  düşman profil sayfaları.
- Etkileşimli harita, mini harita, ışınlanma ve kayıtlı konumlar.
- Konuşmacı portreleri, arama ve dışa aktarma içeren Mesaj Günlüğü.
- Resimler, ekran efektleri, ses kanalları ve oyun zamanlayıcısı için yardımcılar.
- İngilizce, Brezilya Portekizcesi, İspanyolca, Fransızca, Almanca, Rusça, Lehçe,
  Türkçe, Basitleştirilmiş Çince, Japonca ve Korece arayüz; Görünüm
  bölümünden değiştirilebilir.
- Yerel banka ile isteğe bağlı LibreTranslate, Ollama veya ezTrans çevirisi.

[Tam özellik başvurusu →](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)

## Arayüz örnekleri

<table>
  <tr>
    <td width="50%">
      <img src="docs/public/images/enemies-panel.png" alt="Düşman grubu görseli ve savaş eylemleri">
      <br><sub>Düşman grubu görseli ve savaş eylemleri</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/map-minimap-panel.png" alt="Canlı kafeslerle etkileşimli harita">
      <br><sub>Canlı kafeslerle etkileşimli harita</sub>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/public/images/message-log-panel.png" alt="Aranabilir diyalog geçmişi">
      <br><sub>Aranabilir diyalog geçmişi</sub>
    </td>
    <td width="50%">
      <img src="docs/public/images/actors-panel.png" alt="Karakter ve grup düzenleme">
      <br><sub>Karakter ve grup düzenleme</sub>
    </td>
  </tr>
</table>

## Belgeler

- [Başlarken](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/getting-started)
- [Yerel, çevrimdışı ve gizlilik](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/local-and-offline)
- [Özellik başvurusu](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/features)
- [Kısayollar](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/features/shortcuts)
- [Çeviri](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/translation/translation-usage)
- [Eklenti uyumluluğu](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/plugins/compatibility)
- [Sorun giderme](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/troubleshooting/troubleshooting)
- [Sürüm notları](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/meta/changelog)
- [Geliştirme ve test](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)

## Geliştirme

Yerel olarak paketlenmiş varlıklarla Vue 2 + Vuetify. Node 22+, pnpm ve Python 3
gerekir.

```sh
pnpm install                 # bağımlılıkları kur
py -3 start-preview.py      # http://localhost:8080/preview/index.html adresinde UI önizlemesi
pnpm run test:unit           # çalışma zamanı birim testleri
pnpm run test:browser        # işlenen arayüz kontrolleri
pnpm run check:repo          # birim, türler, MV uyumluluğu ve belgeler
pnpm run build:cheat         # gönderilen paketleri yeniden oluştur
```

Tarayıcı kontrollerinden önce bir kez `pnpm run test:browser:install` çalıştırın.

Kurulu bir sürüm yerine mevcut kaynakları doğrudan bir oyuna bağlamak için:

```sh
py -3 deploy\dev.py --game-path "C:/Games/MyTestGame"
py -3 deploy\dev.py --mv     # tests/MV klasöründeki paketlenmiş MV test oyunu
py -3 deploy\dev.py --mz     # tests/MZ klasöründeki paketlenmiş MZ test oyunu
```

Gerçek bir MV/MZ oyununa dev-sync ve sürüm iş akışı
[Geliştirme ve test kılavuzunda](https://eduwilll.github.io/RPG-Maker-MV-MZ-Cheat-UI-Plugin/guide/introduction/development)
açıklanmıştır.

## Katkıda bulunanlar

- **Orijinal eklenti**: [paramonos](https://github.com/paramonos/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Çeviri fikri**: [sieucapoccho3717](https://github.com/sieucapoccho3717/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Harita Olayı Paneli**: [Justype](https://github.com/Justype/RPG-Maker-MV-MZ-Cheat-UI-Plugin)
- **Geliştiren ve genişleten**: [Eduwilll](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin)

[MIT Lisansı](LICENSE) altında yayımlanmıştır.

## Sorunlar ve özellik istekleri

- **Hata mı?** Oyun, motor, eklenti listesi ve günlüklerle bir [hata raporu](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=bug_report.yml) açın.
- **Fikir mi?** Sorunu ve ne yapması gerektiğini açıklayan bir [özellik isteği](https://github.com/Eduwilll/RPG-Maker-MV-MZ-Cheat-UI-Plugin/issues/new?template=feature_request.yml) açın.
