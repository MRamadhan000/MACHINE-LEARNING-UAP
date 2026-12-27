
import io
import uuid
from pathlib import Path

import numpy as np
import tensorflow as tf
from PIL import Image, ImageOps, ImageEnhance
from flask import current_app
from werkzeug.utils import secure_filename

from src.config import MODEL_CONFIG, CLASS_NAMES, BASE_URL
from src.services.model_loader import load_model
from src.services.image_service import preprocess_image


def find_last_conv_layer(model):
    """
    Mencari layer Conv2D terakhir pada model.
    """
    for layer in reversed(model.layers):
        if isinstance(layer, tf.keras.layers.Conv2D):
            return layer

        if isinstance(layer, tf.keras.Model):
            for sub_layer in reversed(layer.layers):
                if isinstance(sub_layer, tf.keras.layers.Conv2D):
                    return sub_layer

    raise ValueError("Layer Conv2D tidak ditemukan pada model.")


def generate_gradcam(model, image, class_index):
    """
    Menghasilkan heatmap Grad-CAM.
    """
    last_conv_layer = find_last_conv_layer(model)

    try:
        grad_model = tf.keras.models.Model(
            inputs=model.inputs,
            outputs=[
                last_conv_layer.output,
                model.output
            ]
        )
    except ValueError as exc:
        raise ValueError(
            "Tidak dapat mengakses output layer Grad-CAM. "
            "Periksa struktur model MobileNet."
        ) from exc

    with tf.GradientTape() as tape:
        conv_outputs, predictions = grad_model(
            image,
            training=False
        )

        loss = predictions[:, class_index]

    grads = tape.gradient(loss, conv_outputs)

    if grads is None:
        raise ValueError("Gradien Grad-CAM tidak berhasil dihitung.")

    pooled_grads = tf.reduce_mean(
        grads,
        axis=(0, 1, 2)
    )

    conv_outputs = conv_outputs[0]

    heatmap = tf.reduce_sum(
        conv_outputs * pooled_grads,
        axis=-1
    )

    heatmap = tf.maximum(heatmap, 0)

    max_value = tf.reduce_max(heatmap)

    heatmap = tf.math.divide_no_nan(
        heatmap,
        max_value
    )

    return heatmap.numpy()


def save_gradcam_overlay(image_bytes, heatmap, filename):
    """
    Membuat dan menyimpan gambar overlay Grad-CAM.
    """
    output_dir = Path(current_app.static_folder) / "gradcam"
    output_dir.mkdir(parents=True, exist_ok=True)

    with Image.open(io.BytesIO(image_bytes)) as img:
        original = ImageOps.exif_transpose(img).convert("RGB")

    heatmap_image = Image.fromarray(
        np.uint8(np.clip(heatmap * 255, 0, 255))
    )

    heatmap_image = heatmap_image.resize(
        original.size,
        Image.Resampling.BILINEAR
    )

    # Membuat heatmap berwarna.
    colored_heatmap = ImageOps.colorize(
        heatmap_image,
        black="#000040",
        white="#ff0000"
    )

    # Menggabungkan gambar asli dan heatmap.
    overlay = Image.blend(
        original,
        colored_heatmap,
        alpha=0.45
    )

    output_path = output_dir / filename
    overlay.save(output_path, format="PNG")

    return f"/static/gradcam/{filename}"


def predict_mobilenet(file):
    config = MODEL_CONFIG["mobilenet"]

    model = load_model("mobilenet")

    # Membaca gambar agar dapat digunakan kembali.
    image_bytes = file.read()
    file.seek(0)

    if not image_bytes:
        raise ValueError("File gambar kosong.")

    # Preprocessing menggunakan fungsi yang sudah ada.
    image = preprocess_image(
        file,
        config["image_size"],
        config["preprocessing"]
    )

    predictions = model.predict(
        image,
        verbose=0
    )

    if predictions.ndim != 2:
        raise ValueError("Output model tidak sesuai.")

    if predictions.shape[1] != len(CLASS_NAMES):
        raise ValueError("Jumlah kelas tidak sesuai konfigurasi.")

    predicted_index = int(
        np.argmax(predictions[0])
    )

    confidence = float(
        predictions[0][predicted_index]
    )

    # Explainable AI: Grad-CAM.
    heatmap = generate_gradcam(
        model,
        image,
        predicted_index
    )

    # Nama file unik agar tidak saling menimpa.
    original_name = secure_filename(
        getattr(file, "filename", "") or "batik"
    )

    filename = (
        f"{Path(original_name).stem}_"
        f"{uuid.uuid4().hex[:8]}_gradcam.png"
    )

    heatmap_url = save_gradcam_overlay(
        image_bytes,
        heatmap,
        filename
    )

    base_url = "http://localhost:5000"

    return {
    "model": "MobileNet",
    "prediction": CLASS_NAMES[predicted_index],
    "confidence": round(confidence * 100, 2),
    "explain_ai": {
        "method": "Grad-CAM",
        "heatmap_url": f"{BASE_URL}{heatmap_url}"
    }
}
