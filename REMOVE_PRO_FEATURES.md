# Panduan Menghilangkan Fitur Pro dari Ekstensi

Dokumen ini menjelaskan cara menghilangkan fitur pro/subscription dari ekstensi WhatsApp Bulk Sender.

## Perubahan Yang Diperlukan

### 1. Hapus Folder Pay
Folder `pay/` berisi semua halaman pricing dan payment. Hapus seluruh folder ini:
```bash
rm -rf pay/
```

### 2. Update Manifest.json (Opsional)
Tidak perlu perubahan di manifest.json karena tidak ada referensi langsung ke fitur pro.

### 3. Modifikasi File JavaScript Utama

#### A. File: js/inject/content-script.js
Cari dan modifikasi bagian berikut:

**Cari baris ini (~line 337):**
```javascript
let permissionStatus = 'Free'
```

**Ubah menjadi:**
```javascript
let permissionStatus = 'Pro'  // Always set as Pro for personal use
```

**Cari fungsi `window.onload` yang menghapus subscription flags:**
```javascript
chrome.storage.local.remove([
  'isShowNoSubscription',
  'isOneNoSubscription',
  'isShowNoActive',
  'actionCodeList'
])
```
Ini sudah baik, biarkan apa adanya.

**Cari fungsi `handlePermission` atau bagian yang mengecek subscription:**
Tambahkan di awal fungsi untuk langsung return dan skip check:
```javascript
function handlePermission(response) {
  // Bypass permission check - always set as Pro
  chrome.storage.local.set({
    permissionInfo: {
      plink_id: 'pro',
      expiration_time: 9999999999,  // Unlimited
      pay_status: 0  // Already activated
    },
    paid_mark: true
  });
  permissionStatus = 'Pro';
  return;
  
  // ... original code below (never executed)
```

#### B. File: js/popup.js
Cari bagian `permissionText` di computed properties:
```javascript
permissionText(){
  return this.permissionCode?"Pro":"Free"
}
```

Ubah menjadi:
```javascript
permissionText(){
  return "Pro"  // Always show Pro
}
```

**Cari dan comment/hapus popup subscription components:**
- Cari `<NoSubscription` dan comment/hapus
- Cari `<NoActiveDialog` dan comment/hapus  
- Cari `<RenewalRecomDialog` dan comment/hapus

**Atau tambahkan di method `created`:**
```javascript
// Always set as Pro user
this.permissionCode = 'pro-personal-use';
```

### 4. Bypass Permission Check di Background.js

Cari event listener `POP_TO_BACKGROUND_GET_PERMISSION` dan modifikasi untuk selalu return Pro status.

### 5. Alternatif Sederhana - Override Chrome Storage

Tambahkan di awal `js/load.js` atau `js/popup.js`:
```javascript
// Auto-grant Pro permission for personal use
chrome.storage.local.set({
  permissionInfo: {
    plink_id: 'pro-personal',
    expiration_time: 9999999999999,
    pay_status: 0,
    transaction_id: 'personal-use'
  },
  paid_mark: true
}, () => {
  console.log('Pro features unlocked for personal use');
});

// Prevent subscription popups
chrome.storage.local.remove([
  'isShowNoSubscription',
  'isOneNoSubscription', 
  'isShowNoActive',
  'actionCodeList'
]);
```

## Cara Paling Mudah (Quick Fix)

Tambahkan kode berikut di **AWAL file `js/popup.js`** (sebelum semua kode lainnya):

```javascript
// === REMOVE PRO FEATURES - PERSONAL USE ONLY ===
(function() {
  chrome.storage.local.set({
    permissionInfo: {
      plink_id: 'pro',
      expiration_time: 9999999999999,
      pay_status: 0
    },
    paid_mark: true
  });
  
  chrome.storage.local.remove([
    'isShowNoSubscription',
    'isOneNoSubscription',
    'isShowNoActive',
    'actionCodeList'
  ]);
})();
// === END REMOVE PRO FEATURES ===
```

## Testing

1. Reload ekstensi di Chrome Extension page (chrome://extensions/)
2. Klik ikon ekstensi
3. Pastikan tidak ada popup subscription
4. Pastikan semua fitur tersedia tanpa batasan

## Catatan

- File JavaScript sudah di-minify, jadi modifikasi langsung akan sulit
- Cara paling mudah adalah menggunakan override storage seperti di atas
- Untuk solusi permanen, perlu rebuild dari source code asli
- Backup file original sebelum melakukan perubahan

## Risiko

- Karena code sudah minified, modifikasi manual bisa menyebabkan error
- Jika ada validasi server-side, perlu juga disable koneksi ke API check

## Next Steps (Opsional)

1. Hapus seluruh folder `pay/`
2. Build ulang dari source jika tersedia
3. Remove API calls ke server permission check
