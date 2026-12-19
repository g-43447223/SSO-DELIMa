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

## Tukar kod

Tukar kod setiap awal tahun, atau bila disyaki bocor. Caranya, jalankan `tetapkanKodBaharu` sekali lagi (tak perlu deploy semula). Kod lama terus tidak sah, dan PC yang simpan kod lama akan diminta kod baharu.

## Nota

- Halaman Google Sites "Semakan ID DELIMa" yang membenamkan portal ini kini akan meminta kod. Parent tidak sepatutnya guna portal ini, jadi buang benaman itu daripada halaman untuk ibu bapa.
- Jangan kongsi `KOD_GURU` dalam group WhatsApp yang ada ibu bapa.
