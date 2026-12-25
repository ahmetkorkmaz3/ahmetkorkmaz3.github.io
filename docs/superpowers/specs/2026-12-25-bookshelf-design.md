# Kitaplık sayfası: 3D ENHET rafı

Tarih: 2026-12-25
Durum: Onaylandı (2026-12-25)

## Amaç

`/bookshelf/` sayfası, sahibin evindeki gerçek kitaplığı 3D olarak gösterir. Ziyaretçi raftaki adları okur, bir kitap seçer ve kitabı eline almış gibi inceler. Sayfa ana siteden bağımsız bir tasarım kullanır.

### Sahibin kararları

- Kitaplık gerçektir: aynı raf (IKEA ENHET, beyaz, 60 x 30 x 180 cm), aynı kitaplar.
- Sayfa tam 3D sahnedir (Three.js).
- Hareketler ve görünüm, onaylanan deneme sahnesi ile aynıdır.
- Kitap listesi sahibin raf raf hazırladığı Excel dosyasından gelir.
- Sahibin o an okuduğu kitap rafta farklı görünür. Sahip bunu bir commit ile değiştirir.

### Başarı ölçütleri

- Ziyaretçi raf görünümünde sırtlardaki adları okur. Sırt düzleminde 1 cm, 1280 px ve daha geniş ekranda en az 20 CSS pikseldir. Dik tutulan telefonda bu değer en az 24 pikseldir. Yüksekliği 620 pikselden az olan pencerede ve yan tutulan telefonda bu kural geçmez.
- 1,2 cm'den ince kitaplarda yazı boyu sırt genişliğinin %70'i kadardır. Böylece telefonda 0,7 cm'lik bir sırtın yazısı yaklaşık 12 piksel olur.
- Raflardaki kitapların sayısı ve sırası gerçek rafla aynıdır.
- Yeni kitap eklemek için `_data/books.yml` dosyasına bir öğe eklemek yeterlidir.
- Site GitHub Pages üzerinde ek bir build adımı olmadan çalışır.
- Okunan kitabı değiştirmek için `books.yml` içinde bir satırı taşımak yeterlidir.
- 3D açılmayan bir cihaz tüm kitapları liste olarak gösterir.

### Kapsam dışı

- Kitapların içini açma, sayfa çevirme.
- Arama, filtre, puan ve okuma istatistiği.
- Serbest kamera. Ziyaretçi sahnede kaybolur.
- Gerçek kapak ve sırt fotoğrafları. Tüm sırtlar ve kapaklar çizimdir.
- Yayınevi logoları. Logo yerine deneme sahnesindeki nokta kalır.

## Yaklaşımlar

| Yol | Artısı | Eksisi |
|---|---|---|
| CSS 3D raf, fotoğraftan sırtlar | Hafif | Işık ve kamera sınırlı |
| **Three.js sahnesi (seçilen)** | Gerçek ışık, gölge ve kamera hareketi | Daha ağır, liste ve klavye desteği ayrıca gerekir |
| Raf fotoğrafı, tıklanabilir alanlar | En hızlı | Raf değişince yeni fotoğraf gerekir, kitap raftan çıkmaz |

Sahip Three.js yolunu seçti ve deneme sahnesini onayladı.

## Deneme sahnesi

Dosya: `.superpowers/spikes/bookshelf/index.html` (git dışında). Hareket, ışık, renk ve yerleşim için referans bu dosyadır. Kaynak fotoğraflar (1-5.jpg) ve Excel dosyası aynı klasörün `input/` alt klasöründedir. Fotoğraf 1, 2, 5, 3 ve 4 sırasıyla raf 1, 2, 3, 4 ve 5'i gösterir. Bu klasör git dışında olduğu için yeni bir worktree onu içermez, önce kopyalanır. Kod oradan alınabilir, ama veri, doku ve test yapısı bu belgeye göre yeniden kurulur.

## Sayfanın davranışı

Üç görünüm vardır.

1. **Oda**: Rafın tamamı görünür. Fare hareketi bakış açısını hafifçe değiştirir. Fare bir rafın üzerine gelince o rafın ışığı yanar ve kitap sayısı görünür.
2. **Raf**: Seçilen raf ekranı doldurur. Fare bir kitabın üzerine gelince kitap öne çıkar, ad ve yazar etiketi görünür. Dar ekranda ziyaretçi raf boyunca yana kaydırır. Tekerlek, dikey kaydırma, ok tuşları ve düğmeler rafı değiştirir.
3. **Kitap**: Kitap raftan çıkar, kameranın önüne gelir ve ön kapağını döner. Arka plan koyulaşır. Ziyaretçi sürükleyerek kitabı çevirir. Kart kitabın adını, yazarını ve varsa notunu gösterir. Not yoksa o satır görünmez.

Esc ve boş alana tıklama bir önceki görünüme döner. Deneme sahnesinde raf görünümünde boş alana tıklama bir şey yapmaz, asıl sayfada oda görünümüne döner. Önceki ve Sonraki düğmeleri komşu kitabı açar.

### Okunan kitap

`reading: true` alanı olan kitap şöyle görünür:

- Kitap rafın üstünde, sarı bir standda, kapağı öne dönük durur.
- Yanında "Şu an okuyorum" etiketi ve kitabın adı vardır. Etiket veya kitap tıklanınca kitap açılır.
- Raftaki yerinde aynı kalınlıkta sarı bir "ŞU AN OKUYORUM" kartı durur.
- Kartta ve listede "Şu an okuyorum" etiketi görünür.

**Adres:** Açık kitap adrese `#<slug>` olarak yazılır. Tarayıcının geri tuşu kitabı yerine koyar. Bu adres paylaşılınca sayfa o kitapla açılır. Slug, ad ve yazardan üretilir. Aynı slug iki kez çıkarsa ikincisi `-2` alır.

**Liste:** "Liste" düğmesi, kitapları raf raf gösteren bir panel açar. Listeden seçilen kitap sahnede açılır. Liste Jekyll ile HTML olarak üretilir. JavaScript veya WebGL yoksa sahne yerine liste görünür.

**Hareket azaltma:** `prefers-reduced-motion` açıksa kamera ve kitap geçişleri anında olur, bakış açısı fareyi izlemez.

**Dil:** Bu sayfanın arayüzü Türkçedir. Sitenin geri kalanı İngilizcedir. Sayfada açıklama metni yoktur.

**Kapaklar:** Kapaklar gerçek kapakların sade çizimleridir: benzer renk, benzer yerleşim ve ana figürün basit hali. Resim dosyası kullanılmaz. Gerçek kişilerin yüzü çizilmez. Tanımlar `covers.js`, çizimler `art.js` dosyasındadır.

## Raf ölçüleri

Dış ölçüler IKEA sayfasından gelir. Kalan değerler fotoğraflardan tahmindir ve deneme sahnesinde onaylandı.

| Parça | Değer |
|---|---|
| Dış ölçü | 60 x 30 x 180 cm (IKEA) |
| Dikme | 2 x 2 cm (tahmin) |
| Tabla kalınlığı | 3 cm (tahmin) |
| Raf aralığı | 35 cm (tahmin) |
| Kitap için iç genişlik | 55,2 cm (tahmin) |
| Bölme sayısı | 5 bölme, 1 üst kapak |

Yukarıdan aşağıya raflar: (1) Türkiye İş Bankası dizileri, (2) dünya edebiyatı karışık, (3) Zülfü Livaneli, Yaşar Kemal ve Sabahattin Ali, (4) dikey kitaplar, yatık yığın ve iki atlas, (5) karışık, sağ uçta Nutuk.

Fotoğraflardaki şeffaf ayraçlar, arka kablo ve 5. raftaki akrilik parça çizilmez.

## Kitap verisi

`_data/books.yml` tek kaynaktır. Excel dosyası bir kez aktarılır, sonra kullanılmaz.

```yaml
styles:                      # tekrar eden dizi tasarımları
  hasan-ali-yucel: { style: series, bg: "#e4dfd2", fg: "#1d1d1b", accent: "#a49a3f", font: Alegreya, height: 20.5 }
shelves:                     # yukarıdan aşağıya
  - items:                   # soldan sağa
      - title: Oblomov
        author: Gonçarov
        use: hasan-ali-yucel # isteğe bağlı, styles içinden
        thickness: 4.3       # cm
      - pile:                # yatık yığın, yukarıdan aşağıya
          - title: Leylâ ile Mecnun
            author: İskender Pala
            thickness: 1.2
            bg: "#1c1c1c"
            fg: "#d8c98a"
```

| Alan | Zorunlu | Anlamı |
|---|---|---|
| `title`, `author` | Evet | Sırtta, kartta ve listede görünür. Yazarsız kitapta `author` boş kalır. |
| `thickness` | Evet | Sırt kalınlığı, cm |
| `height`, `depth` | Hayır | Varsayılan 20 ve 13 cm |
| `bg`, `fg`, `accent` | Hayır | Zemin, yazı ve vurgu rengi |
| `style` | Hayır | `plain`, `band`, `foot`, `series` veya `panel` (deneme sahnesindeki beş sırt düzeni) |
| `text_up` | Hayır | `true` ise sırt yazısı aşağıdan yukarıya okunur (örnek: *Tatar Çölü*) |
| `font` | Hayır | Alegreya, Oswald, Josefin Sans veya Archivo Narrow |
| `use` | Hayır | `styles` içindeki bir dizi. Kitabın kendi alanları diziyi ezer. |
| `label` | Hayır | `series` sırtındaki siyah banda yazılan dizi adı |
| `note` | Hayır | Sahibin kısa notu |
| `reading` | Hayır | `true` ise kitap şu an okunuyor |

**Verinin kaynağı:** Ad, yazar, raf ve sıra Excel'den gelir. Renk, kalınlık ve boy fotoğraflardan gelir. Kalınlık, 60 cm raf genişliğine oranla tahmin edilir. Notları sahip yazar. Uygulayıcı not uydurmaz.

**Excel'in yapısı:** "Raf 1" ile "Raf 5" arasındaki sekmeler kullanılır. 1 yukarıdaki raftır. Sütunlar: No, Kitap, Yazar, iki okuma sütunu, Not. "No" soldan sağa sıradır. Raf 4'te 1-21 dikey, 22-47 yatık yığın (yukarıdan aşağıya), 48-49 atlaslardır.

| Raf | Excel'deki kitap |
|---|---|
| 1 | 39 |
| 2 | 33 |
| 3 | 31 |
| 4 | 49 |
| 5 | 36 |
| Toplam | 188 |

**Excel ve fotoğraf arasındaki farklar:**

| Fark | Bu belgedeki karar | Sahip onayı |
|---|---|---|
| Raf 4'te Can Yücel, *Sevgi Duvarı* iki kez var: yığının en üstünde ve *Benden Sonra Mutluluk* altında. Excel'de biri var. Excel'deki "bir kitap eksik görünüyor" notunun cevabı büyük olasılıkla budur. | İkinci kopya eklenir. Raf 4 50, toplam 189 kitap olur. | Onaylandı |
| Raf 2, 20. kitap: Excel *Çıplak Sabah*, sırt *Çıplak Sokak* yazıyor. | Sırttaki ad kullanılır. | Onaylandı |
| Raf 2, 33. kitap: *Morgue Sokağı Cinayetleri* listenin sonunda. Fotoğrafta sağ uçta yok. *Frida Kahlo* ile *Tatar Çölü* arasında adı okunmayan ince bir kitap var. | Kitap o araya konur. | Onaylandı |
| Raf 5, 36. kitap: *Kıraat* listenin sonunda. Fotoğrafta sağ uçta yok. *İnsan Geleceğini Nasıl Kurar?* ile *Atomik Alışkanlıklar* arasında turuncu, zımbalı ince bir dergi var. | Kitap o araya konur. | Onaylandı |

**Yayınlanmayan veri:** Okuma sütunları, "2027 Hedefi" sekmesi ve okundu, okunmadı, yarım kaldı bilgisi sayfaya ve repoya girmez.

**Taşma:** Bir raftaki toplam genişlik 55,2 cm'yi geçerse sahne o raftaki kalınlıkları aynı oranda küçültür. Yatık yığının genişliği, içindeki en uzun kitabın boyudur.

**Gizlilik:** Repo herkese açıktır. Excel dosyası ve ham fotoğraflar repoya girmez.

## Teknik yapı

- `bookshelf/index.html`: `layout: null` kullanan bağımsız sayfa. `recap/2026/index.html` ile aynı yöntem: kendi `<head>`, OG etiketleri ve `analytics.html`.
- `assets/css/bookshelf.css` ve `assets/js/bookshelf/`: stil ve ES modülleri. Bundler yoktur.
- Three.js 0.170.0 jsDelivr üzerinden import map ile gelir. `<model-viewer>` zaten aynı CDN'i kullanır.
- Kitap verisi sayfaya `jsonify` ile gömülür.
- Yazı tipleri Google Fonts üzerinden gelir. Sırtlar, yazı tipleri yüklenince çizilir.

**Performans:**
- Sahne yalnızca bir şey hareket edince çizim yapar.
- Oda görünümünde en fazla 450 çizim çağrısı vardır (gölge hesabı dahil). Deneme sahnesinde bu sayı 805. Bir kitabın sırtı, kapağı ve sayfaları tek malzemede birleşir.
- Büyük kapak dokusu yalnızca kitap açılınca üretilir.

## Siteye bağlantı

- `/uses/` sayfasına "IKEA ENHET" kartı eklenir ve `/bookshelf/` adresine gider.
- Ana sayfanın About bölümüne kısa bir link eklenir.
- `llms.txt` dosyasına bir satır eklenir.
- Ana menüye öğe eklenmez. Telefonda menü tek satıra ancak sığıyor.
- README'ye "Kitaplığa kitap ekle" bölümü eklenir.
- OG görseli (1200 x 630) sahnenin ekran görüntüsüdür.

## Yayın

Sayfa ve ona giden linkler, gerçek kitap verisi tamamlanınca birlikte yayınlanır. Uydurma kitaplarla yayın yapılmaz. Adı veya rengi fotoğrafta okunmayan bir kitap için uygulayıcı tahmini bir değer yazar ve bu kitapları sahibe liste olarak bildirir.

## Doğrulama

- Veri kontrolü: zorunlu alanlar dolu, `use` değerleri tanımlı, sluglar tekil, raf genişlikleri sınırda.
- Raf sayıları 39, 33, 31, 50 ve 36, toplam 189.
- 1280 x 760 ve 375 x 812 boyutunda üç görünüm, liste, geri tuşu ve doğrudan `#slug` adresi çalışır.
- Yalnızca klavye ile bir kitap açılır, çevrilmeden kapatılır ve liste kullanılır.
- WebGL kapalıyken ve JavaScript kapalıyken liste görünür.
- Sahip sayfayı kendi telefonunda dener.

## Uygulayıcıya kalan

Modüllerin bölünmesi, doku atlasının yapısı, veri kontrolünün aracı, List panelinin görünümü ve küçük ışık ayarları.

## Sahibin son girdileri

- Şu an okunan kitap: Orhan Pamuk, *Kafamda Bir Tuhaflık* (raf 3, 21. kitap).
- Fark tablosundaki dört düzeltme onaylandı.
