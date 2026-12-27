<div align="center">

# 🪷 Batikku

### Klasifikasi 20 Motif Batik Indonesia dengan Deep Learning

![Python](https://img.shields.io/badge/Python-3.12-3776AB?logo=python&logoColor=white)
![TensorFlow](https://img.shields.io/badge/TensorFlow-Keras-FF6F00?logo=tensorflow&logoColor=white)
![Flask](https://img.shields.io/badge/Flask-3.1-000000?logo=flask)
![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs)

![Kelas](https://img.shields.io/badge/Motif-20-8B4513)
![Model](https://img.shields.io/badge/Model-2-DAA520)
![Akurasi](https://img.shields.io/badge/Akurasi_Test-50%25-orange)

*Unggah foto batik, kenali motifnya, dan lihat bagian gambar yang diperhatikan model.*

</div>

---

## 📋 Daftar Isi

- [Tentang Proyek](#-tentang-proyek)
- [Fitur](#-fitur)
- [Alur Sistem](#-alur-sistem)
- [Dataset](#-dataset)
- [Model](#-model)
- [Hasil Eksperimen](#-hasil-eksperimen)
- [Instalasi](#-instalasi)
- [API](#-api)
- [Struktur Proyek](#-struktur-proyek)
- [Keterbatasan dan Pengembangan](#-keterbatasan-dan-pengembangan)

---

## 🎯 Tentang Proyek

**Batikku** adalah aplikasi web untuk mengenali motif batik dari sebuah gambar. Proyek UAP Machine Learning ini membandingkan **ResNet50** dan **MobileNetV2** dengan pendekatan *transfer learning*, masing-masing dalam tiga skenario pelatihan.

## ✨ Fitur

| Fitur | Keterangan |
|---|---|
| 📤 Unggah gambar | JPG, JPEG, atau PNG, maksimal 5 MB |
| 🧠 Pilihan model | MobileNetV2 (ringan) atau ResNet50 (lebih dalam) |
| 📊 Confidence | Tingkat keyakinan model dalam persen |
| 🔥 Grad-CAM | Heatmap area yang memengaruhi prediksi |

---

## 🔄 Alur Sistem

### Alur Penggunaan Web

```mermaid
flowchart TD
    A(["👤 Pengguna membuka Batikku"]) --> B["📤 Unggah gambar batik"]
    B --> C{"Format JPG/PNG<br/>dan maksimal 5 MB?"}
    C -- Tidak --> B
    C -- Ya --> D{"🧠 Pilih model"}
    D -- MobileNetV2 --> E["POST /api/mobilenet/predict"]
    D -- ResNet50 --> F["POST /api/resnet/predict"]
    E --> G["⚙️ Preprocessing 224 x 224"]
    F --> G
    G --> H["Prediksi Softmax 20 kelas"]
    H --> I["🔥 Buat heatmap Grad-CAM"]
    I --> J(["✅ Tampilkan motif, confidence, dan heatmap"])
```

### Alur Machine Learning

```mermaid
flowchart TD
    A[("📁 data-raw<br/>20 motif")] --> B["Verifikasi gambar<br/>2 file korup dipisahkan"]
    B --> C["Konversi RGB dan resize 224 x 224"]
    C --> D["Deduplikasi MD5<br/>25 duplikat dilewati"]
    D --> E["Split per kelas<br/>target 80 / 10 / 10"]
    E --> F["Train: 760"]
    E --> G["Validation: 86"]
    E --> H["Test: 110"]
    F --> I["Augmentasi<br/>total 3.800 gambar"]
    I --> J["Latih ResNet50 dan MobileNetV2<br/>skenario S1, S2, S3"]
    G --> J
    J --> K["📊 Evaluasi"]
    H --> K
    K --> L(["🚀 Model untuk web"])
```

---

## 🗂️ Dataset

| Item | Nilai |
|---|---:|
| Jumlah kelas | 20 |
| Data setelah dibersihkan | 956 gambar |
| Training / Validation / Test | 760 / 86 / 110 |
| Training setelah augmentasi | 3.800 |
| Ukuran gambar | 224 x 224 RGB |
| Random seed | 42 |

**Motif yang dikenali:**

| | | | |
|---|---|---|---|
| Bali | Betawi | Celup | Cendrawasih |
| Ceplok | Ciamis | Garutan | Gentongan |
| Kawung | Keraton | Lasem | Megamendung |
| Parang | Pekalongan | Priangan | Sekar |
| Sidoluhur | Sidomukti | Sogan | Tambal |

**Augmentasi** (4 variasi per gambar training): *horizontal flip*, rotasi positif 8°/12°/15°, rotasi negatif 8°/12°/15°, dan *color jitter* 0.92 - 1.08.

---

## 🏗️ Model

```mermaid
flowchart LR
    A["Input<br/>224 x 224 x 3"] --> B["Backbone<br/>pretrained ImageNet"]
    B --> C["Global Average<br/>Pooling"]
    C --> D["Dropout"]
    D --> E["Dense 20<br/>Softmax"]
```

| Aspek | ResNet50 | MobileNetV2 |
|---|---:|---:|
| Total parameter | 23.628.692 | 2.283.604 |
| Parameter trainable (model web) | 40.980 | 25.620 |
| Ukuran model | 90,14 MB | 8,71 MB |

### Skenario Pelatihan

```mermaid
flowchart TD
    A[("📁 Data train dan validation")] --> B["ResNet50 dan MobileNetV2<br/>pretrained ImageNet"]
    B --> S1
    B --> S2
    B --> S3

    subgraph S1["S1: Feature Extraction"]
        direction TB
        A1["Backbone frozen"] --> A2["Latih head<br/>LR 1e-3, dropout 0.30<br/>maks. 8 epoch"]
    end

    subgraph S2["S2: Regularized Head"]
        direction TB
        B1["Backbone frozen"] --> B2["Latih head + class weight<br/>LR 8e-4, dropout 0.45<br/>label smoothing 0.05<br/>maks. 10 epoch"]
    end

    subgraph S3["S3: Partial Fine-tuning"]
        direction TB
        C1["Latih head + class weight<br/>LR 1e-3, dropout 0.35<br/>label smoothing 0.05<br/>maks. 6 epoch"] --> C2["Buka sebagian backbone<br/>ResNet50: conv5_, LR 5e-5<br/>MobileNetV2: block_14_, LR 3e-5<br/>maks. 10 epoch"]
    end

    S1 --> E["📊 Evaluasi 6 model<br/>pada 110 data test"]
    S2 --> E
    S3 --> E
    E --> F(["🏆 Best model: MobileNetV2 S1"])
```

| Skenario | Backbone | Dropout | Label smoothing | Class weight | Epoch maksimum |
|---|---|---:|---:|:---:|---|
| S1 Feature Extraction | Frozen | 0.30 | 0.00 | ❌ | 8 |
| S2 Regularized Head | Frozen | 0.45 | 0.05 | ✅ | 10 |
| S3 Partial Fine-tuning | Sebagian dibuka | 0.35 | 0.05 | ✅ | 6 + 10 |

Semua skenario memakai optimizer AdamW, *categorical crossentropy*, batch size 32, dan *early stopping*.

---

## 📊 Hasil Eksperimen

> [!IMPORTANT]
> 🏆 **Best model: MobileNetV2 S1 (Feature Extraction)**, model ini yang dipakai di web.
> Test akurasi **50,00%**, Macro F1 **49,01%**, latensi **56,55 ms**, ukuran **8,71 MB**.

Evaluasi pada **110 gambar test**.

| Model | Skenario | Val. Akurasi | Test Akurasi | Macro F1 | Latensi |
|---|---|---:|---:|---:|---:|
| **MobileNetV2** 🏆 | **S1** | 41,86% | **50,00%** | **49,01%** | **56,55 ms** |
| MobileNetV2 | S2 | 39,53% | 48,18% | 47,03% | 93,08 ms |
| MobileNetV2 | S3 | 43,02% | 49,09% | 46,99% | 93,12 ms |
| ResNet50 | S1 | 43,02% | 49,09% | 47,12% | 275,63 ms |
| ResNet50 | S2 | 46,51% | 48,18% | 47,93% | 169,40 ms |
| ResNet50 | S3 | **48,84%** | 45,45% | 43,23% | 179,39 ms |

**MobileNetV2 S1** dipilih untuk web karena akurasi test dan macro F1-nya tertinggi, latensinya terendah, dan ukurannya kecil. Selisih akurasi antarskenario teratas hanya 1-2 gambar test, jadi keunggulannya belum meyakinkan secara statistik.

### Performa per Motif (MobileNetV2 S1)

| 💪 Paling dikenali | F1 | 🧩 Paling sulit | F1 |
|---|---:|---|---:|
| Megamendung | 85,71% | Priangan | 0,00% |
| Gentongan | 75,00% | Bali | 20,00% |
| Celup | 66,67% | Ciamis | 22,22% |
| Kawung | 66,67% | Sidoluhur | 22,22% |
| Keraton | 66,67% | Ceplok | 36,36% |

### 📈 Detail Setiap Skenario

> Pada confusion matrix, angka di **diagonal** adalah prediksi benar. Angka di luar diagonal adalah salah tebak.

#### MobileNetV2: S1 - Feature Extraction 🏆 BEST MODEL (dipakai di web)

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 7 | 41,86% | 2,3498 | 50,00% | 50,53% | 50,83% | 49,01% | 48,45% | 56,55 ms |

**Training Curve**

![Training curve MobileNetV2 S1](result/scenarios/mobilenet_v2/S1_feature_extraction/training_curve.png)

**Confusion Matrix**

![Confusion matrix MobileNetV2 S1](result/scenarios/mobilenet_v2/S1_feature_extraction/confusion_matrix.png)

**💡 Insight**

- Akurasi train naik sampai 89%, sedangkan validation tertahan di sekitar 38-42%. Ini tanda **overfitting**.
- Val loss terendah di epoch 4 (2,35), lalu naik sampai 2,50.
- 55 dari 110 gambar benar. Megamendung sempurna (6/6), Priangan gagal total (0/6).
- Model terlalu sering menebak Lasem (12 kali, padahal gambarnya hanya 5).
- **Alasan dipilih:** akurasi test dan macro F1 tertinggi, paling cepat, dan ukurannya kecil.

#### MobileNetV2: S2 - Regularized Head + Class Weight

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 6 | 39,53% | 2,3550 | 48,18% | 49,61% | 48,33% | 47,03% | 46,82% | 93,08 ms |

**Training Curve**

![Training curve MobileNetV2 S2](result/scenarios/mobilenet_v2/S2_reg_head_class_weight/training_curve.png)

**Confusion Matrix**

![Confusion matrix MobileNetV2 S2](result/scenarios/mobilenet_v2/S2_reg_head_class_weight/confusion_matrix.png)

**💡 Insight**

- Selisih akurasi train (77%) dan validation (40%) lebih kecil daripada S1, jadi regularisasi mengurangi overfitting.
- Val loss mendatar di sekitar 2,36-2,40 setelah epoch 3.
- 53 dari 110 benar. Betawi naik menjadi 5/6, tetapi Cendrawasih dan Ceplok hanya 1/6.
- Priangan tetap 0/6, sering tertukar dengan Sogan dan Pekalongan.

#### MobileNetV2: S3 - Partial Fine-tuning

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 11 | 43,02% | 2,3533 | 49,09% | 48,58% | 49,83% | 46,99% | 46,42% | 93,12 ms |

**Training Curve**

![Training curve MobileNetV2 S3](result/scenarios/mobilenet_v2/S3_partial_unfreeze_ft/training_curve.png)

**Confusion Matrix**

![Confusion matrix MobileNetV2 S3](result/scenarios/mobilenet_v2/S3_partial_unfreeze_ft/confusion_matrix.png)

**💡 Insight**

- Fine-tuning menaikkan akurasi train sampai 92%, tetapi validation tetap sekitar 41-43%.
- Val loss justru sedikit naik selama fine-tuning.
- 54 dari 110 benar. Sogan membaik (5/6), tetapi Ciamis dan Priangan 0/6.

#### ResNet50: S1 - Feature Extraction

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 4 | 43,02% | 2,4603 | 49,09% | 50,95% | 49,17% | 47,12% | 47,01% | 275,63 ms |

**Training Curve**

![Training curve ResNet50 S1](result/scenarios/resnet50/S1_feature_extraction/training_curve.png)

**Confusion Matrix**

![Confusion matrix ResNet50 S1](result/scenarios/resnet50/S1_feature_extraction/confusion_matrix.png)

**💡 Insight**

- Val loss naik sejak epoch 1 (2,46 ke 2,65) saat akurasi train naik sampai 87%, jadi overfitting muncul sangat cepat.
- 54 dari 110 benar. Kawung sempurna (5/5) dan Megamendung 6/6.
- Ciamis 0/6, sebagian tertukar dengan Betawi.

#### ResNet50: S2 - Regularized Head + Class Weight

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 5 | 46,51% | 2,4450 | 48,18% | 52,48% | 48,50% | 47,93% | 47,74% | 169,40 ms |

**Training Curve**

![Training curve ResNet50 S2](result/scenarios/resnet50/S2_reg_head_class_weight/training_curve.png)

**Confusion Matrix**

![Confusion matrix ResNet50 S2](result/scenarios/resnet50/S2_reg_head_class_weight/confusion_matrix.png)

**💡 Insight**

- Val loss terendah di epoch 2 (2,45), lalu naik sampai 2,60.
- 53 dari 110 benar, dengan macro precision tertinggi dari semua skenario (52,48%).
- Priangan 2/6, hasil terbaik untuk motif ini. Ceplok, Sekar, dan Gentongan masih lemah.

#### ResNet50: S3 - Partial Fine-tuning

| Epoch | Val. Akurasi Tertinggi | Val. Loss | Test Akurasi | Precision | Recall | Macro F1 | Weighted F1 | Latensi |
|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| 14 | 48,84% | 2,1497 | 45,45% | 43,53% | 45,67% | 43,23% | 43,32% | 179,39 ms |

**Training Curve**

![Training curve ResNet50 S3](result/scenarios/resnet50/S3_partial_unfreeze_ft/training_curve.png)

**Confusion Matrix**

![Confusion matrix ResNet50 S3](result/scenarios/resnet50/S3_partial_unfreeze_ft/confusion_matrix.png)

**💡 Insight**

- Akurasi train hampir 99%, sedangkan validation hanya sekitar 44-49%. **Overfitting paling parah.**
- Val loss turun selama fine-tuning (terbaik 2,15), tetapi hal itu tidak terbawa ke data test.
- Akurasi test terendah (50 dari 110). Gentongan 0/5, sering tertebak Lasem.

---

## 🚀 Instalasi

**Prasyarat:** Python 3.12, Node.js 20+, PDM, dan Git.

```bash
git clone https://github.com/MRamadhan000/MACHINE-LEARNING-UAP.git
cd MACHINE-LEARNING-UAP
```

Pastikan kedua model tersedia:

```text
backend/src/models/resnet/resnet50_best.keras
backend/src/models/mobilenet/mobilenet_v2_best.keras
```

### 1. Backend

```bash
cd backend
pdm install
pdm run dev
```

Isi `backend/.env`:

```env
BATIKKU_BASE_URL=http://localhost:5000
```

### 2. Frontend (terminal baru)

```bash
cd frontend
npm install
npm run dev
```

Isi `frontend/.env`:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000
```

Buka **http://localhost:3000** 🎉

---

## 🔌 API

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | `/` | Cek status server |
| POST | `/api/mobilenet/predict` | Prediksi dengan MobileNetV2 |
| POST | `/api/resnet/predict` | Prediksi dengan ResNet50 |

Kirim gambar sebagai `multipart/form-data` pada field `image`.

```bash
curl -X POST http://127.0.0.1:5000/api/mobilenet/predict -F "image=@batik.jpg"
```

Contoh bentuk response (nilainya ilustrasi):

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

---

## 📁 Struktur Proyek

```text
MACHINE-LEARNING-UAP/
├── backend/              # REST API Flask dan model
├── frontend/             # Web Next.js
├── data-raw/             # Data mentah
├── data-split/           # Train, validation, test
├── data-corrupt/         # File korup
├── result/               # Hasil eksperimen
├── preprocessing.ipynb
├── train.ipynb
└── readme.md
```

---

## 🔮 Keterbatasan dan Pengembangan

**Keterbatasan saat ini**

- Akurasi test 50%, jadi hasil prediksi perlu dianggap sebagai perkiraan.
- Backend memakai *rescaling* `/255`, sedangkan training memakai `preprocess_input`. Akurasi di web bisa lebih rendah daripada hasil eksperimen sampai keduanya disamakan.
- Model selalu memilih salah satu dari 20 motif, termasuk jika gambarnya bukan batik.

**Rencana pengembangan**

- [ ] Menambah data, terutama Kawung, Priangan, dan Ciamis
- [ ] Menambah variasi augmentasi (brightness, contrast, zoom, shear)
- [ ] Menggunakan validasi silang
- [ ] Memeriksa kemiripan gambar antar-split

---

<div align="center">

**Dibuat untuk melestarikan dan mengenalkan batik Indonesia 🇮🇩**

[Repository GitHub](https://github.com/MRamadhan000/MACHINE-LEARNING-UAP)

</div>