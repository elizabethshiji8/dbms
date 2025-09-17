# Registered Vehicle Database Management

This project is a minimal web application to manage a registered vehicle database.

Structure
- `backend/` - Flask app and SQLite schema
- `frontend/` - Static HTML and JS


Quick start

Option A — one command (recommended):

```bash
chmod +x start.sh
./start.sh
```

Option B — using Makefile:

```bash
make install   # create venv and install deps
make run       # starts the server (runs start.sh)
```

Then open `http://localhost:5000` in your browser.

Database
- The app uses SQLite at `backend/vehicles.db` and initializes it from `backend/schema.sql` on first run.

Example SQL queries

- Select all vehicles:
```
SELECT * FROM vehicles;
```

- Find by registration number:
```
SELECT * FROM vehicles WHERE registration_number = 'KA01AB1234';
```

- Add a vehicle (INSERT):
```
INSERT INTO vehicles (registration_number, owner_name, make, model, year, color) VALUES ('TN09XY1111', 'Aisha Rao', 'Hyundai', 'Creta', 2021, 'Blue');
```

- Update owner (UPDATE):
```
UPDATE vehicles SET owner_name = 'New Owner' WHERE id = 1;
```

- Delete (DELETE):
```
DELETE FROM vehicles WHERE id = 2;
```

If you'd like, I can:
- Add pagination and search on the frontend
- Use PostgreSQL or MySQL instead of SQLite
- Add authentication and role-based access control
# rahul