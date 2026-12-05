# PC KEY güvenlik modeli

## Amaç

Pardus XFCE / LightDM oturum açma ekranında iki yöntem sunmak:

- **ŞİFRE:** Mevcut LightDM/PAM parola doğrulaması.
- **QR KOD:** Bilgisayarda üretilen kısa ömürlü isteğin yalnızca önceden eşleştirilmiş telefondan onaylanması.

## Tehdit modeli

Korunması gereken senaryo, aynı evde bulunan başka birinin kendi telefonuyla QR kodu tarayarak oturum açamamasıdır. Bu nedenle QR kodun içeriği bir parola veya kalıcı cihaz anahtarı olamaz.

## Gerekli akış

1. İlk cihaz eşleştirmesi fiziksel olarak güvenilen bir işlemle yapılır.
2. Telefonda özel anahtar oluşturulur; özel anahtar dışarı aktarılmaz.
3. Bilgisayardaki aracı, rastgele ve tek kullanımlık bir nonce üretir.
4. QR yalnızca HTTPS doğrulama adresini ve kısa ömürlü rastgele işlem kimliğini taşır.
5. Telefon, sunucudan gelen meydan okumayı kendi özel anahtarıyla imzalar. Yüz tanıma/Face ID cihazda kullanıcı doğrulaması istemelidir.
6. Sunucu imzayı kayıtlı açık anahtarla doğrular; nonce'un süresi dolmamış ve daha önce kullanılmamış olduğunu kontrol eder.
7. Bilgisayardaki yerel aracı sonucu doğrular. PAM, yalnızca bu doğrulanmış işlem için bir kerelik onay alır.
8. Süre aşımı, ağ hatası veya hatalı imzada giriş reddedilir; normal parola seçeneği kullanılabilir.

## iPhone ve USB sınırı

- `idevice_id` ve `idevicepair validate` iPhone'un USB üzerinden tanındığını ve eşleştirildiğini gösterir.
- Bu, PWA'nın özel uygulama dosyalarına USB erişimi olduğu anlamına gelmez.
- iOS PWA, iPhone'a yerel uygulama gibi özel bir USB dosya paylaşım alanı sağlayamaz.
- USB üzerinden uygulama belge aktarımı için iPhone'a yüklenmiş, dosya paylaşımını açan yerel bir uygulama gerekir.
- Mac/Xcode olmadan geliştirici derlemesi ve imzalı iPhone yüklemesi için ayrıca Apple imzalama/dağıtım düzeni gerekir.

## Passkey sınırı

WebAuthn/Passkey, iPhone Safari'de Face ID ile platform doğrulaması sağlayabilir. Ancak iCloud Anahtar Zinciri passkey'leri eşitlenebilir. Bu nedenle "yalnızca bu fiziksel iPhone" garantisi, PWA arayüzüyle tek başına verilemez. Bu prototip passkey oluşturma ve assertion alma akışını test eder; sunucu imza doğrulaması yapmadığı için bilgisayar girişinde kullanılamaz.

## Şu an uygulanmamış parçalar

- HTTPS doğrulama API'si ve kalıcı kayıt deposu.
- Sunucu tarafında WebAuthn challenge, origin, RP ID, imza, counter ve tekrar kullanım kontrolleri.
- Telefon için güvenilir ilk eşleştirme protokolü.
- Bilgisayarda LightDM öncesi çalışan systemd aracı.
- PAM modülü ve güvenli yerel IPC.
- Gerçek QR üretimi ve uzaktaki telefon onayı.

**Kritik:** Hiçbir aşamada Linux kullanıcı parolası buluta gönderilmemeli, QR içine yazılmamalı veya tarayıcı depolamasında tutulmamalıdır.
