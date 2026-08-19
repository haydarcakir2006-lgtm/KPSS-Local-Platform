const express = require('express');
const mysql = require('mysql2');
const cors = require('cors');

const app = express();
app.use(cors()); // HTML'in köprüden geçmesine izin verir
app.use(express.json());

// XAMPP MariaDB bağlantı ayarları
const db = mysql.createConnection({
    host: 'localhost',
    user: 'root',
    password: '', // Şifre boş
    database: 'kpss_web'
});

db.connect(err => {
    if(err) {
        console.log("Veritabanı bağlantı hatası:", err);
    } else {
        console.log("MariaDB'ye kusursuz bağlandık!");
    }
});

// HTML'den "Test Çöz" butonuna basıldığında tetiklenecek rota
app.get('/api/sorular', (req, res) => {
    const ders = req.query.ders; 
    
    // MariaDB'den rastgele 30 soru çeken sihirli SQL kodumuz
    const sql = `SELECT * FROM sorular WHERE ders_adi = ? ORDER BY RAND() LIMIT 30`;
    
    db.query(sql, [ders], (err, results) => {
        if(err) {
            res.status(500).send(err);
        } else {
            res.json(results); // Soruları JSON olarak HTML'e gönder
        }
    });
});
// İstatistikler için Toplam Soru Sayılarını Getiren Rota
app.get('/api/istatistikler', (req, res) => {
    const sql = `SELECT ders_adi, COUNT(*) as toplam FROM sorular GROUP BY ders_adi`;
    
    db.query(sql, (err, results) => {
        if(err) {
            res.status(500).send(err);
        } else {
            res.json(results);
        }
    });
});
// Sunucuyu 3000 portunda başlat
app.listen(3000, () => {
    console.log("KPSS API http://localhost:3000 portunda çalışıyor...");
});