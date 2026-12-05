const $ = (id) => document.getElementById(id);
const RECORD_KEY = "pc-key.webauthn.test.v1";

function showDialog(title, message) {
  $("dialog-title").textContent = title;
  $("dialog-message").textContent = message;
  $("info-dialog").showModal();
}

function setStatus(message) {
  $("passkey-status").textContent = message;
}

function randomBytes(length = 32) {
  const bytes = new Uint8Array(length);
  crypto.getRandomValues(bytes);
  return bytes;
}

function toBase64Url(buffer) {
  const bytes = new Uint8Array(buffer);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function fromBase64Url(value) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = base64 + "=".repeat((4 - base64.length % 4) % 4);
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function getSavedRecord() {
  try { return JSON.parse(localStorage.getItem(RECORD_KEY) || "null"); }
  catch { return null; }
}

function updateSavedState() {
  const record = getSavedRecord();
  $("test-passkey").disabled = !record;
  $("remove-local-record").hidden = !record;
  if (record) {
    $("passkey-status").textContent = "Bu tarayıcıda bir Passkey test kaydı var. Henüz sunucuya veya bilgisayara bağlanmadı.";
  }
}

function checkSupport() {
  const sharedGithubOrigin = location.hostname === "github.io" || location.hostname.endsWith(".github.io");
  const supported = window.isSecureContext && !!window.PublicKeyCredential && !!navigator.credentials && !sharedGithubOrigin;
  $("secure-dot").classList.toggle("ready", supported);
  $("support-status").textContent = sharedGithubOrigin
    ? "GitHub Pages ortak alan adında Passkey kaydı güvenlik için kapalı"
    : !window.isSecureContext
      ? "Güvenli HTTPS bağlantısı gerekli"
      : supported
        ? "WebAuthn kullanılabilir; iPhone'da Face ID ile test edilebilir"
        : "Bu tarayıcı WebAuthn desteklemiyor";
  $("register-passkey").disabled = !supported;
  $("device-name").textContent = /iPhone|iPad|iPod/i.test(navigator.userAgent)
    ? "Apple iPhone / iPad"
    : "Bu tarayıcıdaki cihaz";
  updateSavedState();
}

async function registerPasskey() {
  if (location.hostname === "github.io" || location.hostname.endsWith(".github.io")) {
    showDialog("Ayrılmış alan adı gerekli", "GitHub Pages projeleri aynı kullanıcı alan adını paylaşabilir. Passkey kaydı için yalnızca PC KEY'e ayrılmış özel bir HTTPS alt alan adı kullanacağız.");
    return;
  }
  if (!window.isSecureContext || !window.PublicKeyCredential) {
    showDialog("HTTPS gerekli", "Passkey oluşturmak için HTTPS veya localhost üzerinde açmalısın.");
    return;
  }

  $("register-passkey").disabled = true;
  setStatus("Cihaz doğrulayıcısı hazırlanıyor…");

  try {
    const userId = randomBytes(24);
    const credential = await navigator.credentials.create({
      publicKey: {
        challenge: randomBytes(32),
        rp: { name: "PC KEY", id: location.hostname },
        user: {
          id: userId,
          name: "pc-key-owner",
          displayName: "PC KEY sahibi"
        },
        pubKeyCredParams: [
          { type: "public-key", alg: -7 },
          { type: "public-key", alg: -257 }
        ],
        authenticatorSelection: {
          authenticatorAttachment: "platform",
          residentKey: "preferred",
          userVerification: "required"
        },
        timeout: 60000,
        attestation: "none"
      }
    });

    if (!credential) throw new Error("Cihaz doğrulaması tamamlanmadı.");

    const record = {
      id: toBase64Url(credential.rawId),
      userId: toBase64Url(userId),
      rpId: location.hostname,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem(RECORD_KEY, JSON.stringify(record));
    updateSavedState();
    setStatus("Passkey oluşturuldu. Bu yalnızca tarayıcıdaki yerel test kaydıdır; sunucuya kaydedilmedi.");
    showDialog(
      "Passkey oluşturuldu",
      "Tarayıcı bir platform doğrulayıcısı oluşturdu. iPhone'da Face ID istemi görmüş olabilirsin. Bu test anahtarı henüz bir sunucuya kaydedilmedi ve bilgisayarın kilidini açamaz. iCloud Anahtar Zinciri eşitlemesi nedeniyle başka Apple cihazlarına aktarılabilir."
    );
  } catch (error) {
    setStatus("Passkey oluşturulamadı: " + (error.message || "bilinmeyen hata"));
  } finally {
    $("register-passkey").disabled = false;
  }
}

async function testPasskey() {
  const record = getSavedRecord();
  if (!record) {
    setStatus("Önce Passkey kaydet.");
    return;
  }

  $("test-passkey").disabled = true;
  setStatus("Face ID / cihaz doğrulaması bekleniyor…");

  try {
    const assertion = await navigator.credentials.get({
      publicKey: {
        challenge: randomBytes(32),
        rpId: record.rpId,
        allowCredentials: [{
          type: "public-key",
          id: fromBase64Url(record.id)
        }],
        userVerification: "required",
        timeout: 60000
      }
    });

    if (!assertion) throw new Error("Doğrulayıcı yanıt vermedi.");

    const response = assertion.response;
    const signatureBytes = response.signature ? response.signature.byteLength : 0;
    setStatus("Cihaz doğrulayıcısından imzalı yanıt alındı. Sunucu tarafı doğrulama henüz uygulanmadı.");
    showDialog(
      "Cihaz yanıt verdi",
      "Tarayıcı kayıtlı Passkey için bir imza yanıtı aldı (" + signatureBytes + " bayt). Bu prototip imzayı sunucuda doğrulamıyor; bu nedenle bilgisayar girişi veya güvenli eşleştirme sayılmaz."
    );
  } catch (error) {
    setStatus("Passkey testi tamamlanmadı: " + (error.message || "işlem iptal edildi"));
  } finally {
    updateSavedState();
  }
}

$("register-passkey").addEventListener("click", registerPasskey);
$("test-passkey").addEventListener("click", testPasskey);
$("remove-local-record").addEventListener("click", () => {
  localStorage.removeItem(RECORD_KEY);
  updateSavedState();
  setStatus("Bu tarayıcıdaki test kaydı silindi. Apple Parolalar'daki passkey silinmedi.");
});
$("qr-choice").addEventListener("click", () => {
  showDialog("QR girişi henüz bağlı değil", "QR ile giriş için bilgisayar tarafında çalışan bir doğrulama aracısı ve internete açık HTTPS sunucusu gerekir. Bu prototip sahte QR üretmez ve bilgisayarı açtığını iddia etmez.");
});
$("password-choice").addEventListener("click", () => {
  showDialog("Normal parola korunuyor", "Gerçek Pardus parolan yalnızca LightDM giriş ekranında kullanılmalı. PC KEY web uygulaması parolanı istemez, görmez ve saklamaz.");
});
$("cloud-transfer").addEventListener("click", () => {
  showDialog("Bulut aktarımı hazır değil", "Henüz bulut sunucusu veya cihaz eşleştirme API'si yapılandırılmadı. Bu düğme veri göndermiyor.");
});
$("dialog-close").addEventListener("click", () => $("info-dialog").close());

if ("serviceWorker" in navigator && location.protocol.startsWith("http")) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("./sw.js").catch(() => {});
  });
}
checkSupport();