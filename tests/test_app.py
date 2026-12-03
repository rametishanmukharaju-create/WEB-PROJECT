import os
import sqlite3
import tempfile
import unittest

os.environ.setdefault("SECRET_KEY", "test-only-secret")
_IMPORT_TEST_DATABASE = tempfile.TemporaryDirectory()
os.environ.setdefault(
    "DATABASE", os.path.join(_IMPORT_TEST_DATABASE.name, "import-test.sqlite3")
)

from app import create_app


class FlaskBackendTests(unittest.TestCase):
    def setUp(self) -> None:
        self.temp_dir = tempfile.TemporaryDirectory()
        self.database_path = os.path.join(self.temp_dir.name, "test.sqlite3")
        self.app = create_app(
            {
                "TESTING": True,
                "SECRET_KEY": "test-secret-key",
                "DATABASE": self.database_path,
            }
        )
        self.client = self.app.test_client()

    def tearDown(self) -> None:
        self.temp_dir.cleanup()

    def test_health_check_confirms_sqlite_connection(self) -> None:
        response = self.client.get("/api/health")

        self.assertEqual(response.status_code, 200)
        self.assertEqual(response.json, {"status": "ok", "database": "connected"})

    def test_registration_hashes_password_and_authenticates(self) -> None:
        response = self.client.post(
            "/api/register",
            json={"email": "Member@Example.com", "password": "secure-pass-123"},
        )

        self.assertEqual(response.status_code, 201)
        self.assertEqual(response.json["email"], "member@example.com")
        database = sqlite3.connect(self.database_path)
        try:
            stored_hash = database.execute(
                "SELECT password_hash FROM users WHERE email = ?",
                ("member@example.com",),
            ).fetchone()[0]
        finally:
            database.close()
        self.assertNotEqual(stored_hash, "secure-pass-123")
        self.assertTrue(self.client.get("/api/session").json["authenticated"])

    def test_login_rejects_wrong_password_and_accepts_correct_password(self) -> None:
        self.client.post(
            "/api/register",
            json={"email": "member@example.com", "password": "secure-pass-123"},
        )
        self.client.post("/api/logout")

        invalid = self.client.post(
            "/api/login",
            json={"email": "member@example.com", "password": "wrong-password"},
        )
        valid = self.client.post(
            "/api/login",
            json={"email": "member@example.com", "password": "secure-pass-123"},
        )

        self.assertEqual(invalid.status_code, 401)
        self.assertEqual(valid.status_code, 200)
        self.assertTrue(valid.json["authenticated"])

    def test_registration_validates_password_and_rejects_duplicate_email(self) -> None:
        short_password = self.client.post(
            "/api/register",
            json={"email": "member@example.com", "password": "short"},
        )
        self.assertEqual(short_password.status_code, 400)

        account = {"email": "member@example.com", "password": "secure-pass-123"}
        self.assertEqual(self.client.post("/api/register", json=account).status_code, 201)
        duplicate = self.client.post(
            "/api/register",
            json={"email": "MEMBER@example.com", "password": "another-pass-123"},
        )
        self.assertEqual(duplicate.status_code, 409)

    def test_workout_pages_require_an_authenticated_session(self) -> None:
        anonymous_response = self.client.get("/GYM%20workout.html")
        self.assertEqual(anonymous_response.status_code, 302)

        self.client.post(
            "/api/register",
            json={"email": "member@example.com", "password": "secure-pass-123"},
        )
        authenticated_response = self.client.get("/GYM%20workout.html")
        self.assertEqual(authenticated_response.status_code, 200)
        authenticated_response.close()


if __name__ == "__main__":
    unittest.main()
