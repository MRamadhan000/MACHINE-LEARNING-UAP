from functools import lru_cache
from tensorflow import keras
from src.config import MODEL_CONFIG


@lru_cache(maxsize=2)
def load_model(model_name):
    if model_name not in MODEL_CONFIG:
        raise ValueError("Model tidak ditemukan")

    model_path = MODEL_CONFIG[model_name]["path"]

    model = keras.models.load_model(model_path)

    print(f"{model_name} berhasil dimuat")

    return model