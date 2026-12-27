from src.routes.resnet import resnet_bp
from src.routes.mobilenet import mobilenet_bp


def register_routes(app):
    app.register_blueprint(resnet_bp, url_prefix="/api/resnet")
    app.register_blueprint(mobilenet_bp, url_prefix="/api/mobilenet")
