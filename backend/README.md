# 🧵 Batikku Backend API

Backend REST API untuk aplikasi **Batikku**, yaitu sistem klasifikasi 18 motif batik menggunakan arsitektur Deep Learning **ResNet** dan **MobileNet**.

Dibangun menggunakan Flask, TensorFlow/Keras, dan PDM sebagai Python Dependency Manager. Backend juga menerapkan **Explainable AI (XAI) menggunakan metode Grad-CAM** untuk memvisualisasikan area gambar yang berkontribusi terhadap hasil klasifikasi.

---

## 🚀 Tech Stack

- Python 3.12
- PDM
- Flask
- Flask-CORS
- TensorFlow / Keras
- NumPy
- Pillow
- Colorama
- python-dotenv
- Matplotlib (jika digunakan untuk visualisasi Grad-CAM)

---

## 📁 Project Structure

```text
backend/
│
├── src/
│   ├── __init__.py
│   ├── app.py
│   ├── config.py
│   │
│   ├── routes/
│   │   ├── __init__.py
│   │   ├── health.py
│   │   ├── resnet.py
│   │   └── mobilenet.py
│   │
│   ├── services/
│   │   ├── __init__.py
│   │   ├── model_loader.py
│   │   ├── image_service.py
│   │   ├── health_service.py
│   │   ├── resnet_service.py
│   │   └── mobilenet_service.py
│   │
│   ├── models/
│   │   ├── resnet/
│   │   │   └── model_resnet.keras
│   │   │
│   │   └── mobilenet/
│   │       └── model_mobilenet.keras
│   │
│   └── static/
│       └── gradcam/
│           └── (generated heatmap images)
│
├── .env
├── .env.example
├── .gitignore
├── pyproject.toml
├── pdm.lock
└── README.md
```

---

## ⚙️ Installation

### 1. Clone Repository

```bash
git clone <repository-url>
cd batikku-backend
```

### 2. Install PDM

```bash
pip install --user pdm
```

Cek instalasi:

```bash
pdm --version
```

### 3. Install Dependencies

```bash
pdm install
```

Jika ingin menambahkan dependency secara manual:

```bash
pdm add flask flask-cors tensorflow pillow numpy colorama python-dotenv matplotlib
```

### 4. Setup Model

Letakkan model `.keras` pada direktori berikut:

```text
src/models/
├── resnet/
│   └── model_resnet.keras
│
└── mobilenet/
    └── model_mobilenet.keras
```

Pastikan nama file model sesuai dengan konfigurasi pada `src/config.py`.

### 5. Konfigurasi Environment (.env)

Buat file `.env` di root folder backend, sejajar dengan `pyproject.toml`.

```env
# Backend Configuration
BATIKKU_BASE_URL=http://localhost:5000
```

Variabel environment:

| Variable | Description | Default |
|---|---|---|
| `BATIKKU_BASE_URL` | Base URL backend untuk akses hasil Grad-CAM | `http://localhost:5000` |

Contoh konfigurasi `.env.example`:

```env
BATIKKU_BASE_URL=http://localhost:5000
```

**Catatan:**
- File `.env` digunakan untuk konfigurasi lokal.
- Jangan mengunggah file `.env` ke repository publik.
- Gunakan `.env.example` sebagai template konfigurasi.
- Saat deployment, sesuaikan `BATIKKU_BASE_URL` dengan domain backend.

### 6. Konfigurasi Model

Atur konfigurasi model pada `src/config.py`:

- Model path ResNet dan MobileNet.
- Image size: 224 × 224.
- Preprocessing sesuai proses training masing-masing model.
- `CLASS_NAMES`: 18 nama motif batik sesuai urutan label training.
- `BASE_URL`: dibaca dari environment variable `BATIKKU_BASE_URL`.

**Catatan:** Pastikan preprocessing dan urutan kelas sama persis dengan proses training masing-masing model.

---

## ▶️ Running Application

Jalankan perintah dari direktori root backend.

### Development Mode

```bash
pdm run dev
```

Menjalankan Flask dengan debug mode dan auto-reload.

### Start Application

```bash
pdm run start
```

Menjalankan aplikasi menggunakan konfigurasi mode dari environment variable.

Untuk mengubah mode aplikasi melalui PowerShell:

```powershell
$env:BATIKKU_MODE="development"
pdm run start
```

Secara default, aplikasi menggunakan mode `development` jika `BATIKKU_MODE` belum diatur.

Server berjalan pada:

```text
http://127.0.0.1:5000
```

---

## 🔗 API Endpoints

Base URL:

```text
http://127.0.0.1:5000
```

| Method | Endpoint | Description |
|---|---|---|
| GET | `/` | Informasi API |
| GET | `/api/health/` | Health check server dan model |
| POST | `/api/resnet/predict` | Prediksi menggunakan ResNet |
| POST | `/api/mobilenet/predict` | Prediksi menggunakan MobileNet |

---

## 🩺 Health Check

Digunakan untuk mengetahui apakah server dan kedua model siap digunakan.

### CURL

```bash
curl -X GET http://127.0.0.1:5000/api/health/
```

### Success Response

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "server": "running",
    "models": {
      "resnet": {
        "status": "ready",
        "loaded": true
      },
      "mobilenet": {
        "status": "ready",
        "loaded": true
      }
    }
  }
}
```

### Health Status

| Status | Description |
|---|---|
| healthy | Server dan kedua model siap |
| degraded | Server berjalan tetapi ada model bermasalah |
| Unreachable | Server tidak dapat diakses |

---

## 🧠 ResNet Prediction

Endpoint untuk melakukan klasifikasi motif batik menggunakan model ResNet.

### CURL

```bash
curl -X POST http://127.0.0.1:5000/api/resnet/predict \
  -F "image=@batik.jpg"
```

### Response

```json
{
  "success": true,
  "data": {
    "model": "ResNet",
    "prediction": "Batik Kawung",
    "confidence": 98.45,
    "explain_ai": {
      "method": "Grad-CAM",
      "heatmap_url": "http://localhost:5000/static/gradcam/batik_gradcam.png"
    }
  }
}
```

### Response Description

| Field | Description |
|---|---|
| `model` | Nama model yang digunakan |
| `prediction` | Hasil klasifikasi motif batik |
| `confidence` | Tingkat confidence prediksi dalam persen |
| `explain_ai.method` | Metode Explainable AI yang digunakan |
| `explain_ai.heatmap_url` | URL visualisasi Grad-CAM |

---

## 📱 MobileNet Prediction

Endpoint untuk melakukan klasifikasi motif batik menggunakan model MobileNet.

### CURL

```bash
curl -X POST http://127.0.0.1:5000/api/mobilenet/predict \
  -F "image=@batik.jpg"
```

### Response

```json
{
  "success": true,
  "data": {
    "model": "MobileNet",
    "prediction": "Batik Parang",
    "confidence": 97.82,
    "explain_ai": {
      "method": "Grad-CAM",
      "heatmap_url": "http://localhost:5000/static/gradcam/batik_gradcam.png"
    }
  }
}
```

### Response Description

| Field | Description |
|---|---|
| `model` | Nama model yang digunakan |
| `prediction` | Hasil klasifikasi motif batik |
| `confidence` | Tingkat confidence prediksi dalam persen |
| `explain_ai.method` | Metode Explainable AI yang digunakan |
| `explain_ai.heatmap_url` | URL visualisasi Grad-CAM |

---

## 🔍 Explainable AI (XAI) - Grad-CAM

Batikku menerapkan Explainable Artificial Intelligence (XAI) menggunakan metode **Gradient-weighted Class Activation Mapping (Grad-CAM)**.

Grad-CAM digunakan untuk menghasilkan visualisasi heatmap yang menunjukkan area pada citra batik yang berkontribusi terhadap prediksi model.

### Cara Kerja

1. Gambar batik diunggah oleh pengguna.
2. Gambar diproses sesuai preprocessing model.
3. Model ResNet atau MobileNet melakukan klasifikasi.
4. Grad-CAM menghitung gradien terhadap feature map pada layer konvolusi.
5. Gradien digunakan untuk menghasilkan heatmap.
6. Heatmap digabungkan dengan gambar asli menjadi visualisasi overlay.
7. Hasil visualisasi disimpan dan URL-nya dikembalikan melalui API.

### Output Grad-CAM

File hasil visualisasi disimpan pada:

```text
src/static/gradcam/
```

Contoh URL:

```text
http://localhost:5000/static/gradcam/batik_gradcam.png
```

Visualisasi Grad-CAM dapat digunakan oleh frontend untuk menampilkan area gambar yang menjadi perhatian model saat melakukan klasifikasi.

**Catatan:** Grad-CAM merupakan visualisasi kontribusi fitur terhadap prediksi model, bukan penjelasan kausal atau jaminan bahwa model memahami motif batik seperti manusia.

---

## 🧪 API Testing

Pastikan server sudah berjalan sebelum melakukan pengujian.

### 1. Health Check

```bash
curl http://127.0.0.1:5000/api/health/
```

### 2. ResNet

```bash
curl -X POST http://127.0.0.1:5000/api/resnet/predict \
  -F "image=@batik.jpg"
```

### 3. MobileNet

```bash
curl -X POST http://127.0.0.1:5000/api/mobilenet/predict \
  -F "image=@batik.jpg"
```

**Penting:**
- Ganti `batik.jpg` dengan gambar batik yang ingin diuji.
- Pastikan file gambar berada di direktori terminal aktif atau gunakan path lengkap.
- Format request menggunakan `multipart/form-data`.
- Field upload harus bernama `image`.
- Pastikan URL Grad-CAM dapat diakses melalui browser.

---

## 📦 PDM Commands

| Command | Description |
|---|---|
| `pdm init` | Inisialisasi project |
| `pdm add package` | Menambahkan dependency |
| `pdm remove package` | Menghapus dependency |
| `pdm install` | Install dependency |
| `pdm lock` | Membuat lock file |
| `pdm list` | Melihat dependency |
| `pdm run dev` | Menjalankan development server |
| `pdm run start` | Menjalankan aplikasi |

---

---

## 👨‍💻 Developer

**Batikku - Batik Classification System**

Deep Learning Based Batik Motif Classification using ResNet and MobileNet with Explainable AI (Grad-CAM).