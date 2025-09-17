from flask import Flask, request, jsonify, g, send_from_directory, session
import sqlite3
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent
DATABASE = str(BASE_DIR / 'vehicles.db')

app = Flask(__name__, static_folder=str(BASE_DIR.parent / 'frontend'))
app.secret_key = 'dev-secret-key-change-me'


def get_db():
    db = getattr(g, '_database', None)
    if db is None:
        db = g._database = sqlite3.connect(DATABASE)
        db.row_factory = sqlite3.Row
    return db


def get_current_user():
    username = session.get('username')
    if not username:
        return None
    db = get_db()
    cur = db.execute('SELECT id, username, role FROM users WHERE username = ?', (username,))
    row = cur.fetchone()
    return dict(row) if row else None


@app.teardown_appcontext
def close_connection(exception):
    db = getattr(g, '_database', None)
    if db is not None:
        db.close()


def init_db():
    db = get_db()
    schema_path = BASE_DIR / 'schema.sql'
    with open(schema_path, 'r') as f:
        db.executescript(f.read())


@app.route('/')
def index():
    return send_from_directory(app.static_folder, 'index.html')


@app.route('/login')
def login_page():
    return send_from_directory(app.static_folder, 'login.html')


@app.route('/search')
def search_page():
    if not get_current_user():
        return send_from_directory(app.static_folder, 'login.html')
    return send_from_directory(app.static_folder, 'search.html')


@app.route('/add')
def add_page():
    if not get_current_user():
        return send_from_directory(app.static_folder, 'login.html')
    return send_from_directory(app.static_folder, 'add.html')


@app.route('/static/<path:filename>')
def static_files(filename):
    return send_from_directory(app.static_folder, filename)


@app.route('/api/vehicles', methods=['GET'])
def list_vehicles():
    db = get_db()
    q = (request.args.get('q') or '').strip()
    if q:
        pattern = f"%{q}%"
        cur = db.execute(
            "SELECT * FROM vehicles WHERE registration_number LIKE ? COLLATE NOCASE OR owner_name LIKE ? COLLATE NOCASE OR make LIKE ? COLLATE NOCASE OR model LIKE ? COLLATE NOCASE ORDER BY id",
            (pattern, pattern, pattern, pattern)
        )
    else:
        cur = db.execute('SELECT * FROM vehicles ORDER BY id')
    rows = [dict(r) for r in cur.fetchall()]
    return jsonify(rows)


@app.route('/api/vehicles/<int:vid>', methods=['GET'])
def get_vehicle(vid):
    db = get_db()
    cur = db.execute('SELECT * FROM vehicles WHERE id = ?', (vid,))
    row = cur.fetchone()
    if row is None:
        return jsonify({'error': 'not found'}), 404
    return jsonify(dict(row))


@app.route('/api/vehicles', methods=['POST'])
def create_vehicle():
    # require login for creating vehicles
    if not get_current_user():
        return jsonify({'error': 'authentication required'}), 401
    data = request.get_json() or {}
    required = ['registration_number', 'owner_name', 'make', 'model', 'year']
    if not all(k in data for k in required):
        return jsonify({'error': 'missing fields', 'required': required}), 400
    db = get_db()
    try:
        cur = db.execute(
            'INSERT INTO vehicles (registration_number, owner_name, make, model, year, color) VALUES (?, ?, ?, ?, ?, ?)',
            (data.get('registration_number'), data.get('owner_name'), data.get('make'), data.get('model'), data.get('year'), data.get('color'))
        )
        db.commit()
        vid = cur.lastrowid
        return jsonify({'id': vid}), 201
    except sqlite3.IntegrityError as e:
        # likely unique constraint on registration_number
        return jsonify({'error': 'duplicate_registration', 'message': str(e)}), 400


@app.route('/api/vehicles/<int:vid>', methods=['PUT'])
def update_vehicle(vid):
    # require login for updating vehicles
    if not get_current_user():
        return jsonify({'error': 'authentication required'}), 401
    data = request.get_json() or {}
    fields = ['registration_number', 'owner_name', 'make', 'model', 'year', 'color']
    updates = {k: data[k] for k in fields if k in data}
    if not updates:
        return jsonify({'error': 'no fields to update'}), 400
    set_clause = ', '.join([f"{k} = ?" for k in updates.keys()])
    params = list(updates.values()) + [vid]
    db = get_db()
    db.execute(f'UPDATE vehicles SET {set_clause} WHERE id = ?', params)
    db.commit()
    return jsonify({'status': 'ok'})


@app.route('/api/vehicles/<int:vid>', methods=['DELETE'])
def delete_vehicle(vid):
    user = get_current_user()
    if not user:
        return jsonify({'error': 'authentication required'}), 401
    if user.get('role') != 'admin':
        return jsonify({'error': 'forbidden', 'message': 'admin role required'}), 403
    db = get_db()
    db.execute('DELETE FROM vehicles WHERE id = ?', (vid,))
    db.commit()
    return jsonify({'status': 'deleted'})


@app.route('/api/login', methods=['POST'])
def login():
    data = request.get_json() or {}
    username = data.get('username')
    password = data.get('password')
    if not username or not password:
        return jsonify({'error': 'missing fields'}), 400
    db = get_db()
    cur = db.execute('SELECT id, username, password, role FROM users WHERE username = ?', (username,))
    row = cur.fetchone()
    if row is None or row['password'] != password:
        return jsonify({'error': 'invalid credentials'}), 401
    session['username'] = row['username']
    return jsonify({'username': row['username'], 'role': row['role']})


@app.route('/api/logout', methods=['POST'])
def logout():
    session.pop('username', None)
    return jsonify({'status': 'ok'})


@app.route('/api/session', methods=['GET'])
def session_info():
    user = get_current_user()
    if not user:
        return jsonify(None), 204
    return jsonify({'username': user['username'], 'role': user['role']})


if __name__ == '__main__':
    # initialize DB if missing
    if not Path(DATABASE).exists():
        with app.app_context():
            init_db()
    app.run(host='0.0.0.0', port=5000, debug=True)
