# Karacihan Cami Kuran Kursu Kayıt Sistemi

Bu proje Netlify üzerinde çalışan, Supabase veritabanına kayıt alan ve `/admin` panelinden kayıtları yöneten öğrenci kayıt sistemidir.

## Özellikler

- Herkese açık öğrenci kayıt formu
- Adres alanı sadece Konya / Meram / Havzan Mahallesi ve tanımlı sokak/cadde listesi ile sınırlandırılmıştır
- Doğum tarihi gün / ay / yıl seçimi
- 7-14 yaş otomatik kontrolü
- Yaş kriterine uymuyorsa kayıt engelleme ve pop-up / alert uyarısı
- Sayfa açılışında kontenjan bilgilendirme pop-up'ı
- Admin panelinden kontenjan değiştirme
- Admin panelinden tüm yeni kayıtları durdurma / tekrar açma
- Admin panelinde toplam, kız, erkek, kalan kontenjan istatistikleri
- 7-14 yaş gruplarına göre kız / erkek dağılımı
- Kız öğrencileri pembe, erkek öğrencileri mavi satırda gösterme
- Kayıt düzenleme
- Kayıt silme
- Excel'e indirme
- Responsive mobil uyumlu tasarım

## Kurulum

### 1. Supabase SQL

Supabase projenizi açın. `SQL Editor` bölümüne girin ve `supabase.sql` dosyasının tamamını çalıştırın.

### 2. Netlify Environment Variables

Netlify panelinde:

`Site configuration > Environment variables`

şu değişkenleri ekleyin:

```txt
SUPABASE_URL=Supabase Project URL
SUPABASE_SERVICE_ROLE_KEY=Supabase Service Role Key
ADMIN_PASSWORD=05447939565
ADMIN_JWT_SECRET=uzun-rastgele-bir-gizli-anahtar
```

> Not: Admin şifresini HTML veya JavaScript dosyasına yazmayın. Netlify Environment Variable olarak girin.

### 3. Netlify'e yükleme

Bu klasörü GitHub'a yükleyip Netlify'e bağlayabilir veya Netlify Deploy alanından direkt yükleyebilirsiniz.

Netlify otomatik olarak `netlify.toml` dosyasındaki ayarları okuyacaktır.

## Sayfalar

```txt
/       Öğrenci kayıt formu
/admin  Admin paneli
```

## Admin Panel Kullanımı

- `/admin` adresine girin.
- Netlify ortam değişkeninde tanımladığınız admin şifresini yazın.
- Panelden kayıtları görüntüleyebilir, düzenleyebilir, silebilir, Excel'e indirebilir, kontenjanı değiştirebilir ve tüm yeni kayıtları durdurabilirsiniz.

## Adres Sınırı

Kayıt formunda il, ilçe ve mahalle sabittir:

```txt
Konya / Meram / Havzan Mahallesi
```

Öğrenci ve veli adreslerinde kullanıcı sadece tanımlı Havzan Mahallesi sokak/cadde listesinden seçim yapabilir. Kapı no, daire ve açık tarif ayrıca yazılır. Netlify Functions tarafında da adres kontrolü yapıldığı için frontend değiştirilse bile farklı mahalle adresiyle kayıt alınmaz.

## Güvenlik Notu

Bu projede tarayıcı doğrudan Supabase'e bağlanmaz. Tüm veri işlemleri Netlify Functions üzerinden yapılır. Supabase `service role key` sadece Netlify server ortamında durmalıdır; frontend dosyalarına asla koyulmamalıdır.
