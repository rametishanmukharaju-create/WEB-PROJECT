# Move Club Flask backend

The Flask backend adds account registration, sign-in, sign-out, and protected
workout pages. Accounts are stored in SQLite at `instance/move_club.sqlite3`;
passwords are stored as Werkzeug password hashes, not plain text.

## Run locally on Windows

From the project directory, run these commands in PowerShell:

```powershell
py -m venv .venv
.\.venv\Scripts\Activate.ps1
py -m pip install -r requirements.txt
$env:FLASK_DEBUG = "1"
py app.py
```

Open the local address printed by Flask, usually `http://127.0.0.1:5000`.
Do not open `index.html` directly from File Explorer or with a `file:///` URL;
the browser must load it from the Flask address for the API and SQLite database
to work. Check the database at `http://127.0.0.1:5000/api/health`; a working
connection returns `{"database":"connected","status":"ok"}`.
Create an account from the sign-in page, then choose a workout. Passwords must
be 8–128 characters. The browser remembers the sign-in for up to seven days.

For local development, Flask creates and saves a secret key in the ignored
`instance` folder. In deployment, set a private `SECRET_KEY` environment
variable. For an HTTPS deployment, set `COOKIE_SECURE=1`; leave it unset for
local HTTP development. Do not run Flask's debug server in production.

## Test

```powershell
py -m unittest discover -s tests
```

The tests use a temporary database and do not modify real account data.
