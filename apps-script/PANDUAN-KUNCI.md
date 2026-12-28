# Panduan Kunci Akses: Portal SSO SKPI

Sebelum ini, sesiapa yang ada link portal atau URL Apps Script boleh dapat senarai penuh nama murid dan ID DELIMa, serta log penggunaan. Kunci ini menutup akses tersebut.

| Kod | Siapa guna | Untuk apa |
|---|---|---|
| `KOD_GURU` | Guru, PC makmal | Portal SSO (`index.html`) |
| `KOD_ADMIN` | Penyelaras ICT sahaja | Dashboard analitik (`dashboard.html`), juga boleh buka portal |

Kod disimpan dalam **Script Properties**, bukan dalam kod (repo ini awam).

## Urutan pemasangan (ikut turutan ini)

**1. Push laman web dahulu** (`index.html`, `dashboard.html`, `sw.js`, folder `SKPI-SSO-Portable`).
Laman baharu masih berfungsi dengan Apps Script lama, jadi tiada gangguan.

**2. Kemas kini Apps Script:**
1. Buka projek Apps Script SSO.
2. Dalam kod asal, tukar nama `function doGet(e)` kepada `function doGetAsal(e)`.
   Jika ada `function doPost(e)`, tukar juga kepada `doPostAsal(e)`.
3. Tambah fail baharu **Kunci**, kemudian tampal isi `Kunci.gs`.
4. Pilih fungsi `tetapkanKodBaharu`, klik **Run**, kemudian buka **Execution log** dan salin kedua-dua kod.
5. Pergi ke **Deploy, Manage deployments**, klik ikon pensel pada deployment sedia ada, pilih **Version: New version**, kemudian klik **Deploy**.
   Jangan buat deployment baharu: URL mesti kekal sama.

**3. Semak:** buka URL Web App dalam tetingkap Incognito. Mesti keluar `{"error":"unauthorized"}`.

**4. PC makmal:** buka portal sekali dan masukkan `KOD_GURU` (tanda "Ingat kod di PC ini").
Untuk versi pendrive, salin semula folder `SKPI-SSO-Portable`.

## Semakan ID untuk ibu bapa (`semak.html`)

Ibu bapa masukkan **No. MyKid anak**, dan sistem paparkan ID DELIMa anak itu sahaja. Nama separa ditutup, tiada log masuk diperlukan, dan MyKid tidak disimpan.

Link untuk ibu bapa: **https://g-43447223.github.io/SSO-DELIMa/semak.html**

**Pasang:**
1. Dalam projek Apps Script, gantikan fail **Kunci** dengan `Kunci.gs` terkini (ia tambah laluan `semak` dalam `doPost`).
2. Tambah fail baharu **Semak**, kemudian tampal isi `Semak.gs`.
3. Jalankan `semakTetapanParent`, kemudian buka **Execution log**. Semak tab mana yang dikesan, dan pastikan lajur MyKid, ID dan Nama betul. Tiada data murid dipaparkan dalam log.
   - Jika skrip tidak "bound" pada Sheet, tetapkan Script Property `SEMAK_SHEET_ID` = ID Google Sheet.
   - Jika ada tab yang tak patut dibaca, isikan `SEMAK_TAB` di bahagian atas `Semak.gs`.
4. Pergi ke **Deploy, Manage deployments**, klik ikon pensel, pilih **New version**, kemudian **Deploy**. Google mungkin minta kebenaran tambahan untuk Sheets.
5. Uji dengan MyKid anak sendiri atau murid yang anda tahu.

**Perlindungan:**
- Setiap cubaan gagal dilambatkan 1.5 saat.
- Semakan dikunci sementara selepas 40 cubaan gagal dalam 10 minit, atau 150 dalam 6 jam.
- Selepas 5 cubaan gagal bagi tarikh lahir yang sama, MyKid dengan tarikh lahir itu dikunci sehingga 6 jam. Ini menghalang orang yang tahu tarikh lahir murid daripada meneka baki nombor.
- Had boleh diubah di bahagian atas `Semak.gs`.
- Tab **Log Semakan Parent** merekod masa, berjaya/tidak, tahun dan kelas, tanpa MyKid. Guna tab ini untuk lihat berapa ramai ibu bapa guna semakan.

## Tukar kod

Tukar kod setiap awal tahun, atau bila disyaki bocor. Caranya, jalankan `tetapkanKodBaharu` sekali lagi (tak perlu deploy semula). Kod lama terus tidak sah, dan PC yang simpan kod lama akan diminta kod baharu.

## Nota

- Di halaman Google Sites "Semakan ID DELIMa", gantikan benaman portal SSO dengan `semak.html`.
- Jangan kongsi `KOD_GURU` dalam group WhatsApp yang ada ibu bapa.
