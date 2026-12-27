# Avengers: Secret Wars — God Emperor Doom (v3)

**Yazar:** This wallpaper was designed and developed by [benjamin17](https://www.portfolio.warext.com/).

Avengers Secret Wars Geri Sayım Sayacı — **Sucrose Wallpaper Engine** için hazırlanmış, **2560×1600** çözünürlüklü etkileşimli canlı masaüstü duvar kâğıdı.

![Önizleme](preview.gif)

---

## Öne Çıkan Özellikler

- **Bağımsız 2.5D El ve Pelerin Animasyonları (`v1.8`):**
  - Taht kolçağındaki elin parmakları ayrı eklemlerden bükülür ve başparmak kavrama hareketine katılır (*yumruk sıkma/gevşetme* ve *sırayla parmak hareketi*, 30 FPS / 7 sn).
  - Pelerin animasyonu (`assets/cloth/cape-25/50/75/100.mp4`, 30 FPS / 8 sn) el katmanından tamamen bağımsızdır; el hareketi başladığında pelerin durmaz veya başa sarmaz.
  - 5 ayrı pelerin dalgalanma gücü seviyesi: `0%` (kapalı), `25%`, `50%`, `75%`, `100%`.
- **Yüksek Performanslı Saf Compositor Mimarisi (`v1.4`+):**
  - Canvas, WebGL veya sürekli çalışan JavaScript `requestAnimationFrame` döngüsü kullanmaz.
  - Atmosfer parçacıkları (kıvılcım, kül, altın toz — ayarlanabilir `0`–`24` adet) ve göz parlaması yalnızca donanım destekli `transform` ve `opacity` bileşenleme animasyonlarıyla çalışır.
  - `30`–`600 FPS` hazır profiller, `Otomatik` mod ve `15`–`1000` arası özel FPS sınırı; `%25`–`%250` arası efekt hızı ayarı.
- **Gerçek Zamanlı Geri Sayım ve Sayaç Sesi:**
  - **17 Aralık 2027** (`08:00` veya `20:00` UTC+03:00) hedefine göre yukarıdan aşağı kayan rakam animasyonlu geri sayım.
  - Bilgisayar kapalıyken geçen süreyi sistem saatinden otomatik hesaplar.
  - Saniye sınırlarında çalan, kullanıcı tarafından sağlanan `iron-man-hammer-hit-sound.mp3` varsayılan vuruşu; diğer sayaç sesleri Özelleştir menüsünden seçilebilir.
- **5 Parçalık Yerleşik Müzik Oynatıcı:**
  - `Tek şarkı (döngü)` veya `Sırayla çal (tüm şarkılar)` modu.
  - Varsayılan çalma listesi:
    1. `Back In Black.mp3`
    2. `The End Of The World - Avengers Doomsday.mp3`
    3. `All Caps.mp3`
    4. `Avengers Endgame - Final Battle.mp3`
    5. `The Avengers.mp3`
- **Tamamen Çevrimdışı:** İnternet bağlantısı gerektirmez; tüm görsel, video ve ses dosyaları yerel çalışır.

---

## Kurulum (Sucrose Wallpaper Engine)

1. [Releases](../../releases) sayfasından `.zip` paketini indirin *(veya repoyu ZIP olarak indirip içerisindeki dosyaları kullanın)*.
2. İndirdiğiniz **ZIP dosyasını çıkarmadan** doğrudan **Sucrose Wallpaper Engine** kütüphane (Library) ekranına sürükleyip bırakın.
3. Duvar kâğıdına sağ tıklayıp **Kullan (Use)** seçeneğini seçin *(eski sürümler kuruluysa devre dışı bırakın)*.
4. Sağ tıklayıp **Özelleştir (Customize)** menüsünden FPS, atmosfer, pelerin, göz parlaması, el hareketi, geri sayım ve ses ayarlarını dilediğiniz gibi düzenleyin.

> **Ses Notu:** Ses oynatımı WebView politikasına bağlı olarak ilk açılışta etkileşim gerektirebilir; ses gelmezse masaüstüne bir kez tıklamanız yeterlidir.

---

## Özelleştirme Seçenekleri (`SucroseProperties.json`)

| Ayar | Açıklama | Varsayılan |
| :--- | :--- | :--- |
| **FPS sınırı / Özel FPS** | `24`–`600` FPS, Otomatik veya `15`–`1000` özel sınır | `60 FPS` (`180` özel) |
| **Atmosfer efektleri** | Parçacık yoğunluğu (`0%`–`100%`, maks. 24 parçacık) | `50%` |
| **Efekt hızı** | Tüm efekt ve animasyonların oynatma hızı (`%25`–`%250`) | `115%` |
| **Pelerin hareketi & gücü** | Pelerin animasyonunu aç/kapat ve seviye seç (`0`–`100%`) | Açık / `100%` |
| **Göz parlaması & gücü** | Göz ışığı efektini aç/kapat ve parlaklığı ayarla | Açık / `100%` |
| **Parmak sıkma / yumruk** | El hareketlerini aç/kapat ve aralık belirle (`15`–`180 sn`) | Açık / `15 sn` |
| **Geri sayım & Hedef saat** | Sayacı aç/kapat, `08:00` veya `20:00` seç | Açık / `08:00` |
| **Sayaç sesi & düzeyi** | Sayaç tik sesini aç/kapat, ses seç ve düzey ayarla | Açık / `45%` |
| **Müzik, mod & düzey** | Tek şarkı / sıralı çalma, parça seçimi ve ses düzeyi | Açık / `5%` |

---

## Proje Dosya Yapısı

```text
├── index.html                # Ana WebView duvar kâğıdı yapısı
├── style.css                 # Tasarım, düzen ve geri sayım animasyonları
├── wallpaper.js              # Tercih yönetimi, Sucrose PropertyListener ve geri sayım motoru
├── atmosphere.js             # Parçacıklar, göz ışığı ve pelerin video senkronizasyonu
├── gestures.js               # Bağımsız 2.5D el/yumruk animasyon zamanlayıcısı
├── clock-audio.js            # WebView2 uyumlu gömülü saat tik sesi örnekleri
├── music-player.js           # Tekli ve sıralı çoklu parça oynatıcı
├── SucroseInfo.json          # Sucrose tema meta verileri (TR/EN yerelleştirme)
├── SucroseProperties.json    # Sucrose özelleştirme arayüzü tanımları
├── KURULUM.txt               # Detaylı Türkçe kurulum ve sürüm notları
├── CREDITS.txt               # Kaynaklar ve hak sahipleri bildirimi
├── preview.gif               # Tema önizleme GIF'i
├── thumbnail.jpg             # Küçük resim
└── assets/
    ├── throne.jpg            # Ana taht sahnesi arka planı
    ├── secret-wars-logo.*    # Avengers: Secret Wars logosu
    ├── clock-*.wav           # Varsayılan saat sesleri
    ├── cloth/                # Pelerin güç seviyeleri (cape-25/50/75/100.mp4)
    ├── gestures/             # El animasyon klipleri (fist.mp4, rest.mp4)
    ├── music/                # 5 parçalık arka plan müzik arşivi
    └── ticks/                # Seçilebilir kısa sayaç sesleri
```

---

## Sürüm Geçmişi

- **v3:** Kullanıcının sağladığı Iron Man çekiç vuruşu sayaç sesinin varsayılanı yapıldı.
- **v2:** Masaüstünde Ctrl+A ile WebView duvar kâğıdı içeriğinin seçilmesi engellendi.
- **v1.9:** Yazar (`Benjamin17`) ve portföy bağlantısı bilgileri eklendi; `SucroseInfo.json` iletişim ve meta verileri güncellendi.
- **v1.8:** Bağımsız el ve pelerin katmanları ayrıldı; 2.5D ayrı eklem parmak/yumruk animasyonları eklendi, durdur/devam et kare koruması sağlandı.
- **v1.4:** Canvas/WebGL ve sürekli JS döngüsü kaldırıldı; saf donanım destekli compositor parçacıkları ve 4 seviyeli kesintisiz tek kaynaklı pelerin videolarına geçildi.

---

## Yazar, Telif ve Kaynak Bildirimi (`CREDITS.txt`)

**Yazar:** Benjamin17  
This wallpaper was designed and developed by [benjamin17](https://www.portfolio.warext.com/).

Bu çalışma **kişisel kullanım için hazırlanmış bir hayran duvar kâğıdıdır**; Marvel veya Disney tarafından yayımlanmış resmî bir ürün değildir. Film, logo, karakter ve müzik hakları ilgili hak sahiplerine aittir. Ayrıntılı kaynak bilgileri için [CREDITS.txt](CREDITS.txt) dosyasına bakabilirsiniz.
