# Dataset Batikku

Dokumen ini menjelaskan sumber, struktur, preprocessing, deduplikasi, pembagian, augmentasi, dan distribusi dataset yang digunakan untuk melatih model klasifikasi motif batik.

---

## Ringkasan Dataset

| Item | Nilai |
|---|---:|
| Jumlah kelas | 20 |
| Jumlah data split bersih | 956 |
| Data training | 760 |
| Data validation | 86 |
| Data test | 110 |
| Rasio split | 80% training / 10% validation / 10% test |
| Ukuran gambar hasil preprocessing | 224 x 224 piksel |
| Format hasil preprocessing | PNG RGB |
| Citra duplikat terdeteksi | 25 |
| Citra korup terdeteksi | 2 |
| Random seed | 42 |

Dataset dibaca dari folder `data-raw`, diproses melalui `preprocessing.ipynb`, lalu disimpan pada `data-split`.

---

## Struktur Folder

```text
uap-machine-learning/
├── data-raw/
│   ├── batik-bali/
│   ├── batik-betawi/
│   ├── batik-celup/
│   ├── batik-cendrawasih/
│   ├── batik-ceplok/
│   ├── batik-ciamis/
│   ├── batik-garutan/
│   ├── batik-gentongan/
│   ├── batik-kawung/
│   ├── batik-keraton/
│   ├── batik-lasem/
│   ├── batik-megamendung/
│   ├── batik-parang/
│   ├── batik-pekalongan/
│   ├── batik-priangan/
│   ├── batik-sekar/
│   ├── batik-sidoluhur/
│   ├── batik-sidomukti/
│   ├── batik-sogan/
│   └── batik-tambal/
├── data-corrupt/
├── data-split/
│   ├── data-train/
│   ├── data-val/
│   ├── data-test/
│   ├── data-train-mix/
│   └── split_manifest.json
├── preprocessing.ipynb
└── train.ipynb
```

---

## Daftar Kelas

Dataset memiliki 20 kelas motif batik:

| ID | Nama Folder | Nama Motif |
|---:|---|---|
| 1 | `batik-bali` | Batik Bali |
| 2 | `batik-betawi` | Batik Betawi |
| 3 | `batik-celup` | Batik Celup |
| 4 | `batik-cendrawasih` | Batik Cendrawasih |
| 5 | `batik-ceplok` | Batik Ceplok |
| 6 | `batik-ciamis` | Batik Ciamis |
| 7 | `batik-garutan` | Batik Garutan |
| 8 | `batik-gentongan` | Batik Gentongan |
| 9 | `batik-kawung` | Batik Kawung |
| 10 | `batik-keraton` | Batik Keraton |
| 11 | `batik-lasem` | Batik Lasem |
| 12 | `batik-megamendung` | Batik Megamendung |
| 13 | `batik-parang` | Batik Parang |
| 14 | `batik-pekalongan` | Batik Pekalongan |
| 15 | `batik-priangan` | Batik Priangan |
| 16 | `batik-sekar` | Batik Sekar |
| 17 | `batik-sidoluhur` | Batik Sidoluhur |
| 18 | `batik-sidomukti` | Batik Sidomukti |
| 19 | `batik-sogan` | Batik Sogan |
| 20 | `batik-tambal` | Batik Tambal |

---

## Pembagian Dataset

Setiap kelas dibagi secara terpisah menggunakan pembagian stratified:

| Pembagian | Rasio | Jumlah Gambar | Tujuan |
|---|---:|---:|---|
| Training | 80% | 760 | Melatih bobot model |
| Validation | 10% | 86 | Memilih epoch dan mengawasi overfitting |
| Test | 10% | 110 | Mengukur performa akhir |

Pembagian menggunakan:

```text
SPLIT_RATIOS = (0.8, 0.1, 0.1)
SEED = 42
```

Item setiap kelas diacak dengan `random.seed(42)` sebelum dibagi ke dalam bucket train, validation, dan test.

Jumlah total data split adalah:

```text
760 + 86 + 110 = 956 gambar
```

---

## Distribusi Per Kelas

| Motif | Training | Validation | Test | Total |
|---|---:|---:|---:|---:|
| Batik Bali | 40 | 5 | 5 | 50 |
| Batik Betawi | 39 | 4 | 6 | 49 |
| Batik Celup | 40 | 5 | 5 | 50 |
| Batik Cendrawasih | 39 | 4 | 6 | 49 |
| Batik Ceplok | 38 | 4 | 6 | 48 |
| Batik Ciamis | 39 | 4 | 6 | 49 |
| Batik Garutan | 38 | 4 | 6 | 48 |
| Batik Gentongan | 40 | 5 | 5 | 50 |
| Batik Kawung | 30 | 3 | 5 | 38 |
| Batik Keraton | 40 | 5 | 5 | 50 |
| Batik Lasem | 40 | 5 | 5 | 50 |
| Batik Megamendung | 36 | 4 | 6 | 46 |
| Batik Parang | 37 | 4 | 6 | 47 |
| Batik Pekalongan | 38 | 4 | 6 | 48 |
| Batik Priangan | 37 | 4 | 6 | 47 |
| Batik Sekar | 35 | 4 | 5 | 44 |
| Batik Sidoluhur | 40 | 5 | 5 | 50 |
| Batik Sidomukti | 35 | 4 | 5 | 44 |
| Batik Sogan | 39 | 4 | 6 | 49 |
| Batik Tambal | 40 | 5 | 5 | 50 |
| **Total** | **760** | **86** | **110** | **956** |

### Analisis Distribusi

- Rata-rata data training per kelas adalah sekitar 38 gambar.
- Selisih jumlah training terbesar adalah dari 30 hingga 40 gambar.
- Kelas dengan jumlah training paling sedikit adalah Batik Kawung, yaitu 30 gambar.
- Dataset relatif cukup seimbang untuk klasifikasi multikelas.
- Rasio ketidakseimbangan training dihitung sebagai jumlah kelas terbanyak dibagi jumlah kelas paling sedikit.

Pada konfigurasi training, rasio ketidakseimbangan digunakan untuk menentukan apakah class weight otomatis perlu diterapkan:

```text
class_weight diaktifkan jika rasio ketidakseimbangan > 1.3
```

---

## Validasi dan Pembersihan Dataset

Tahap preprocessing melakukan tiga proses penting:

1. Verifikasi file gambar
2. Konversi gambar menjadi RGB
3. Deduplikasi menggunakan MD5

### Deteksi Gambar Korup

Notebook mencoba membuka dan memverifikasi setiap file menggunakan PIL.

Format yang didukung:

- `.jpg`
- `.jpeg`
- `.png`
- `.webp`
- `.bmp`

Gambar yang gagal dibaca dipindahkan ke:

```text
data-corrupt/
```

Nama file korup diberi prefix:

```text
corrupt_<nama-kelas>_<nama-file>
```

Pada hasil preprocessing, sebanyak **2 gambar korup** ditemukan.

### Deduplikasi MD5

Setiap file dihitung hash MD5-nya.

- Hash baru disimpan sebagai data unik
- Hash yang pernah muncul dilewati sebagai duplikat
- Deduplikasi dilakukan secara global sebelum split

Hal ini mencegah citra duplikat muncul pada split training dan test secara bersamaan.

Pada hasil preprocessing, sebanyak **25 duplikat** terdeteksi.

---

## Preprocessing Gambar

Setiap gambar yang valid diproses menjadi:

| Parameter | Nilai |
|---|---:|
| Ukuran | 224 x 224 |
| Warna | RGB |
| Resize method | Lanczos |
| Orientasi | Mengikuti EXIF |
| Format hasil | PNG |
| Letterbox | Tidak aktif |

Konfigurasi preprocessing:

```python
IMG_SIZE = (224, 224)
USE_LETTERBOX = False
```

Karena letterbox tidak aktif, gambar langsung diubah ukurannya menjadi 224 x 224.

### EXIF dan Transparansi

Pada preprocessing awal:

- Orientasi EXIF diterapkan menggunakan `ImageOps.exif_transpose`
- Gambar RGBA atau gambar dengan transparansi dikonversi menjadi RGB
- Kanal dengan latar transparan digabungkan dengan latar putih

### Nama File Hasil Split

Setiap gambar disimpan dalam format:

```text
<nama-kelas>_<10-digit-md5>_<index>.png
```

Contoh:

```text
batik-kawung_ab12cd34ef_0001.png
```

---

# Augmentasi Training

Data training asli berjumlah 760 gambar dan tidak diubah dalam pembagian awal.

Notebook membuat empat variasi augmentasi untuk setiap gambar training:

| Jenis | Konfigurasi |
|---|---|
| Horizontal flip | Membalik gambar secara horizontal |
| Rotasi positif | Rotasi acak 8°, 12°, atau 15° |
| Rotasi negatif | Rotasi acak -8°, -12°, atau -15° |
| Color jitter | Saturation/color factor acak 0.92 - 1.08 |

Jarak rotasi diisi dengan latar putih:

```python
fillcolor=(255, 255, 255)
```

## Hasil Augmentasi

| Jenis Data Training | Jumlah |
|---|---:|
| Training asli | 760 |
| Variasi augmentasi | 3040 |
| Total training mix | 3800 |
| Rasio augmentasi | 1 : 4 |

Total training setelah augmentasi dihitung sebagai:

```text
760 + 3040 = 3800 gambar
```

Selain itu, setiap kelas memiliki kombinasi gambar asli dan empat hasil augmentasi.

---

# Struktur Data Training Mix

Data training dengan augmentasi dipisahkan menjadi dua folder:

```text
data-split/data-train-mix/
├── non-aug/
└── aug/
```

## Folder non-aug

Berisi 760 gambar training asli hasil split.

## Folder aug

Berisi 3040 gambar hasil augmentasi.

Notebook training menggunakan kedua folder jika keduanya tersedia:

```python
train_roots = [
    TRAIN_MIX_DIR / "non-aug",
    TRAIN_MIX_DIR / "aug",
]
```

Pada pelatihan model:

- Gambar training diacak menggunakan seed 42
- Validation tidak diacak
- Test tidak diacak
- Gambar dimuat dalam batch berukuran 32

---

# Preprocessing untuk Training Model

Setelah resize dan split, notebook melakukan preprocessing khusus sesuai backbone.

## ResNet50

```python
from tensorflow.keras.applications.resnet50 import preprocess_input

image = tf.image.resize(image, (224, 224))
image = preprocess_input(tf.cast(image, tf.float32))
```

## MobileNetV2

```python
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

image = tf.image.resize(image, (224, 224))
image = preprocess_input(tf.cast(image, tf.float32))
```

Format data akhir training adalah tensor:

```text
(batch_size, 224, 224, 3)
```

Pada label:

- Label dikonversi menjadi one-hot encoding
- Jumlah label sesuai 20 kelas
- Batch size sebesar 32

---

# Manifest Dataset

Metadata pembagian dataset disimpan pada:

```text
data-split/split_manifest.json
```

Isi manifest mencakup:

- Jumlah setiap kelas pada train
- Jumlah setiap kelas pada validation
- Jumlah setiap kelas pada test
- Jumlah file korup
- Jumlah duplikat

Contoh struktur:

```json
{
  "splits": {
    "data-train": {},
    "data-val": {},
    "data-test": {}
  },
  "corrupt_count": 2,
  "duplicate_count": 25
}
```

---

# Rangkuman Alur Data

```text
data-raw
    |
Verifikasi format dan integritas
    |
Deteksi gambar korup
    |
Konversi RGB dan resize 224 x 224
    |
Deduplikasi MD5
    |
Pembagian stratified 80/10/10
    |
data-train / data-val / data-test
    |
Augmentasi data training
    |
data-train-mix / non-aug / aug
    |
Preprocessing ResNet50 atau MobileNetV2
    |
Training model
```

---

# Potensi Peningkatan Dataset

Berdasarkan distribusi dan performa eksperimen, beberapa peningkatan yang dapat dilakukan adalah:

1. Menambah citra Batik Kawung karena memiliki data training paling sedikit
2. Menambah variasi pencahayaan dan sudut pengambilan
3. Menambah citra untuk kelas Ciamis dan Priangan
4. Memastikan tidak ada kemiripan visual antar-split
5. Menambahkan lebih banyak data untuk mengurangi kesalahan pada kelas serupa
6. Menggunakan augmentasi yang lebih beragam, seperti brightness, contrast, shear, dan zoom
7. Menggunakan validasi silang untuk evaluasi yang lebih stabil

---

# Sumber Dataset dan Script

- Data mentah: `data-raw/`
- File korup: `data-corrupt/`
- Data split: `data-split/`
- Manifest: `data-split/split_manifest.json`
- Preprocessing: `preprocessing.ipynb`
- Training: `train.ipynb`
