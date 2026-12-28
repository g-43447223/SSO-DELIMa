/**
 * SEMAKAN ID DELIMa UNTUK IBU BAPA - Hub Akses Digital SKPI
 * ------------------------------------------------------------------
 * Ibu bapa masukkan No. MyKid anak (12 digit) di semak.html.
 * Fungsi ini memulangkan SATU rekod sahaja: nama (sebahagian ditutup),
 * tahun, kelas dan ID DELIMa. Tiada kod akses diperlukan, tetapi:
 *   - MyKid dihantar secara POST (tidak masuk URL / sejarah pelayar)
 *   - setiap cubaan gagal dilambatkan, dan semakan dikunci sementara
 *     jika terlalu banyak cubaan gagal (elak teka nombor)
 *   - MyKid TIDAK direkod dalam log
 *
 * Lajur dikesan automatik daripada baris tajuk dalam Sheet:
 *   MyKid : "MyKid", "No MyKid", "No KP", "No. Kad Pengenalan", "IC"
 *   ID    : "Email", "E-mel", "ID DELIMa"
 *   Nama  : "Nama"
 *   Tahun / Kelas : "Tahun", "Kelas" (jika tiada, nama tab digunakan sebagai kelas)
 * Jalankan semakTetapanParent() sekali untuk lihat lajur yang dikesan.
 */

// Tetapan pilihan. Biarkan kosong untuk kesan automatik.
var SEMAK_SHEET_ID = '';          // ID Google Sheet jika skrip ini bukan "bound" pada Sheet
var SEMAK_TAB = [];               // cth: ['Murid'] untuk hadkan tab yang dibaca
var SEMAK_HAD_GAGAL = 40;         // cubaan gagal dibenarkan dalam tempoh di bawah
var SEMAK_TEMPOH_SAAT = 600;      // 10 minit
var SEMAK_HAD_GAGAL_6JAM = 150;   // jumlah cubaan gagal seluruh sistem dalam 6 jam
var SEMAK_HAD_GAGAL_TARIKH = 5;   // cubaan gagal bagi tarikh lahir yang sama dalam 6 jam
var SEMAK_TAB_LOG = 'Log Semakan Parent';

function semakIdParent_(mykidMentah) {
  var mykid = String(mykidMentah || '').replace(/\D/g, '');
  if (mykid.length !== 12) return { error: 'format' };

  // Kira cubaan SEBELUM mencari, supaya permintaan serentak tidak boleh melepasi had.
  var had = hadSemakan_(mykid);
  if (!ubahKiraan_(had, 1)) return { error: 'terlalu_banyak' };

  var jumpa = cariMurid_(mykid);
  if (!jumpa) {
    Utilities.sleep(1500);
    logSemakan_(false, '', '');
    return { error: 'tiada' };
  }

  ubahKiraan_(had, -1); // berjaya: tidak dikira sebagai cubaan gagal
  logSemakan_(true, jumpa.tahun, jumpa.kelas);
  return {
    ok: true,
    nama: tutupNama_(jumpa.nama),
    tahun: jumpa.tahun,
    kelas: jumpa.kelas,
    id: jumpa.id
  };
}

/**
 * Had cubaan gagal. Kunci cache mengandungi nombor tempoh, jadi kiraan bermula
 * semula pada setiap tempoh. Enam digit pertama MyKid ialah tarikh lahir: had
 * ini menghalang orang yang tahu tarikh lahir murid daripada meneka baki nombor.
 */
function hadSemakan_(mykid) {
  var saat = Math.floor(new Date().getTime() / 1000);
  var enamJam = 21600; // tempoh maksimum CacheService
  var t6 = Math.floor(saat / enamJam);
  return [
    { kunci: 'semak_g_' + Math.floor(saat / SEMAK_TEMPOH_SAAT), had: SEMAK_HAD_GAGAL, tempoh: SEMAK_TEMPOH_SAAT },
    { kunci: 'semak_6j_' + t6, had: SEMAK_HAD_GAGAL_6JAM, tempoh: enamJam },
    { kunci: 'semak_t_' + mykid.slice(0, 6) + '_' + t6, had: SEMAK_HAD_GAGAL_TARIKH, tempoh: enamJam }
  ];
}

/** Tambah/tolak semua kiraan. Pulang false (tiada perubahan) jika mana-mana had dicapai. */
function ubahKiraan_(senarai, beza) {
  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return false;
  try {
    var cache = CacheService.getScriptCache();
    var nilai = senarai.map(function (h) { return Number(cache.get(h.kunci) || 0); });
    if (beza > 0 && senarai.some(function (h, i) { return nilai[i] >= h.had; })) return false;
    senarai.forEach(function (h, i) {
      cache.put(h.kunci, String(Math.max(0, nilai[i] + beza)), h.tempoh);
    });
    return true;
  } finally {
    lock.releaseLock();
  }
}

function bukaSheet_() {
  if (SEMAK_SHEET_ID) return SpreadsheetApp.openById(SEMAK_SHEET_ID);
  var prop = PropertiesService.getScriptProperties().getProperty('SEMAK_SHEET_ID');
  if (prop) return SpreadsheetApp.openById(prop);
  return SpreadsheetApp.getActiveSpreadsheet();
}

function normal_(s) { return String(s || '').toLowerCase().replace(/[^a-z0-9]/g, ''); }

/** Cari baris tajuk dan indeks lajur dalam satu tab. Pulang null jika tab bukan senarai murid. */
function kesanLajur_(nilai) {
  for (var r = 0; r < Math.min(5, nilai.length); r++) {
    var col = { mykid: -1, id: -1, nama: -1, tahun: -1, kelas: -1, baris: r };
    nilai[r].forEach(function (h, i) {
      var n = normal_(h);
      if (!n) return;
      if (col.mykid < 0 && (n.indexOf('mykid') >= 0 || n === 'nokp' || n.indexOf('kadpengenalan') >= 0 || n === 'ic' || n === 'noic')) col.mykid = i;
      else if (col.id < 0 && (n.indexOf('email') >= 0 || n.indexOf('emel') >= 0 || n.indexOf('iddelima') >= 0)) col.id = i;
      else if (col.nama < 0 && n.indexOf('nama') === 0) col.nama = i;
      else if (col.tahun < 0 && n.indexOf('tahun') === 0) col.tahun = i;
      else if (col.kelas < 0 && n.indexOf('kelas') === 0) col.kelas = i;
    });
    if (col.mykid >= 0 && col.id >= 0 && col.nama >= 0) return col;
  }
  return null;
}

function cariMurid_(mykid) {
  var tabs = bukaSheet_().getSheets();
  for (var t = 0; t < tabs.length; t++) {
    var tab = tabs[t];
    if (tab.getName() === SEMAK_TAB_LOG) continue;
    if (SEMAK_TAB.length && SEMAK_TAB.indexOf(tab.getName()) < 0) continue;
    var nilai = tab.getDataRange().getDisplayValues();
    var col = kesanLajur_(nilai);
    if (!col) continue;
    for (var r = col.baris + 1; r < nilai.length; r++) {
      var mk = String(nilai[r][col.mykid] || '').replace(/\D/g, '');
      if (mk.length === 11) mk = '0' + mk; // nombor yang hilang sifar di depan
      if (mk === mykid) {
        return {
          nama: String(nilai[r][col.nama] || '').trim(),
          id: String(nilai[r][col.id] || '').trim(),
          tahun: col.tahun >= 0 ? String(nilai[r][col.tahun] || '').trim() : '',
          kelas: col.kelas >= 0 ? String(nilai[r][col.kelas] || '').trim() : tab.getName()
        };
      }
    }
  }
  return null;
}

/** "MUHAMMAD AQIL BIN AHMAD" -> "MUHAMMAD AQIL B** A****" */
function tutupNama_(nama) {
  return String(nama).split(/\s+/).map(function (w, i) {
    return i < 2 ? w : w.charAt(0) + w.slice(1).replace(/./g, '*');
  }).join(' ');
}

/** Rekod masa + berjaya/gagal + kelas sahaja (tanpa MyKid), untuk ukur penggunaan. */
function logSemakan_(berjaya, tahun, kelas) {
  try {
    var ss = bukaSheet_();
    var tab = ss.getSheetByName(SEMAK_TAB_LOG);
    if (!tab) {
      // Letak di HUJUNG supaya tab senarai murid kekal tab pertama
      // (kod asal portal SSO membaca tab pertama).
      tab = ss.insertSheet(SEMAK_TAB_LOG, ss.getSheets().length);
      tab.appendRow(['Masa', 'Berjaya', 'Tahun', 'Kelas']);
    }
    var semua = ss.getSheets();
    if (tab.getIndex() !== semua.length) {
      // Tab log pernah tercipta di depan: alihkan ke hujung.
      ss.setActiveSheet(tab);
      ss.moveActiveSheet(semua.length);
    }
    tab.appendRow([new Date(), berjaya ? 'YA' : 'TIDAK', tahun, kelas]);
  } catch (e) {}
}

/** Jalankan dari editor: papar tab & lajur yang dikesan (tiada data murid dipaparkan). */
function semakTetapanParent() {
  var tabs = bukaSheet_().getSheets();
  tabs.forEach(function (tab) {
    var nilai = tab.getDataRange().getDisplayValues();
    var col = kesanLajur_(nilai);
    if (!col) { Logger.log('[' + tab.getName() + '] dilangkau (tiada lajur MyKid/ID/Nama)'); return; }
    var h = nilai[col.baris];
    Logger.log('[' + tab.getName() + '] ' + (nilai.length - col.baris - 1) + ' baris | MyKid="' + h[col.mykid] +
      '" ID="' + h[col.id] + '" Nama="' + h[col.nama] + '" Tahun=' + (col.tahun >= 0 ? '"' + h[col.tahun] + '"' : '(tiada)') +
      ' Kelas=' + (col.kelas >= 0 ? '"' + h[col.kelas] + '"' : '(guna nama tab)'));
  });
}
