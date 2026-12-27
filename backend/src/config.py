import os
from dotenv import load_dotenv

BASE_DIR = os.path.dirname(os.path.abspath(__file__))

MODEL_CONFIG = {
    "resnet": {
        "path": os.path.join(
            BASE_DIR, "models/resnet/resnet50_best.keras"
        ),
        "image_size": (224, 224),
        "preprocessing": "rescale",
    },
    "mobilenet": {
        "path": os.path.join(
            BASE_DIR, "models/mobilenet/mobilenet_v2_best.keras"
        ),
        "image_size": (224, 224),
        "preprocessing": "rescale",
    },
}

CLASS_NAMES = [
    "batik-bali",
    "batik-betawi",
    "batik-celup",
    "batik-cendrawasih",
    "batik-ceplok",
    "batik-ciamis",
    "batik-garutan",
    "batik-gentongan",
    "batik-kawung",
    "batik-keraton",
    "batik-lasem",
    "batik-megamendung",
    "batik-parang",
    "batik-pekalongan",
    "batik-priangan",
    "batik-sekar",
    "batik-sidoluhur",
    "batik-sidomukti",
    "batik-sogan",
    "batik-tambal"
]


load_dotenv()

BASE_URL = os.getenv(
    "BATIKKU_BASE_URL",
    "http://localhost:5000"
)