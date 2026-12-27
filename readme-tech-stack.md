# Tech Stack dan Cara Menjalankan Batikku

Dokumen ini berisi teknologi yang digunakan serta langkah instalasi, konfigurasi environment, menjalankan backend dan frontend, build, dan pengujian API Batikku.

---

## 1. Tech Stack

### Machine Learning

| Teknologi | Penggunaan |
|---|---|
| Python 3.12 | Bahasa pemrograman utama |
| TensorFlow / Keras | Pelatihan dan inference model |
| ResNet50 | Backbone model CNN |
| MobileNetV2 | Backbone model CNN ringan |
| NumPy | Operasi array dan probabilitas |
| Pillow | Membaca, mengubah ukuran, dan memproses gambar |
| Grad-CAM | Explainable AI untuk heatmap prediksi |
| Scikit-learn | Classification report, confusion matrix, dan metrik evaluasi |

### Backend

| Teknologi | Penggunaan |
|---|---|
| Flask 3.1 | REST API |
| Flask-CORS | Mengizinkan request dari frontend |
| PDM | Python dependency dan script manager |
| python-dotenv | Membaca file `.env` |
| Colorama | Tampilan warna pada terminal |
| Werkzeug | Upload dan nama file aman |

Model backend disimpan dalam format `.keras`:

- `backend/src/models/resnet/resnet50_best.keras`
- `backend/src/models/mobilenet/mobilenet_v2_best.keras`

### Frontend

| Teknologi | Penggunaan |
|---|---|
| Next.js 16 | Framework React |
| React 19 | UI dan state management |
| TypeScript | Penulisan kode frontend aman tipe |
| Tailwind CSS 4 | Styling |
| Motion | Animasi |
| React Icons | Ikon antarmuka |
| next/font | Font Great Vibes, Cormorant Garamond, dan Plus Jakarta Sans |

### Tools

- Git
- npm atau pnpm
- PDM
- Windows PowerShell atau Terminal
- Jupyter Notebook untuk preprocessing dan training

---

## 2. Prasyarat

Pastikan perangkat memiliki:

- Python **3.12**
- Node.js **20 atau lebih baru**
- npm
- Git
- PDM
- Koneksi internet untuk instalasi dependency dan proses download awal package
- RAM dan penyimpanan yang cukup untuk TensorFlow dan model

### Cek Versi

PowerShell:

```powershell
python --version
node --version
npm --version
git --version
pdm --version
```

Pastikan Python yang digunakan adalah versi `3.12.x`.

---

## 3. Clone Repository

```bash
git clone https://github.com/MRamadhan000/MACHINE-LEARNING-UAP.git
cd MACHINE-LEARNING-UAP
```

Struktur utama:

```text
MACHINE-LEARNING-UAP/
├── backend/
├── frontend/
├── data-raw/
├── data-split/
├── data-corrupt/
├── result/
├── preprocessing.ipynb
├── train.ipynb
└── readme.md
```

---

## 4. Instalasi Backend

### 4.1 Masuk ke Folder Backend

```powershell
cd backend
```

### 4.2 Install PDM

```powershell
python -m pip install --upgrade pip
python -m pip install --user pdm
```

Jika `pdm` tidak dikenali oleh terminal, tambahkan folder Scripts Python ke `PATH` atau jalankan dengan:

```powershell
python -m pdm --version
```

### 4.3 Install Dependency

```powershell
pdm install
```

Dependency utama backend berasal dari `pyproject.toml`:

- Flask
- Flask-CORS
- TensorFlow
- Pillow
- NumPy
- Colorama
- python-dotenv

### 4.4 Pastikan Model Ada

Periksa apakah dua file model tersedia:

```text
backend/src/models/resnet/resnet50_best.keras
backend/src/models/mobilenet/mobilenet_v2_best.keras
```

Jika file tidak ada, jalankan notebook training atau letakkan model hasil training pada path tersebut.

---

## 5. Konfigurasi Environment Backend

Backend menggunakan file:

```text
backend/.env
```

Jika file belum ada, salin file contoh:

PowerShell:

```powershell
Copy-Item .env.example .env
```

Isi `.env`:

```env
BATIKKU_BASE_URL=http://localhost:5000
```

Gunakan domain backend pada environment production, contoh:

```env
BATIKKU_BASE_URL=https://api-batikku.example.com
```

### Variabel Backend

| Variabel | Wajib | Default | Fungsi |
|---|---|---|---|
| `BATIKKU_BASE_URL` | Tidak | `http://localhost:5000` | Base URL untuk URL Grad-CAM |
| `BATIKKU_MODE` | Tidak | `development` | Mengatur Flask debug mode |

Contoh mode production:

```powershell
$env:BATIKKU_MODE="production"
```

Contoh mode development:

```powershell
$env:BATIKKU_MODE="development"
```

---

## 6. Menjalankan Backend

### Development dengan Debug Mode

```powershell
pdm run dev
```

### Menjalankan lewat Script Start

```powershell
pdm run start
```

Backend akan tersedia di:

```text
http://127.0.0.1:5000
```

Test API dari browser atau terminal:

```text
http://127.0.0.1:5000/
```

Response awal harus menunjukkan API aktif dan daftar model.

---

## 7. Instalasi Frontend

Buka terminal baru, jangan tutup backend, lalu:

```powershell
cd frontend
npm install
```

Alternatif menggunakan pnpm:

```powershell
npm install -g pnpm
pnpm install
```

Dependency penting frontend telah tercantum dalam `package.json`:

- Next.js
- React
- TypeScript
- Tailwind CSS
- Motion
- React Icons

---

## 8. Konfigurasi Environment Frontend

Frontend menggunakan file:

```text
frontend/.env
```

Untuk penggunaan lokal:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Jika backend berjalan pada alamat lain:

```env
NEXT_PUBLIC_API_URL=http://127.0.0.1:5000
```

Pada production:

```env
NEXT_PUBLIC_API_URL=https://api-batikku.example.com
```

### Variabel Frontend

| Variabel | Wajib | Default | Fungsi |
|---|---|---|---|
| `NEXT_PUBLIC_API_URL` | Tidak | `http://127.0.0.1:5000` | Base URL REST API backend |

Catatan:

- Prefix `NEXT_PUBLIC_` membuat variabel tersedia pada browser.
- Restart server Next.js setelah mengubah `.env`.
- Jangan menaruh API secret pada `NEXT_PUBLIC_*`.

---

## 9. Menjalankan Frontend

Development mode:

```powershell
npm run dev
```

Frontend tersedia di:

```text
http://localhost:3000
```

Urutan menjalankan aplikasi:

1. Jalankan backend pada port `5000`
2. Jalankan frontend pada port `3000`
3. Buka `http://localhost:3000`
4. Pilih menu klasifikasi
5. Upload gambar JPG, JPEG, atau PNG
6. Ukuran maksimal gambar adalah 5 MB
7. Pilih MobileNetV2 atau ResNet50
8. Tekan tombol klasifikasi

---

## 10. Menggunakan Aplikasi

### Upload Gambar

Frontend menerima format:

- JPG
- JPEG
- PNG

Batas maksimal upload frontend adalah **5 MB**.

### Pilih Model

- **MobileNetV2:** Lebih ringan dan memiliki latensi lebih rendah
- **ResNet50:** Menggunakan fitur residual yang lebih dalam

### Hasil Prediksi

Hasil klasifikasi menampilkan:

- Nama motif batik
- Persentase confidence
- Model yang digunakan
- Visualisasi Grad-CAM
- Gambar asli

---

## 11. API Endpoint

### Root

```http
GET http://127.0.0.1:5000/
```

Digunakan untuk memastikan server aktif.

### Prediksi ResNet50

```http
POST http://127.0.0.1:5000/api/resnet/predict
Content-Type: multipart/form-data
```

Field upload:

```text
image
```

### Prediksi MobileNetV2

```http
POST http://127.0.0.1:5000/api/mobilenet/predict
Content-Type: multipart/form-data
```

Field upload:

```text
image
```

---

## 12. Pengujian API dengan Curl

### Prediksi ResNet50

PowerShell:

```powershell
curl.exe -X POST http://127.0.0.1:5000/api/resnet/predict `
  -F "image=@C:\path\ke\gambar-batik.jpg"
```

### Prediksi MobileNetV2

```powershell
curl.exe -X POST http://127.0.0.1:5000/api/mobilenet/predict `
  -F "image=@C:\path\ke\gambar-batik.jpg"
```

Ganti `C:\path\ke\gambar-batik.jpg` dengan lokasi file yang benar.

---

## 13. Contoh Response API

```json
{
  "success": true,
  "data": {
    "model": "MobileNet",
    "prediction": "batik-kawung",
    "confidence": 98.45,
    "explain_ai": {
      "method": "Grad-CAM",
      "heatmap_url": "http://localhost:5000/static/gradcam/batik_gradcam.png"
    }
  }
}
```

### Penjelasan Field

| Field | Deskripsi |
|---|---|
| `success` | Status keberhasilan request |
| `model` | Model yang digunakan |
| `prediction` | Nama motif hasil klasifikasi |
| `confidence` | Tingkat keyakinan dalam persen |
| `explain_ai.method` | Metode visualisasi |
| `explain_ai.heatmap_url` | URL Grad-CAM |

---

## 14. Build dan Production

### Build Frontend

```powershell
cd frontend
npm run build
npm run start
```

Frontend production secara default berjalan pada port `3000`.

### Build atau Lint

```powershell
npm run lint
npm run build
```

### Menjalankan Backend Tanpa Mode Debug

```powershell
$env:BATIKKU_MODE="production"
cd backend
pdm run start
```

Untuk deployment, gunakan WSGI server atau layanan cloud yang mendukung Flask. Jangan hanya menggunakan Flask development server untuk trafik publik.

---

## 15. Menjalankan Notebook Training

Install Jupyter:

```powershell
python -m pip install jupyter
python -m jupyter notebook
```

Notebook utama:

- `preprocessing.ipynb`
- `train.ipynb`

Urutan yang direkomendasikan:

1. Jalankan preprocessing
2. Pastikan struktur `data-split` tersedia
3. Jalankan training
4. Ambil model `.keras` terbaik
5. Tempatkan model ke folder backend

---

## 16. Troubleshooting

### PDM tidak dikenali

```powershell
python -m pip install --upgrade --user pdm
python -m pdm --version
```

### TensorFlow gagal dimuat

Periksa versi Python:

```powershell
python --version
```

Gunakan Python `3.12.x` agar sesuai dengan `pyproject.toml`.

### Frontend tidak dapat memanggil backend

Periksa:

1. Backend sudah berjalan pada port `5000`
2. `.env` frontend berisi `NEXT_PUBLIC_API_URL`
3. Server frontend sudah direstart setelah mengubah `.env`
4. Tidak ada firewall atau CORS yang memblokir request

### Model tidak ditemukan

Periksa file:

```text
backend/src/models/resnet/resnet50_best.keras
backend/src/models/mobilenet/mobilenet_v2_best.keras
```

### Grad-CAM tidak muncul

Periksa:

1. Model berhasil dimuat
2. Folder `backend/src/static/gradcam` dapat ditulis
3. `BATIKKU_BASE_URL` mengarah ke backend yang benar
4. Heatmap URL dapat dibuka langsung pada browser

### CORS error

Pastikan Flask-CORS aktif pada backend. Backend saat ini menggunakan `CORS(app)`.
