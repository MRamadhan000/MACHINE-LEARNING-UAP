from flask import Blueprint, request, jsonify
from src.services.mobilenet_service import predict_mobilenet

mobilenet_bp = Blueprint("mobilenet", __name__)

@mobilenet_bp.route("/predict", methods=["POST"])
def predict():
    if "image" not in request.files:
        return jsonify({
            "success": False,
            "message": "Gambar wajib diupload"
        }), 400

    try:
        result = predict_mobilenet(
            request.files["image"]
        )

        return jsonify({
            "success": True,
            "data": result
        }), 200

    except ValueError as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 400

    except Exception as e:
        return jsonify({
            "success": False,
            "message": str(e)
        }), 500
