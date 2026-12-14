# Hanedan · Osmanlı Padişahları Müzesi

Gün batımında Fenerli Çarşı’dan müze meydanına yürü. Saltanat Kapısı açıldığında şadırvanlı ilk salona gir. Osman Gazi’den VI. Mehmed’e kadar 36 padişahın portrelerini incele ve altı salonun mühürlerini topla. Oyunu bitirdiğinde adını yazabileceğin bir hatıra belgesini PNG olarak kaydedebilirsin. Telefonda **Kaydet** paylaşım menüsünü açar. Oradan belgeyi fotoğraflarına ekleyebilirsin.

## iPhone ve bağlantı paylaşımı

[Hanedan’ı aç](https://mertkocyigit.github.io/hanedan-muzesi/). Ana menüde sağ üstteki paylaş simgesini kullan. Oyun sırasında **Menü** bölümünden **Oyunu paylaş** seçeneğine dokunabilirsin. Bir mesaj uygulamasını seçip bağlantıyı gönder. Alıcı hesabına giriş yapmadan oynayabilir. Her oyuncunun ilerlemesi kendi tarayıcısında saklanır.

Dikey veya yatay oynayabilirsin. Sol başparmağınla çubuğu hareket ettirirken sağ tarafta sürükleyerek bakabilirsin. İstersen Safari’de paylaşım menüsünden web uygulamasını ana ekrana ekle. Mesaj uygulaması içindeki tarayıcı 3B görünümü açmazsa bağlantıyı Safari’de aç. İnternet bağlantısı gerekir.

**Menü → Görüntü** altında Otomatik çözünürlüğü ayarlar. Akıcı düşük güç tüketimi için yansımaları kapatır. Yüksek canlı yansımaları etkinleştirir. Isınma veya yavaşlama yaşarsan Akıcı seçeneğini kullanabilirsin.

## Bilgisayarda yerel başlatma

Windows’ta Node.js 18 veya üzeri kuruluysa **Baslat.cmd** dosyasına çift tıkla. Tarayıcı açıldığında **Müzeye Gir** seçeneğini kullan. Oyun sırasında sunucu penceresini açık tut. Kapatmak için pencerede Ctrl+C kullan.

Diğer sistemlerde bu klasörde `npm start` veya `node server.js` çalıştır. Tarayıcıda terminalde görünen adresi aç. Normalde [127.0.0.1:3456](http://127.0.0.1:3456) kullanılır. Sunucu yalnızca aynı cihazdan erişilebilecek şekilde çalışır. Tüm oyun dosyaları pakettedir. Yerel sürüm için Node.js dışında kurulum veya internet bağlantısı gerekmez. Paylaş düğmesi her sürümde yayımlanan web adresini paylaşır.

Tek dosyalık **Hanedan-Oyna.html** sürümü [Sürümler sayfasında](https://github.com/MertKocyigit/hanedan-muzesi/releases/latest) bulunur ve modern bir tarayıcıda doğrudan açılabilir. 3B yürüyüş WebGL 2 kullanır. Donanım hızlandırması kapalıysa portreleri ve mühürleri Salonlar menüsünden de keşfedebilirsin.

## Chrome uzantısı

Oyunun Google Chrome uzantısı **Hanedan-Chrome.zip** adıyla [Sürümler sayfasında](https://github.com/MertKocyigit/hanedan-muzesi/releases/latest) bulunur. Bütün oyun dosyaları uzantının içindedir. Uzantı hiçbir izin istemez ve internet olmadan da çalışır. Kendi bilgisayarına kurmak için zip’i bir klasöre çıkar ve Chrome’da `chrome://extensions` sayfasını aç. Sağ üstten **Geliştirici modu**nu aç, ardından **Paketlenmemiş öğe yükle** ile bu klasörü seç. Araç çubuğundaki Hanedan simgesi müzeyi yeni bir sekmede açar.

Aynı zip Chrome Web Mağazası’na da yüklenebilir. Chrome uzantıları iPhone’da çalışmaz. Telefonda yukarıdaki web bağlantısını kullan.

## Çarşı ve salonlar

**Müzeye Gir** ile otomatik yürüyüş başlar. Dilersen **Serbest gez** düğmesi, yön tuşları ya da ekranı sürükleyerek kontrolü hemen al. **Müzeye yürü** ile yolculuğa devam edebilirsin. Meydandaki kapı iki taraftan da yaklaşınca açılır. Hareketi azaltma tercihi etkinse çarşıda kontrol doğrudan sana geçer ve rehberli geçişler anında tamamlanır.

İlk salonda şadırvanın sağındaki kemerden geç. Sonraki salonlarda gök küresini, sarkan kandilleri, çiçekli ağacı ve açık kitabı bulacaksın. Yürüyüş saatli son salonda biter. Altın oklar bir sonraki salona giden kemeri gösterir. Geniş ekranlarda küçük müze planı, baktığın yönü ve bulunduğun salonu gösterir. **Salona yürü** düğmesi sıradaki salona götürür. Yürürken tuşa basarak veya sürükleyerek rehberi istediğin anda durdurabilirsin.

## Kontroller

- **W A S D** veya yukarı ve aşağı oklarla yürü. **Shift** ile hızlan. Fareyi basılı tutup sürükleyerek bak, sağ ve sol oklarla dön.
- Mobilde sol çubukla yürü ve ekranda sürükleyerek bak. Dar ekranlarda telefonu yatay tutmak daha geniş bir görüş verir.
- Portreye tıkla veya ortadaki işareti portreye getirip **E** tuşunu kullan. Bir portreye bakmıyorsan altta yazan eser açılır. Ayrıntılarda resme tekrar tıklayarak büyütebilirsin.
- Kronolojik sırayı takip etmek için çerçeve numaralarına bak. Ekranın altındaki oklar veya açık portrede sağ ve sol yön tuşları da aynı sırayı izler.
- **M** ile salonları, **H** ile yardımı, **Esc** ile menüyü aç. Müze menüsünden **Çarşıya çık** seçeneğiyle dışarıya dönebilirsin.
- Her salonda altı farklı portre açınca iki soru hazır olur. Yanlış cevap verirsen tekrar dene. Mühürler sayfasından tamamlanmış sorulara da dönebilirsin.

## Kayıt ve kaynaklar

Görülen portreler, mühürler ve ses tercihi tarayıcıdaki yerel depoda tutulur. Gizli pencere veya kapalı depolama kalıcı kaydı engelleyebilir. HTML sürümü ve farklı sunucu adresleri ayrı kayıt alanları kullanır. Belgeye yazılan ad tarayıcıda kalıcı olarak saklanmaz. Oyun verileri dışarıya gönderilmez. Yalnızca kaynak bağlantılarına tıkladığında haricî sayfalar açılır.

[Koleksiyon kayıtları ve kaynaklar](KAYNAKLAR.md) her görselin Wikimedia Commons bağlantısını içerir. [Görsel notları](Gorsel-notlari.txt) hayalî mekân için kullanılan üretim komutlarını içerir.

## Proje

- `server.js` yerel Node.js sunucusudur. Sunucu testlerini ve içerik kontrollerini `npm test` çalıştırır.
- `.github/workflows/pages.yml` her gönderimde testleri çalıştırır ve `public` klasörünü GitHub Pages’te yayımlar. Bu yüzden web bağlantısı her zaman depodaki son sürümü açar.
- `public/museum.js` 3B sahneyi, yansımaları, kapıyı ve kamerayı yönetir. Yükleme ekranında bütün gölgelendiricileri derler ve dokuları ekran kartına gönderir. Bu sayede kapı açılırken ve yeni bir salona girerken görüntü takılmaz. Kalan salonların portreleri yürüyüş sırasında arka planda hazırlanır.
- `public/city.js`, `architecture.js` ve `exhibits.js` çarşıyı, salonları ve hareketli eserleri oluşturur.
- `public/plan.js` duvar ve kapı konumlarını, çarpışmaları ve rehberli yürüyüş rotasını tanımlar.
- `public/render.js` sabit nesneleri ve kandilleri gruplar, ekran çözünürlüğünü düzenler.
- `public/tarih.js` salonları, saltanatları, anlatıları ve soruları tanımlar.
- `public/app.js`, `ui.js` ve `hatira.js` arayüzü, sesleri, ilerlemeyi ve belgeyi yönetir.
- Three.js r180 MIT lisansı, Manrope ve Cormorant Garamond OFL lisanslarıyla dağıtılmıştır. Lisans dosyaları `public/vendor` ve `public/fonts` klasörlerindedir.

