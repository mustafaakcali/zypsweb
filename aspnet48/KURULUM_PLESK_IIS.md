# Özel Ziyapaşa Ağız ve Diş Sağlığı Polikliniği — ASP.NET Framework 4.8 (IIS / Plesk) Kurulum Kılavuzu

Bu paket **SQL Server gerektirmeden** çalışacak şekilde hazırlanmıştır. Tüm klinik ayarları, hekimler, uygulamalar, randevular, mesajlar, kullanıcı hesapları ve yüklenen görseller **`data/` klasörü** içinde güvenle saklanır:

- `data/clinic-db.json` — Tüm site verileri
- `data/uploads/` — Yönetim panelinden yüklenen hekim ve slayt görselleri
- `data/web.config` — `data/` klasörüne dışarıdan doğrudan HTTP erişimini engeller

## 1. Plesk / IIS Yükleme Adımları

1. Bu ZIP içeriğinin tamamını Plesk Dosya Yöneticisi üzerinden alan adınızın **`httpdocs/`** klasörüne yükleyin ve açın.
2. **Plesk > Barındırma Ayarları** bölümünden:
   - **ASP.NET desteği** açık ve sürüm **4.8** (veya en güncel 4.x) seçili olsun.
   - **SSL/TLS (HTTPS)** sertifikasını (ör. Let's Encrypt) etkinleştirin ve **HTTP → HTTPS kalıcı yönlendirmesini** açın.
3. **`data/` klasörüne yazma izni verin** (çok önemli):
   - Plesk Dosya Yöneticisi'nde `data` klasörünün yanındaki menüden **İzinleri Değiştir** seçeneğini açın.
   - Uygulama havuzu kullanıcısına (`IWPD_...`, `IIS_IUSRS` veya `Plesk IIS User`) **Değiştir (Modify) / Yaz (Write)** izni verin.
   - Bu izin alt klasör olan `data/uploads/` için de geçerli olmalıdır.

## 2. İlk Yönetici Hesabını Oluşturma

1. Tarayıcıdan `https://alanadiniz.com/Admin/Login.aspx` adresine gidin.
2. Paket içinde **varsayılan şifre bulunmaz**. İlk açılışta **İlk Yönetici Hesabını Oluşturun** ekranı açılır.
3. E-posta adresinizi ve en az 10 karakterli (büyük harf, küçük harf, rakam içeren) güçlü bir şifre belirleyerek ilk ana yönetici hesabını oluşturun.
4. Bu işlem tamamlandıktan sonra ilk kurulum ekranı kalıcı olarak kilitlenir ve normal giriş ekranına döner.

## 3. Çoklu Kullanıcı Yetkilendirme

Yönetim panelindeki **Kullanıcılar** sekmesinden yeni kullanıcılar açabilirsiniz:
- **Kullanıcı:** Yalnızca **Randevular** ve **Mesajlar** sekmelerini görebilir.
- **Yönetici:** Tüm site ayarlarını, hekimleri, uygulamaları, slaytları, kullanıcıları ve güvenlik ayarlarını yönetebilir.
- Panelden oluşturulan kullanıcı şifrelerinde karmaşıklık veya alt uzunluk kısıtı yoktur.

## 4. Yedekleme

Tüm verileriniz `data/` klasöründe olduğundan düzenli olarak yalnızca **`data/`** klasörünü yedeklemeniz yeterlidir.

## 5. Güvenlik Önlemleri

- `Web.config` ve `data/web.config` ile `data/`, `App_Code/`, `bin/` klasörleri ve `.json`, `.tmp`, `.bak`, `.md`, `.log` uzantıları dış HTTP erişimine kapalıdır.
- Yüklenen görseller `Uploads.ashx` üzerinden gerçek dosya başlığı (JPG/PNG/WebP magic-byte) ve güvenli yol kontrolü ile sunulur.
- Parolalar **PBKDF2-SHA256 (210.000 tur)** ile tuzlanarak saklanır; sabit zamanlı karşılaştırma kullanılır.
- 5 hatalı giriş denemesinde 15 dakikalık kilitleme ve tüm formlarda Anti-CSRF + HTML kodlama koruması aktiftir.
- Çerezler `HttpOnly`, `SameSite=Strict` ve HTTPS üzerinde `Secure` olarak işaretlenir; çıkış yapıldığında giriş e-posta alanı boş gelir.
