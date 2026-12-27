
from PIL import Image, UnidentifiedImageError
import numpy as np
import io


def preprocess_image(file, image_size, preprocessing="rescale"):
    try:
        image = Image.open(
            io.BytesIO(file.read())
        ).convert("RGB")

        image = image.resize(image_size)

        image_array = np.array(
            image,
            dtype=np.float32
        )

        if preprocessing == "rescale":
            image_array = image_array / 255.0

        elif preprocessing != "none":
            raise ValueError("Preprocessing tidak dikenal")

        image_array = np.expand_dims(
            image_array,
            axis=0
        )

        return image_array

    except UnidentifiedImageError:
        raise ValueError("File bukan gambar yang valid")
