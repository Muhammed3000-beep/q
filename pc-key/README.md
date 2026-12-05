# PC KEY

Pardus XFCE / LightDM + iPhone 11 için kişisel telefonla oturum açma projesi.

> **Durum: geliştirme iskeleti. Henüz bilgisayar kilidini açmaz.**
> Kurulu LightDM/Pardus Greeter ayarları değiştirilmez. Ana parola girişi korunur.

> **Depo notu:** Bu proje şu anda kullanıcının mevcut `q` deposunda ayrı `pc-key-development` dalındadır. Depo herkese açık olduğundan buraya parola, token, özel anahtar, kişisel QR veya cihaz kimliği koymayın. Passkey kaydı GitHub Pages'in ortak `github.io` alan adında güvenlik nedeniyle kapatılmıştır.

## Bu dalda bulunanlar

- `web/`: iPhone Safari'de Ana Ekran'a eklenebilen PWA arayüzü.
- WebAuthn/Passkey API'siyle iPhone platform doğrulayıcısını denemek için istemci tarafı test akışı.
- `greeter/pc_key.py`: Pardus Greeter modül yükleme modeline göre hazırlanmış, QR servisi bağlanmadığı sürece yalnızca bilgilendirme penceresi açan arayüz modülü.
- `docs/SECURITY.md`: hedef mimari ve güvenlik sınırları.

## Önemli gerçekler

1. iPhone'un USB üzerinden Linux'a tanıtılması, bir iOS uygulamasının özel dosyalarına otomatik erişim sağlamaz. `ifuse` yalnızca iPhone'un sunduğu dosya alanlarını bağlayabilir. PWA'nın kendine ait bir USB ile erişilebilir uygulama belge alanı yoktur.
2. PWA içindeki Passkey denemesi, iPhone'un Face ID / platform doğrulayıcı akışını test eder. Bu dalda sunucu taraflı kayıt, imza doğrulama, bulut eşleştirmesi veya LightDM'e yetki verme yoktur.
3. iCloud Anahtar Zinciri'ne kaydedilen passkey başka Apple cihazlarıyla eşitlenebilir. Tek fiziksel iPhone şartı için yalnızca PWA kullanmak yeterli güvence değildir.
4. QR kodu, sunucu tarafı tek kullanımlık meydan okuma ve doğrulanmış imza olmadan bilgisayarı açmamalıdır.
5. Mevcut Pardus parolası hiçbir zaman PC KEY web uygulamasına gönderilmemeli veya burada saklanmamalıdır.

## PWA'yı yerelde görüntüleme

WebAuthn güvenli bağlam gerektirir. Bilgisayarda şu komutla statik önizleme açılabilir:

```bash
cd pc-key/web
python3 -m http.server 8000
```

Ardından aynı bilgisayarda `http://localhost:8000` açılabilir. Bu yalnızca arayüz ve tarayıcı API kontrolü içindir. iPhone'da Face ID testi için uygulamanın HTTPS üzerinden yayınlanması gerekir.

## Sonraki gerçek kilometre taşları

- Kalıcı HTTPS alan adı ve doğrulama sunucusu.
- Telefon kaydı için tek kullanımlık, fiziksel olarak güvenilen ilk eşleştirme.
- Sunucuda WebAuthn kayıt/assertion doğrulaması ve tekrar saldırısı koruması.
- LightDM başlamadan çalışan yerel doğrulama aracısı.
- PAM entegrasyonu ve parola ile güvenli geri dönüş.
- Kurulum öncesi sanal makinede ve kurtarma konsoluyla test.

**Bu iskeleti gerçek bilgisayar girişi olarak kullanma.**
