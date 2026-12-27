
from flask import Flask, jsonify
from flask_cors import CORS
from colorama import init, Fore, Style
from src.routes import register_routes
import os

init(autoreset=True)

def create_app():
    app = Flask(__name__)

    CORS(app)

    app.config["MAX_CONTENT_LENGTH"] = 10 * 1024 * 1024

    register_routes(app)

    @app.route("/", methods=["GET"])
    def home():
        return jsonify({
            "success": True,
            "message": "Batikku API is running!",
            "available_models": [
                "ResNet",
                "MobileNet"
            ]
        })

    return app


def print_banner(mode, host, port):
    print(Fore.YELLOW + Style.BRIGHT + """
    ╔══════════════════════════════════════════╗
    ║                                          ║
    ║             BATIKKU API                  ║
    ║       Batik Classification System        ║
    ║                                          ║
    ╚══════════════════════════════════════════╝
    """)

    print(Fore.GREEN + Style.BRIGHT + "[SUCCESS] Server is starting...")
    print(Fore.CYAN + f"[INFO] Host       : {host}")
    print(Fore.CYAN + f"[INFO] Port       : {port}")
    print(Fore.CYAN + "[INFO] Framework  : Flask")
    print(Fore.CYAN + f"[INFO] Mode       : {mode.upper()}")

    print(Fore.MAGENTA + "[MODEL] ResNet")
    print(Fore.MAGENTA + "[MODEL] MobileNet")

    print(Fore.WHITE + Style.BRIGHT + "\n[ENDPOINTS]")
    print(Fore.GREEN + f"GET  http://{host}:{port}/")
    print(Fore.GREEN + f"GET  http://{host}:{port}/api/health/")
    print(Fore.YELLOW + f"POST http://{host}:{port}/api/resnet/predict")
    print(Fore.YELLOW + f"POST http://{host}:{port}/api/mobilenet/predict")

    print(Fore.CYAN + "\n" + "=" * 46)
    print(Fore.GREEN + Style.BRIGHT + "  BATIKKU SERVER READY!")
    print(Fore.CYAN + "=" * 46 + "\n")


app = create_app()

if __name__ == "__main__":
    mode = os.getenv("BATIKKU_MODE", "development")
    is_dev = mode == "development"
    host = "127.0.0.1"
    port = 5000

    print_banner(mode, host, port)

    app.run(
        host=host,
        port=port,
        debug=is_dev,
        use_reloader=False
    )