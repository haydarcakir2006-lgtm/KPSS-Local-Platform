# 🎓 Local Soru Çözüm ve Otomasyon Platformu

Bu proje, veri madenciliği (Web Scraping) ve API entegrasyonu kullanılarak tamamen kapalı devre (Localhost) çalışacak şekilde tasarlanmış bir Full-Stack soru çözüm platformudur. 

Arka planda çalışan Puppeteer tabanlı bir örümcek (spider) aracılığıyla web üzerindeki soruları toplar, MariaDB veritabanına kaydeder ve Vanilla JS ile hazırlanan modern bir arayüzde anlık istatistiklerle çözüme sunar.

## ⚠️ Yasal Uyarı ve Kullanım Şartları
**Bu proje tamamen eğitim, kişisel gelişim ve tersine mühendislik (Reverse Engineering) pratikleri amacıyla geliştirilmiştir.** 
* Proje içerisindeki bot (spider) kodları, hiçbir web sitesini hedef alacak şekilde yapılandırılmamıştır. Kod içerisindeki URL'ler örnek (placeholder) olarak bırakılmıştır.
* Bu sistemin internete açık bir sunucuda (Public Server) barındırılması veya ticari amaçla kullanılması kesinlikle tasvip edilmemektedir.
* Sistemi kullanan kişiler, yalnızca kendi yerel ağlarında (Localhost) kişisel kullanım amacıyla çalıştırmaktan ve çektikleri verilerin telif haklarından kendileri sorumludur.

## 🚀 Kullanılan Teknolojiler
* **Frontend:** HTML5, CSS3, Vanilla JavaScript
* **Backend:** Node.js, Express.js, CORS
* **Web Scraping:** Puppeteer (DOM Analizi ve Obfuscated JS Çözümleme)
* **Veritabanı:** MariaDB (XAMPP üzerinden)
* **Otomasyon:** Windows Batch (.bat) Scripting

## 🛠️ Kurulum (Localhost İçin)

Bu projeyi kendi bilgisayarınızda çalıştırmak için aşağıdaki adımları izleyin:

### 1. Gereksinimler
* Bilgisayarınızda [Node.js](https://nodejs.org/) yüklü olmalıdır.
* Veritabanı için [XAMPP](https://www.apachefriends.org/) (veya muadili bir yerel sunucu) yüklü olmalıdır.

### 2. Veritabanı Hazırlığı
XAMPP üzerinden Apache ve MySQL servislerini başlatın. `phpMyAdmin` paneline girerek `kpss_web` adında yeni bir veritabanı oluşturun ve aşağıdaki SQL komutunu çalıştırarak tabloyu ekleyin:

```sql
CREATE TABLE sorular (
    id INT AUTO_INCREMENT PRIMARY KEY,
    ders_adi VARCHAR(50),
    konu_adi VARCHAR(100),
    soru_metni TEXT,
    secenek_a TEXT,
    secenek_b TEXT,
    secenek_c TEXT,
    secenek_d TEXT,
    secenek_e TEXT,
    dogru_cevap VARCHAR(5)
);