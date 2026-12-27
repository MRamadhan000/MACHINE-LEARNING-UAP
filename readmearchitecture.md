# Arsitektur dan Konfigurasi Model Batikku

Dokumen ini menjelaskan arsitektur, parameter, pipeline preprocessing, strategi transfer learning, dan skenario pelatihan yang digunakan pada aplikasi Batikku.

---

## Gambaran Umum

Batikku menggunakan pendekatan **Transfer Learning** dengan dua model CNN:

| Model | Backbone | Input | Jumlah Kelas | Output |
|---|---|---|---:|---|
| ResNet50 | ResNet50 pretrained ImageNet | 224 x 224 x 3 | 20 | Softmax |
| MobileNetV2 | MobileNetV2 pretrained ImageNet | 224 x 224 x 3 | 20 | Softmax |

Lapisan klasifikasi akhir dibuat dari:

```text
Input Gambar (224 x 224 x 3)
        |
Preprocessing
        |
Backbone CNN
Weights: ImageNet
Top classifier: Tidak digunakan
        |
Global Average Pooling 2D
        |
Dropout
        |
Dense 20 neuron
        |
Softmax
        |
Motif batik dan confidence
```

---

## Konfigurasi Umum

Konfigurasi yang sama digunakan pada notebook pelatihan kedua model:

| Parameter | Nilai |
|---|---:|
| Ukuran gambar | 224 x 224 |
| Channel | 3 RGB |
| Batch size | 32 |
| Random seed | 42 |
| Loss | Categorical Crossentropy |
| Optimizer | AdamW |
| Weight decay | 1e-4 |
| Metric | Accuracy |
| Framework | TensorFlow / Keras |

Dataset dibaca melalui pipeline `tf.data` dan dibagi menjadi:

- Training
- Validation
- Test

Urutan train dibaca secara acak dengan seed yang ditentukan. Validation dan test tidak diacak.

---

## Urutan Kelas

Model menghasilkan 20 probabilitas Softmax sesuai urutan berikut:

1. batik-bali
2. batik-betawi
3. batik-celup
4. batik-cendrawasih
5. batik-ceplok
6. batik-ciamis
7. batik-garutan
8. batik-gentongan
9. batik-kawung
10. batik-keraton
11. batik-lasem
12. batik-megamendung
13. batik-parang
14. batik-pekalongan
15. batik-priangan
16. batik-sekar
17. batik-sidoluhur
18. batik-sidomukti
19. batik-sogan
20. batik-tambal

Urutan kelas harus sama antara data training, backend, dan proses evaluasi.

---

# Arsitektur ResNet50

## Deskripsi

ResNet50 adalah jaringan residual dengan 50 lapisan yang menggunakan shortcut connection untuk membantu aliran gradient pada jaringan yang dalam.

Konfigurasi model:

```text
Input
224 x 224 x 3
        |
ResNet50
include_top = False
weights = ImageNet
base.trainable = False
        |
GlobalAveragePooling2D
        |
Dropout
        |
Dense(20, activation="softmax")
```

## Parameter Model

Berikut parameter model ResNet50 hasil pemuatan pada backend:

| Komponen | Nilai |
|---|---:|
| Total parameter | 23.628.692 |
| Trainable parameter | 40.980 |
| Non-trainable parameter | 23.587.712 |
| Ukuran model perkiraan | 90.14 MB |
| Output classifier | 20 kelas |

Pada eksperimen terbaik yang termuat sebagai model produksi, backbone ResNet50 bersifat frozen dan head classifier adalah bagian utama yang dilatih.

## Preprocessing Training

Notebook pelatihan menggunakan preprocessing khusus ResNet50:

```python
from tensorflow.keras.applications.resnet50 import preprocess_input

image = tf.image.resize(image, (224, 224))
image = preprocess_input(tf.cast(image, tf.float32))
```

Preprocessing ResNet50 dilakukan dengan konversi dan centering kanal warna sesuai implementasi aplikasi pretrained ImageNet.

---

# Arsitektur MobileNetV2

## Deskripsi

MobileNetV2 adalah arsitektur CNN ringan yang menggunakan:

- Depthwise separable convolution
- Linear bottleneck
- Inverted residual block
- ReLU6

Konfigurasi model:

```text
Input
224 x 224 x 3
        |
MobileNetV2
include_top = False
weights = ImageNet
base.trainable = False
        |
GlobalAveragePooling2D
        |
Dropout
        |
Dense(20, activation="softmax")
```

## Parameter Model

Berikut parameter model MobileNetV2 hasil pemuatan pada backend:

| Komponen | Nilai |
|---|---:|
| Total parameter | 2.283.604 |
| Trainable parameter | 25.620 |
| Non-trainable parameter | 2.257.984 |
| Ukuran model perkiraan | 8.71 MB |
| Output classifier | 20 kelas |

MobileNetV2 memiliki jumlah parameter sekitar sepuluh kali lebih sedikit daripada ResNet50, sehingga lebih efisien untuk inference dan deployment.

## Preprocessing Training

Notebook pelatihan menggunakan preprocessing khusus MobileNetV2:

```python
from tensorflow.keras.applications.mobilenet_v2 import preprocess_input

image = tf.image.resize(image, (224, 224))
image = preprocess_input(tf.cast(image, tf.float32))
```

Pada implementasi pretrained MobileNetV2, nilai piksel diproses ke rentang yang sesuai dengan jaringan yang dilatih pada ImageNet.

---

# Head Classifier

Kedua model menggunakan classifier yang sama:

```python
x = layers.GlobalAveragePooling2D()(base.output)
x = layers.Dropout(dropout_rate)(x)
outputs = layers.Dense(num_classes, activation="softmax")(x)
```

| Lapisan | ResNet50 | MobileNetV2 |
|---|---:|---:|
| Input backbone | 224 x 224 x 3 | 224 x 224 x 3 |
| Output pooling | 2048 nilai | 1280 nilai |
| Dense | 20 neuron | 20 neuron |
| Parameter Dense | 40.980 | 25.620 |
| Activation | Softmax | Softmax |

Parameter Dense dihitung dari:

```text
Parameter = (jumlah input pooling x jumlah kelas) + jumlah bias
```

---

# Skenario Pelatihan

Terdapat tiga skenario eksperimen untuk setiap model.

## Ringkasan Skenario

| Skenario | Backbone | Label Smoothing | Class Weight | Head Epoch | Fine-tune Epoch |
|---|---|---:|---|---:|---:|
| S1 - Feature Extraction | Frozen | 0.00 | Tidak | 8 | 0 |
| S2 - Regularized Head | Frozen | 0.05 | Ya | 10 | 0 |
| S3 - Partial Fine-tuning | Sebagian terbuka | 0.05 | Ya | 6 | 10 |

---

## S1 - Feature Extraction

Pada skenario ini, seluruh backbone dibekukan dan hanya classifier baru yang dilatih.

```text
ResNet50 / MobileNetV2
        |
Backbone frozen
        |
Global Average Pooling
        |
Dropout
        |
Dense 20 Softmax
```

| Konfigurasi | Nilai |
|---|---:|
| Backbone trainable | Tidak |
| Learning rate head | 1e-3 |
| Dropout | 0.30 |
| Label smoothing | 0.00 |
| Class weight | Tidak |
| Epoch head | Maksimum 8 |
| Fine-tuning | Tidak |
| Early stopping patience | 3 |

**Tujuan:** Menggunakan fitur pretrained secara langsung dan menghindari perubahan bobot backbone.

**Hasil:** MobileNetV2 S1 menjadi model dengan akurasi test terbaik dan latensi terendah.

---

## S2 - Regularized Head + Class Weight

Pada skenario ini, backbone tetap dibekukan, tetapi head menggunakan konfigurasi yang lebih regular dan class weight.

| Konfigurasi | Nilai |
|---|---:|
| Backbone trainable | Tidak |
| Learning rate head | 8e-4 |
| Dropout | 0.45 |
| Label smoothing | 0.05 |
| Class weight | Ya |
| Epoch head | Maksimum 10 |
| Fine-tuning | Tidak |
| Early stopping patience | 3 |

**Tujuan:** Mengurangi ketidakseimbangan kelas dan memberikan regularisasi pada head.

**Class weight dihitung sebagai:**

```text
weight_kelas = jumlah_training / (jumlah_kelas x jumlah_sampel_kelas)
```

Class weight hanya digunakan ketika rasio ketidakseimbangan dataset lebih besar dari 1.3.

---

## S3 - Partial Unfreeze Fine-tuning

Pada skenario ini, classifier dilatih terlebih dahulu, kemudian sebagian lapisan backbone dibuka untuk fine-tuning.

### Tahap 1 - Training Head

| Konfigurasi | Nilai |
|---|---:|
| Learning rate head | 1e-3 |
| Dropout | 0.35 |
| Label smoothing | 0.05 |
| Class weight | Ya |
| Epoch head | Maksimum 6 |

### Tahap 2 - Fine-tuning

| Konfigurasi ResNet50 | Nilai |
|---|---:|
| Prefix lapisan dibuka | `conv5_` |
| Learning rate fine-tuning | 5e-5 |
| Epoch fine-tuning | Maksimum 10 |

| Konfigurasi MobileNetV2 | Nilai |
|---|---:|
| Prefix lapisan dibuka | `block_14_` |
| Learning rate fine-tuning | 3e-5 |
| Epoch fine-tuning | Maksimum 10 |

Fine-tuning menggunakan:

- Learning rate lebih kecil
- AdamW weight decay 1e-4
- Label smoothing 0.05
- Class weight
- EarlyStopping patience 4
- ReduceLROnPlateau
- Faktor learning rate 0.5
- Patience scheduler 2
- Learning rate minimum 1e-6
- BatchNormalization tetap frozen

**Tujuan:** Menyesuaikan fitur high-level backbone terhadap pola motif batik tanpa melakukan full fine-tuning.

---

# Callback dan Penghentian Pelatihan

## EarlyStopping Head

```text
Monitor: val_loss
Patience: 3 epoch
Restore best weights: Ya
```

## EarlyStopping Fine-tuning

```text
Monitor: val_loss
Patience: 4 epoch
Restore best weights: Ya
```

## ReduceLROnPlateau

Digunakan pada tahap fine-tuning:

```text
Monitor: val_loss
Factor: 0.5
Patience: 2 epoch
Minimum learning rate: 1e-6
```

---

# Augmentasi dan Penyiapan Data

Notebook menggunakan folder `data-train-mix` jika tersedia, yang berisi:

- `non-aug`
- `aug`

Jika folder tersebut tidak tersedia, notebook menggunakan `data-train`.

Pipeline gambar pada notebook:

1. Membaca file gambar
2. Mendecode sebagai RGB
3. Mengubah ukuran menjadi 224 x 224
4. Melakukan preprocessing khusus model
5. Mengubah label menjadi one-hot
6. Membagi dalam batch berukuran 32
7. Menggunakan shuffle pada training dataset

Belum ada augmentasi runtime seperti flip, rotation, zoom, atau brightness dalam pipeline notebook. Jika folder `aug` memang berisi gambar yang telah diaugmentasi sebelum pelatihan, augmentasi tersebut berasal dari hasil preprocessing dataset, bukan dari lapisan augmentation Keras saat training.

---

# Pipeline Backend

## Konfigurasi Model Backend

Backend memuat model berikut:

```text
backend/src/models/resnet/resnet50_best.keras
backend/src/models/mobilenet/mobilenet_v2_best.keras
```

Konfigurasi backend:

| Parameter | Nilai |
|---|---:|
| Ukuran input | 224 x 224 |
| Format prediksi | Probabilitas Softmax |
| Output | 20 kelas |
| Framework API | Flask |
| Batas ukuran upload | 10 MB |

## Alur Prediksi

```text
Upload gambar
        |
Validasi file
        |
Resize 224 x 224
        |
Konversi RGB
        |
Rescaling /255
        |
Tambah batch dimension
        |
Model.predict()
        |
Argmax indeks prediksi
        |
Nama kelas dan confidence
        |
Grad-CAM
```

## Catatan Konsistensi Preprocessing

Notebook pelatihan menggunakan preprocessing khusus:

- `resnet50.preprocess_input`
- `mobilenet_v2.preprocess_input`

Sedangkan backend saat ini dikonfigurasi sebagai `"rescale"` dan membagi setiap nilai piksel dengan 255, yaitu rentang `[0, 1]`.

Perbedaan ini perlu dicatat sebelum deployment. Untuk hasil prediksi yang konsisten dengan model pelatihan, preprocessing backend sebaiknya disesuaikan persis dengan preprocessing notebook untuk masing-masing model.

---

# Grad-CAM

Grad-CAM digunakan untuk menghasilkan visualisasi Explainable AI.

## Cara Kerja

1. Mengambil output dari lapisan Conv2D terakhir.
2. Menghitung gradient prediksi kelas target terhadap feature map.
3. Merata-ratakan gradient menjadi bobot setiap channel.
4. Menggabungkan feature map dengan bobot tersebut.
5. Menggunakan ReLU agar hanya bagian positif yang dipertahankan.
6. Normalisasi heatmap ke rentang 0-255.
7. Mengubah heatmap menjadi warna dan menggabungkannya dengan gambar asli.

## Output Grad-CAM

Heatmap disimpan pada:

```text
backend/src/static/gradcam/
```

API mengembalikan URL gambar hasil overlay sebagai bagian dari `explain_ai.heatmap_url`.

---

# Ringkasan Perbandingan Arsitektur

| Aspek | ResNet50 | MobileNetV2 |
|---|---|---|
| Jumlah total parameter | 23.628.692 | 2.283.604 |
| Parameter trainable pada model backend | 40.980 | 25.620 |
| Ukuran perkiraan | 90.14 MB | 8.71 MB |
| Keunggulan | Fitur residual lebih dalam | Lebih ringan dan cepat |
| Latensi terbaik | 169.40 ms pada S2 | 56.55 ms pada S1 |
| Akurasi test terbaik | 49.09% pada S1 | 50.00% pada S1 |
| Macro F1 terbaik | 47.93% pada S2 | 49.01% pada S1 |
| Cocok untuk | Akurasi dan analisis fitur | Deployment dan inference cepat |

Model deployment yang paling seimbang berdasarkan hasil eksperimen adalah **MobileNetV2 S1 Feature Extraction** karena memiliki akurasi test terbaik, macro F1 terbaik, dan latensi terendah.

---

# Sumber Konfigurasi

- Notebook pelatihan: `train.ipynb`
- Notebook preprocessing: `preprocessing.ipynb`
- Konfigurasi backend: `backend/src/config.py`
- Preprocessing backend: `backend/src/services/image_service.py`
- Inference ResNet: `backend/src/services/resnet_service.py`
- Inference MobileNet: `backend/src/services/mobilenet_service.py`
- Hasil eksperimen: `result/scenarios/`
