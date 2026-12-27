# Ringkasan Hasil Eksperimen Model Batik

Dokumen ini merangkum hasil evaluasi dari tiga skenario eksperimen untuk model ResNet50 dan MobileNetV2. Sumber data utama berasal dari:

- `classification_report.csv`
- `confusion_matrix.csv`
- `metrics.json`
- `training_curve.png`
- `confusion_matrix.png`

Semua evaluasi dilakukan pada 110 gambar data test yang terdiri dari 20 kelas motif batik.

---

## Ringkasan Cepat

| Model | Skenario | Epoch | Akurasi Validasi Terbaik | Akurasi Test | Macro Precision | Macro Recall | Macro F1 | Weighted F1 | Latensi |
|---|---|---:|---:|---:|---:|---:|---:|---:|---:|
| ResNet50 | S1 - Feature Extraction | 4 | 43.02% | 49.09% | 50.95% | 49.17% | 47.12% | 47.01% | 275.63 ms |
| ResNet50 | S2 - Regularized Head + Class Weight | 5 | 46.51% | 48.18% | 52.48% | 48.50% | 47.93% | 47.74% | 169.40 ms |
| ResNet50 | S3 - Partial Unfreeze Fine-tuning | 14 | 48.84% | 45.45% | 43.53% | 45.67% | 43.23% | 43.32% | 179.39 ms |
| MobileNetV2 | S1 - Feature Extraction | 7 | 41.86% | 50.00% | 50.53% | 50.83% | 49.01% | 48.45% | 56.55 ms |
| MobileNetV2 | S2 - Regularized Head + Class Weight | 6 | 39.53% | 48.18% | 49.61% | 48.33% | 47.03% | 46.82% | 93.08 ms |
| MobileNetV2 | S3 - Partial Unfreeze Fine-tuning | 11 | 43.02% | 49.09% | 48.58% | 49.83% | 46.99% | 46.42% | 93.12 ms |

---

# ResNet50

## Skenario 1 - Feature Extraction

Pada skenario ini, backbone ResNet50 dibekukan dan hanya head klasifikasi yang dilatih.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 4 |
| Akurasi validasi terbaik | 43.02% |
| Validation loss terbaik | 2.4603 |
| Akurasi test | 49.09% |
| Macro precision | 50.95% |
| Macro recall | 49.17% |
| Macro F1-score | 47.12% |
| Weighted F1-score | 47.01% |
| Latensi | 275.63 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 85.71% |
| Batik Kawung | 76.92% |
| Batik Celup | 66.67% |
| Batik Parang | 66.67% |
| Batik Garutan | 60.00% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Ciamis | 0.00% |
| Batik Gentongan | 22.22% |
| Batik Priangan | 25.00% |
| Batik Pekalongan | 28.57% |
| Batik Lasem | 30.77% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Sidoluhur -> Batik Ceplok | 2 |
| Batik Parang -> Batik Sogan | 2 |
| Batik Keraton -> Batik Lasem | 2 |
| Batik Gentongan -> Batik Lasem | 2 |
| Batik Ciamis -> Batik Betawi | 2 |

**Kesimpulan:** Akurasi validasi dan test masih relatif rendah. Ciamis menjadi kelas paling sulit karena tidak menghasilkan prediksi benar pada evaluasi test. Model paling kuat mengenali Megamendung dan Kawung.

**Visualisasi:**

![Training Curve ResNet50 S1](result/scenarios/resnet50/S1_feature_extraction/training_curve.png)

![Confusion Matrix ResNet50 S1](result/scenarios/resnet50/S1_feature_extraction/confusion_matrix.png)

---

## Skenario 2 - Regularized Head + Class Weight

Pada skenario ini, head dilatih dengan regularisasi dan class weight untuk membantu penanganan ketidakseimbangan kelas.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 5 |
| Akurasi validasi terbaik | 46.51% |
| Validation loss terbaik | 2.4450 |
| Akurasi test | 48.18% |
| Macro precision | 52.48% |
| Macro recall | 48.50% |
| Macro F1-score | 47.93% |
| Weighted F1-score | 47.74% |
| Latensi | 169.40 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 80.00% |
| Batik Celup | 75.00% |
| Batik Parang | 72.73% |
| Batik Keraton | 66.67% |
| Batik Betawi | 60.00% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Ceplok | 16.67% |
| Batik Ciamis | 25.00% |
| Batik Sekar | 25.00% |
| Batik Gentongan | 28.57% |
| Batik Priangan | 28.57% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Sogan -> Batik Cendrawasih | 2 |
| Batik Sidoluhur -> Batik Ceplok | 2 |
| Batik Pekalongan -> Batik Bali | 2 |
| Batik Kawung -> Batik Ceplok | 2 |
| Batik Gentongan -> Batik Lasem | 2 |

**Kesimpulan:** Skenario ini memberikan akurasi validasi terbaik kedua dan precision tertinggi dibanding seluruh skenario ResNet50. Namun, akurasi test turun sedikit dibanding S1 dan Ceplok masih menjadi kelas yang sulit.

**Visualisasi:**

![Training Curve ResNet50 S2](result/scenarios/resnet50/S2_reg_head_class_weight/training_curve.png)

![Confusion Matrix ResNet50 S2](result/scenarios/resnet50/S2_reg_head_class_weight/confusion_matrix.png)

---

## Skenario 3 - Partial Unfreeze Fine-tuning

Pada skenario ini, sebagian lapisan backbone dibuka untuk fine-tuning.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 14 |
| Akurasi validasi terbaik | 48.84% |
| Validation loss terbaik | 2.1497 |
| Akurasi test | 45.45% |
| Macro precision | 43.53% |
| Macro recall | 45.67% |
| Macro F1-score | 43.23% |
| Weighted F1-score | 43.32% |
| Latensi | 179.39 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 100.00% |
| Batik Betawi | 72.73% |
| Batik Celup | 66.67% |
| Batik Parang | 66.67% |
| Batik Garutan | 61.54% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Ciamis | 0.00% |
| Batik Gentongan | 0.00% |
| Batik Priangan | 0.00% |
| Batik Ceplok | 16.67% |
| Batik Sidomukti | 25.00% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Gentongan -> Batik Lasem | 3 |
| Batik Sidomukti -> Batik Sidoluhur | 2 |
| Batik Sidoluhur -> Batik Ceplok | 2 |
| Batik Priangan -> Batik Bali | 2 |
| Batik Parang -> Batik Sogan | 2 |

**Kesimpulan:** Fine-tuning menghasilkan akurasi validasi tertinggi pada ResNet50, yaitu 48.84%, dan Megamendung mencapai F1-score sempurna. Namun, akurasi test merupakan yang terendah pada ketiga skenario ResNet50, sehingga model menunjukkan gejala overfitting atau generalisasi yang belum optimal.

**Visualisasi:**

![Training Curve ResNet50 S3](result/scenarios/resnet50/S3_partial_unfreeze_ft/training_curve.png)

![Confusion Matrix ResNet50 S3](result/scenarios/resnet50/S3_partial_unfreeze_ft/confusion_matrix.png)

---

# MobileNetV2

## Skenario 1 - Feature Extraction

Pada skenario ini, backbone MobileNetV2 dibekukan dan hanya head klasifikasi yang dilatih.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 7 |
| Akurasi validasi terbaik | 41.86% |
| Validation loss terbaik | 2.3498 |
| Akurasi test | 50.00% |
| Macro precision | 50.53% |
| Macro recall | 50.83% |
| Macro F1-score | 49.01% |
| Weighted F1-score | 48.45% |
| Latensi | 56.55 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 85.71% |
| Batik Gentongan | 75.00% |
| Batik Celup | 66.67% |
| Batik Kawung | 66.67% |
| Batik Keraton | 66.67% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Priangan | 0.00% |
| Batik Bali | 20.00% |
| Batik Ciamis | 22.22% |
| Batik Sidoluhur | 22.22% |
| Batik Ceplok | 36.36% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Pekalongan -> Batik Bali | 2 |
| Batik Ciamis -> Batik Betawi | 2 |
| Batik Bali -> Batik Lasem | 2 |
| Batik Tambal -> Batik Sidoluhur | 1 |
| Batik Sogan -> Batik Tambal | 1 |

**Kesimpulan:** Skenario ini adalah performa terbaik secara keseluruhan, dengan akurasi test tertinggi yaitu 50.00%, macro F1-score tertinggi yaitu 49.01%, dan latensi terendah yaitu 56.55 ms/gambar. Priangan tidak terklasifikasi dengan benar pada data test.

**Visualisasi:**

![Training Curve MobileNetV2 S1](result/scenarios/mobilenet_v2/S1_feature_extraction/training_curve.png)

![Confusion Matrix MobileNetV2 S1](result/scenarios/mobilenet_v2/S1_feature_extraction/confusion_matrix.png)

---

## Skenario 2 - Regularized Head + Class Weight

Pada skenario ini, head dilatih menggunakan regularisasi dan class weight.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 6 |
| Akurasi validasi terbaik | 39.53% |
| Validation loss terbaik | 2.3550 |
| Akurasi test | 48.18% |
| Macro precision | 49.61% |
| Macro recall | 48.33% |
| Macro F1-score | 47.03% |
| Weighted F1-score | 46.82% |
| Latensi | 93.08 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 85.71% |
| Batik Gentongan | 75.00% |
| Batik Betawi | 71.43% |
| Batik Parang | 66.67% |
| Batik Celup | 60.00% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Priangan | 0.00% |
| Batik Ceplok | 16.67% |
| Batik Bali | 20.00% |
| Batik Cendrawasih | 20.00% |
| Batik Sidoluhur | 25.00% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Sidoluhur -> Batik Ceplok | 2 |
| Batik Priangan -> Batik Sogan | 2 |
| Batik Priangan -> Batik Pekalongan | 2 |
| Batik Pekalongan -> Batik Bali | 2 |
| Batik Parang -> Batik Sogan | 2 |

**Kesimpulan:** Akurasi validasi menurun dibanding S1 dan merupakan validasi terendah pada MobileNetV2. Priangan, Ceplok, Bali, Cendrawasih, dan Sidoluhur tetap menjadi kelas yang paling sulit.

**Visualisasi:**

![Training Curve MobileNetV2 S2](result/scenarios/mobilenet_v2/S2_reg_head_class_weight/training_curve.png)

![Confusion Matrix MobileNetV2 S2](result/scenarios/mobilenet_v2/S2_reg_head_class_weight/confusion_matrix.png)

---

## Skenario 3 - Partial Unfreeze Fine-tuning

Pada skenario ini, sebagian lapisan backbone dibuka untuk fine-tuning.

| Metrik | Hasil |
|---|---:|
| Epoch dijalankan | 11 |
| Akurasi validasi terbaik | 43.02% |
| Validation loss terbaik | 2.3533 |
| Akurasi test | 49.09% |
| Macro precision | 48.58% |
| Macro recall | 49.83% |
| Macro F1-score | 46.99% |
| Weighted F1-score | 46.42% |
| Latensi | 93.12 ms/gambar |

**Lima kelas dengan F1-score tertinggi**

| Kelas | F1-score |
|---|---:|
| Batik Megamendung | 80.00% |
| Batik Sekar | 72.73% |
| Batik Sogan | 71.43% |
| Batik Celup | 66.67% |
| Batik Sidomukti | 66.67% |

**Lima kelas dengan F1-score terendah**

| Kelas | F1-score |
|---|---:|
| Batik Ciamis | 0.00% |
| Batik Priangan | 0.00% |
| Batik Sidoluhur | 18.18% |
| Batik Pekalongan | 30.77% |
| Batik Bali | 33.33% |

**Kesalahan klasifikasi utama**

| Prediksi Salah | Jumlah |
|---|---:|
| Batik Parang -> Batik Sogan | 2 |
| Batik Kawung -> Batik Ceplok | 2 |
| Batik Gentongan -> Batik Pekalongan | 2 |
| Batik Ciamis -> Batik Tambal | 2 |
| Batik Cendrawasih -> Batik Bali | 2 |

**Kesimpulan:** Skenario ini memiliki akurasi test kedua tertinggi dan recall tertinggi pada MobileNetV2. Ciamis dan Priangan tetap tidak menghasilkan prediksi benar. Memperbaiki preprocessing, augmentasi, dan resolusi data dapat menjadi langkah lanjutan.

**Visualisasi:**

![Training Curve MobileNetV2 S3](result/scenarios/mobilenet_v2/S3_partial_unfreeze_ft/training_curve.png)

![Confusion Matrix MobileNetV2 S3](result/scenarios/mobilenet_v2/S3_partial_unfreeze_ft/confusion_matrix.png)

---

## Kesimpulan Perbandingan

1. **Akurasi test tertinggi:** MobileNetV2 S1 dengan 50.00%.
2. **Macro F1-score tertinggi:** MobileNetV2 S1 dengan 49.01%.
3. **Akurasi validasi tertinggi:** ResNet50 S3 dengan 48.84%.
4. **Latensi terendah:** MobileNetV2 S1 dengan 56.55 ms/gambar.
5. **Kelas yang paling konsisten kuat:** Batik Megamendung.
6. **Kelas yang sering sulit diprediksi:** Batik Ciamis dan Batik Priangan.
7. **Overfitting:** ResNet50 S3 memiliki validation accuracy paling tinggi tetapi akurasi test menurun.
8. **Model paling seimbang untuk deployment:** MobileNetV2 S1 karena memiliki akurasi test terbaik, latensi paling rendah, dan macro F1-score terbaik.

## Data Lengkap

- Ringkasan ResNet50: `result/resnet50/summary_resnet50.csv`
- Ringkasan MobileNetV2: `result/mobilenet_v2/summary_mobilenet_v2.csv`
- Semua classification report: `result/scenarios/*/*/classification_report.csv`
- Semua confusion matrix: `result/scenarios/*/*/confusion_matrix.csv`
- Semua training curve: `result/scenarios/*/*/training_curve.png`
