const puppeteer = require('puppeteer');
const mysql = require('mysql2/promise');

// =====================================================================
// AYARLAR KISMI 
// Uyarı: Bu proje eğitim amaçlıdır. Hedef URL'ler örnek olarak verilmiştir.
// =====================================================================
const KATEGORI_URL = 'https://www.ornek-kpss-sitesi.com/tarih-testleri'; 
const DERS_ADI = 'Tarih';
// =====================================================================

async function topluKpssAvcisi() {
    console.log(`🚀 ${DERS_ADI} İçin Toplu Çekim Motoru Başlatılıyor...`);
    
    // Anti-bot sistemlerine takılmamak için tarayıcı ayarları
    const browser = await puppeteer.launch({ headless: false, args: ['--start-maximized'] });
    const page = await browser.newPage();
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/114.0.0.0 Safari/537.36');

    try {
        // 1. AŞAMA: KATEGORİYE GİRİP TÜM TEST LİNKLERİNİ TOPLA
        console.log(`📂 Kategoriye giriliyor: ${KATEGORI_URL}`);
        await page.goto(KATEGORI_URL, { waitUntil: 'networkidle2', timeout: 60000 });
        
        const testLinkleri = await page.evaluate(() => {
            const linkler = [];
            document.querySelectorAll('a[href]').forEach(a => {
                const url = a.href;
                if (url.includes('test') && !url.includes('kategori')) {
                    if (!linkler.includes(url)) linkler.push(url);
                }
            });
            return linkler;
        });

        console.log(`🔗 Toplam ${testLinkleri.length} adet test linki bulundu!`);

        // Veritabanı bağlantısı
        const db = await mysql.createConnection({ host: 'localhost', user: 'root', password: '', database: 'kpss_web' });
        let toplamEklenenSoru = 0;

        // 2. AŞAMA: LİNKLERİ TEK TEK GEZ VE DOM YAPISINI ÇÖZÜMLE
        for (let i = 0; i < testLinkleri.length; i++) {
            const url = testLinkleri[i];
            console.log(`\n⏳ [${i + 1}/${testLinkleri.length}] Sıradaki Test: ${url}`);
            
            try {
                await page.goto(url, { waitUntil: 'networkidle2', timeout: 60000 });
                await new Promise(r => setTimeout(r, 2000)); // Sayfanın oturması ve bot koruması için bekleme
                
                const konuAdi = await page.evaluate(() => {
                    const h1 = document.querySelector('h1');
                    return h1 ? h1.innerText.replace('Testi', '').trim() : 'Genel Test';
                });

                // Obfuscated (Karmaşıklaştırılmış) DOM'dan verileri ayıklama
                const cekilenSorular = await page.evaluate(() => {
                    const sonuclar = [];
                    const icerik = document.body.innerText;
                    const regex = /Soru\s+\d+\s+([\s\S]*?)(?=\s+Soru\s+\d+\s+|\s+Testi Bitir|$)/gi;
                    let match;

                    while ((match = regex.exec(icerik)) !== null) {
                        let blok = match[1].trim();
                        const secenekler = [];
                        const secenekRegex = /(?:^|\s)([A-E])\s+([\s\S]*?)(?=\s+[A-E]\s+|$)/g;
                        let s;

                        while ((s = secenekRegex.exec(blok)) !== null) {
                            let metin = s[2].trim().replace(/\s*[×x]\s*$/, '');
                            if (metin) secenekler.push(metin);
                        }

                        let soruMetni = blok;
                        const ilkA = soruMetni.search(/\sA\s+/);
                        if (ilkA > 0) soruMetni = soruMetni.substring(0, ilkA).trim();

                        if (soruMetni.length > 5 && secenekler.length >= 4) {
                            sonuclar.push([soruMetni, secenekler[0]||"", secenekler[1]||"", secenekler[2]||"", secenekler[3]||"", secenekler[4]||"", 'A']); 
                        }
                    }
                    return sonuclar;
                });

                // Javascript içerisine şifrelenmiş doğru cevapları bulma (Reverse Engineering)
                const jsCevaplar = await page.evaluate(() => {
                    const cevaplar = [];
                    document.querySelectorAll('script').forEach(script => {
                        const icerik = script.innerText;
                        const regexler = [ /correctAnswer\s*[:=]\s*["']?([A-Ea-e0-4])["']?/gi, /correct\s*[:=]\s*["']?([A-Ea-e0-4])["']?/gi ];
                        regexler.forEach(r => {
                            let match;
                            while ((match = r.exec(icerik)) !== null) {
                                let cevap = match[1].toUpperCase();
                                if (/^[0-4]$/.test(cevap)) cevap = String.fromCharCode(65 + Number(cevap)); 
                                if (/^[A-E]$/.test(cevap)) cevaplar.push(cevap);
                            }
                        });
                    });
                    return cevaplar;
                });

                // Eşleştirme ve Kayıt
                cekilenSorular.forEach((soru, index) => {
                    if(jsCevaplar[index]) soru[6] = jsCevaplar[index];
                });

                if (cekilenSorular.length > 0) {
                    const dbFormat = cekilenSorular.map(s => [DERS_ADI, konuAdi, ...s]);
                    const sql = `INSERT INTO sorular (ders_adi, konu_adi, soru_metni, secenek_a, secenek_b, secenek_c, secenek_d, secenek_e, dogru_cevap) VALUES ?`;
                    await db.query(sql, [dbFormat]);
                    toplamEklenenSoru += cekilenSorular.length;
                    console.log(`✅ ${cekilenSorular.length} soru MariaDB'ye eklendi.`);
                }
                
            } catch (err) {
                console.log(`❌ Hata Oluştu, diğer sayfaya geçiliyor: ${err.message}`);
            }
        }

        console.log(`🎉 BÜYÜK OPERASYON TAMAMLANDI! Toplam ${toplamEklenenSoru} Soru Eklendi.`);
        await db.end();

    } catch (error) {
        console.error("💥 Kritik Hata:", error.message);
    } finally {
        await browser.close();
    }
}

topluKpssAvcisi();