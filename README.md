# Personel Değerlendirme Sistemi

Bu proje, personel değerlendirme işlemlerini yönetmek için geliştirilmiş bir web uygulamasıdır. PHP ve JavaScript kullanılarak oluşturulmuştur.

## Özellikler

- Personel değerlendirme formu
- Değerlendirme raporları
- PDF ve Excel dışa aktarma
- Veri senkronizasyonu
- Responsive tasarım

## Kurulum

1. **PHP'yi İndirin ve Kurun:**
   - `firstrun.cmd` dosyasını çalıştırarak PHP'yi otomatik olarak indirin ve çıkarın.
   - Bu dosya PHP 8.4.12'yi `php` klasörüne indirecek ve çıkaracaktır.

2. **Gerekli Dosyalar:**
   - `firstrun.cmd`: PHP'yi indirir ve çıkarır.
   - `run.cmd`: Sunucuyu başlatır ve tarayıcıda açar.

## Çalıştırma

1. **İlk Çalıştırma:**
   ```cmd
   firstrun.cmd
   ```
   Bu komut PHP'yi indirecek ve çıkaracaktır.

2. **Sunucuyu Başlatın:**
   ```cmd
   run.cmd
   ```
   Bu komut PHP built-in sunucusunu localhost:8000'de başlatacak ve tarayıcıda açacaktır.

## Kullanım

1. Ana sayfada değerlendirme formunu doldurun.
2. Personel adı, pozisyon, tarih ve kriter puanlarını girin.
3. Değerlendirmeyi kaydedin.
4. Raporlar bölümünden değerlendirmeleri görüntüleyin ve dışa aktarın.

## API

- `api.php`: Değerlendirme verilerini yönetir (GET, POST, PUT, DELETE).

## Veri Dosyası

Veri dosyası dinamik olarak oluşturulur: `{makine-adı}-{kullanıcı-kodu}-evaluations_data.json`

## GitHub

[GitHub Repository](https://github.com/engintalay/PersonelDegerlendirme)

## Lisans

Bu proje açık kaynak kodludur.
