/**
 * KUNCI AKSES - Hub Akses Digital SKPI
 * ------------------------------------------------------------------
 * Lapisan perlindungan untuk Web App SSO. Tanpa kod akses yang betul,
 * Web App TIDAK memulangkan data murid atau log penggunaan.
 *
 * CARA PASANG (sekali sahaja):
 *  1. Buka projek Apps Script SSO anda.
 *  2. Dalam kod asal, tukar nama fungsi:   function doGet(e)  ->  function doGetAsal(e)
 *     (Jika ada function doPost(e), tukar juga kepada doPostAsal(e).)
 *  3. Tambah fail baharu bernama "Kunci" dan tampal SEMUA kod ini.
 *     Tambah juga fail "Semak" (Semak.gs) untuk semakan ID oleh ibu bapa.
 *  4. Pilih fungsi "tetapkanKodBaharu" di bar atas, klik Run.
 *     Buka "Execution log" -> salin KOD_GURU dan KOD_ADMIN yang dipaparkan.
 *  5. Deploy > Manage deployments > (deployment sedia ada) > ikon pensel >
 *     Version: "New version" > Deploy.  URL Web App KEKAL SAMA.
 *
 * KOD_GURU  : untuk portal SSO (index.html) di PC makmal / guru.
 * KOD_ADMIN : untuk dashboard analitik (dashboard.html). Juga diterima di portal SSO.
 *
 * Tukar kod setiap awal tahun, atau bila disyaki bocor: jalankan tetapkanKodBaharu semula.
 * Kod disimpan dalam Script Properties, BUKAN dalam kod (repo GitHub awam).
 */

function doGet(e) {
  var semakan = semakKod_(e);
  if (semakan) return semakan;
  return doGetAsal(buangKod_(e));
}

function doPost(e) {
  // Semakan ID oleh ibu bapa (semak.html): tanpa kod akses, satu rekod sahaja. Lihat Semak.gs.
  var badan = {};
  try { badan = JSON.parse((e && e.postData && e.postData.contents) || '{}'); } catch (err) {}
  if (badan && badan.action === 'semak') return jsonKunci_(semakIdParent_(badan.mykid));

  var semakan = semakKod_(e);
  if (semakan) return semakan;
  if (typeof doPostAsal !== 'function') return jsonKunci_({ error: 'not_supported' });
  return doPostAsal(buangKod_(e));
}

/** Pulangkan respons ralat jika kod tidak sah; null jika sah. */
function semakKod_(e) {
  var p = (e && e.parameter) || {};
  var props = PropertiesService.getScriptProperties();
  var kodGuru = props.getProperty('KOD_GURU');
  var kodAdmin = props.getProperty('KOD_ADMIN');

  if (!kodGuru || !kodAdmin) return jsonKunci_({ error: 'not_configured' });

  var k = String(p.k || '').trim();
  var perluAdmin = (p.action === 'analytics');
  var sah = perluAdmin ? samaKod_(k, kodAdmin)
                       : (samaKod_(k, kodGuru) || samaKod_(k, kodAdmin));

  if (!sah) {
    Utilities.sleep(1500); // perlahankan cubaan meneka kod
    return jsonKunci_({ error: 'unauthorized' });
  }
  return null;
}

/** Salin objek event tanpa parameter "k" supaya kod tidak direkod dalam log asal. */
function buangKod_(e) {
  if (!e) return e;
  var salinan = {};
  for (var key in e) salinan[key] = e[key];
  salinan.parameter = {};
  salinan.parameters = {};
  var p = e.parameter || {}, ps = e.parameters || {};
  for (var a in p) if (a !== 'k') salinan.parameter[a] = p[a];
  for (var b in ps) if (b !== 'k') salinan.parameters[b] = ps[b];
  if (salinan.queryString) {
    salinan.queryString = salinan.queryString.split('&')
      .filter(function (s) { return s.indexOf('k=') !== 0; }).join('&');
  }
  return salinan;
}

function samaKod_(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  var beza = 0;
  for (var i = 0; i < a.length; i++) beza |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return beza === 0;
}

function jsonKunci_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

/** Jana KOD_GURU dan KOD_ADMIN baharu (10 aksara) dan simpan dalam Script Properties. */
function tetapkanKodBaharu() {
  var guru = janaKod_(10), admin = janaKod_(10);
  PropertiesService.getScriptProperties().setProperties({ KOD_GURU: guru, KOD_ADMIN: admin });
  Logger.log('KOD_GURU  (portal SSO) : ' + guru);
  Logger.log('KOD_ADMIN (dashboard)  : ' + admin);
  Logger.log('Simpan kod ini di tempat selamat. Kod lama kini tidak sah.');
}

function janaKod_(n) {
  // Tiada huruf/nombor yang mengelirukan (0/O, 1/I/L)
  var aksara = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  var bytes = Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,
    Utilities.getUuid() + Utilities.getUuid() + new Date().getTime());
  var kod = '';
  for (var i = 0; i < n; i++) kod += aksara.charAt((bytes[i] + 256) % aksara.length);
  return kod;
}
