import os
import re
import secrets
import sqlite3
from typing import Any

from flask import Flask, current_app, g, jsonify, redirect, request, send_from_directory, session, url_for
from werkzeug.security import check_password_hash, generate_password_hash


ROOT = os.path.dirname(os.path.abspath(__file__))
PUBLIC_FILES = {
    "fitness.html",
    "gym-workout-background.png",
    "home-workout-background.png",
    "home.css",
    "home.js",
    "login-background.png",
    "login.css",
    "login.js",
    "styles.css",
    "js.js",
}
EMAIL_PATTERN = re.compile(r"[^@\s]+@[^@\s]+\.[^@\s]+")


def create_app(test_config: dict[str, Any] | None = None) -> Flask:
    app = Flask(__name__, instance_relative_config=True)
    app.config.from_mapping(
        DATABASE=os.environ.get(
            "DATABASE", os.path.join(app.instance_path, "move_club.sqlite3")
        ),
        SECRET_KEY=os.environ.get("SECRET_KEY"),
        SESSION_COOKIE_HTTPONLY=True,
        SESSION_COOKIE_SAMESITE="Lax",
        SESSION_COOKIE_SECURE=os.environ.get("COOKIE_SECURE") == "1",
        PERMANENT_SESSION_LIFETIME=60 * 60 * 24 * 7,
    )
    if test_config:
        app.config.update(test_config)
    os.makedirs(app.instance_path, exist_ok=True)
    if not app.config["SECRET_KEY"]:
        app.config["SECRET_KEY"] = load_development_secret(app.instance_path)
        app.logger.warning(
            "SECRET_KEY is not set; using a local key in the ignored instance folder. "
            "Set SECRET_KEY in deployment."
        )
    initialize_database(app)

    @app.teardown_appcontext
    def close_database(_error: BaseException | None = None) -> None:
        database = g.pop("database", None)
        if database is not None:
            database.close()

    @app.get("/")
    @app.get("/index.html")
    def index() -> Any:
        return send_from_directory(ROOT, "index.html")

    @app.get("/login.html")
    def login_page() -> Any:
        return send_from_directory(ROOT, "login.html")

    @app.get("/GYM workout.html")
    def gym_workout() -> Any:
        return workout_page("GYM workout.html")

    @app.get("/home workout.html")
    def home_workout() -> Any:
        return workout_page("home workout.html")

    @app.get("/api/session")
    def current_session() -> Any:
        user_id = session.get("user_id")
        if user_id is None:
            return jsonify(authenticated=False)

        user = get_database().execute(
            "SELECT email FROM users WHERE id = ?", (user_id,)
        ).fetchone()
        if user is None:
            session.clear()
            return jsonify(authenticated=False)

        return jsonify(authenticated=True, email=user["email"])

    @app.get("/api/health")
    def health_check() -> Any:
        get_database().execute("SELECT 1").fetchone()
        return jsonify(status="ok", database="connected")

    @app.post("/api/register")
    def register() -> Any:
        data = request.get_json()
        if not isinstance(data, dict):
            return jsonify(error="Submit an email address and password."), 400
        email = data.get("email")
        password = data.get("password")

        if not isinstance(email, str):
            return jsonify(error="Enter a valid email address."), 400
        email = email.strip().lower()
        if len(email) > 254 or not EMAIL_PATTERN.fullmatch(email):
            return jsonify(error="Enter a valid email address."), 400
        if not isinstance(password, str) or not 8 <= len(password) <= 128:
            return jsonify(error="Password must be between 8 and 128 characters."), 400

        database = get_database()
        try:
            cursor = database.execute(
                "INSERT INTO users (email, password_hash) VALUES (?, ?)",
                (email, generate_password_hash(password)),
            )
            database.commit()
        except sqlite3.IntegrityError:
            database.rollback()
            return jsonify(error="An account with that email already exists."), 409

        session.clear()
        session.permanent = True
        session["user_id"] = cursor.lastrowid
        return jsonify(authenticated=True, email=email), 201

    @app.post("/api/login")
    def authenticate() -> Any:
        data = request.get_json()
        if not isinstance(data, dict):
            return jsonify(error="Enter your email and password."), 400
        email = data.get("email", "")
        password = data.get("password", "")
        if not isinstance(email, str) or not isinstance(password, str):
            return jsonify(error="Enter your email and password."), 400

        user = get_database().execute(
            "SELECT id, email, password_hash FROM users WHERE email = ?",
            (email.strip().lower(),),
        ).fetchone()
        if user is None or not check_password_hash(user["password_hash"], password):
            return jsonify(error="Email or password is incorrect."), 401

        session.clear()
        session.permanent = True
        session["user_id"] = user["id"]
        return jsonify(authenticated=True, email=user["email"])

    @app.post("/api/logout")
    def logout() -> Any:
        session.clear()
        return jsonify(authenticated=False)

    @app.get("/<path:filename>")
    def frontend_file(filename: str) -> Any:
        if filename in {"GYM workout.html", "home workout.html"}:
            if "user_id" not in session:
                return redirect(url_for("index"))
            return send_from_directory(ROOT, filename)
        if filename in PUBLIC_FILES:
            return send_from_directory(ROOT, filename)
        return jsonify(error="Not found."), 404

    return app


def get_database() -> sqlite3.Connection:
    if "database" not in g:
        database = sqlite3.connect(current_app.config["DATABASE"])
        database.row_factory = sqlite3.Row
        database.execute("PRAGMA foreign_keys = ON")
        g.database = database
    return g.database


def initialize_database(app: Flask) -> None:
    database_path = app.config["DATABASE"]
    if database_path != ":memory:":
        os.makedirs(os.path.dirname(os.path.abspath(database_path)), exist_ok=True)
    with app.app_context():
        database = get_database()
        database.execute(
            """
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                email TEXT NOT NULL UNIQUE COLLATE NOCASE,
                password_hash TEXT NOT NULL,
                created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
            )
            """
        )
        database.commit()


def load_development_secret(instance_path: str) -> str:
    secret_path = os.path.join(instance_path, ".flask_secret")
    try:
        with open(secret_path, "x", encoding="utf-8") as secret_file:
            secret_key = secrets.token_hex(32)
            secret_file.write(secret_key)
            return secret_key
    except FileExistsError:
        with open(secret_path, "r", encoding="utf-8") as secret_file:
            secret_key = secret_file.read().strip()
        if not secret_key:
            raise RuntimeError(f"The development secret file is empty: {secret_path}")
        return secret_key


def workout_page(filename: str) -> Any:
    if "user_id" not in session:
        return redirect(url_for("index"))
    return send_from_directory(ROOT, filename)


app = create_app()


if __name__ == "__main__":
    app.run(debug=os.environ.get("FLASK_DEBUG") == "1")
