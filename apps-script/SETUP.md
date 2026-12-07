# Menyimpan jawaban ke Google Sheet via Apps Script

1. Buka https://sheets.new, beri nama spreadsheet (mis. "Ajak Date Jawaban").
2. Menu **Extensions → Apps Script**.
3. Hapus isi `Code.gs` bawaan, tempel isi `apps-script/Code.gs` dari repo ini, lalu **Save**.
4. Klik **Deploy → New deployment**, ikon ⚙ → pilih **Web app**.
   - Execute as: **Me**
   - Who has access: **Anyone**
5. Klik **Deploy**, izinkan akses akun Google saat diminta (Advanced → Go to project → Allow).
6. Salin **Web app URL** (berakhiran `/exec`).
7. Buka `config.js` di repo, isi:
   ```js
   window.APP_CONFIG = { responseApiUrl: "https://script.google.com/macros/s/XXXX/exec" };
   ```
   Commit & push, tunggu GitHub Pages ter-update.
8. Tes: buka situs, jalani sampai selesai. Sheet baru bernama **Jawaban** akan muncul berisi satu baris per pengiriman.

Catatan:
- Setiap kali mengubah `Code.gs`, buat **Deploy → Manage deployments → Edit → New version**; URL tetap sama.
- Sheet bersifat privat (hanya akunmu). URL `/exec` bisa dipanggil siapa saja yang tahu URL-nya, tapi tidak bisa membaca data, hanya menambah baris.
- Browser tidak bisa membaca respons Apps Script (CORS), jadi situs menampilkan "berhasil" setelah request terkirim. Cek Sheet untuk memastikan.
