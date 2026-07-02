from flask import Flask, render_template, request, redirect, url_for, flash, jsonify
from flask_sqlalchemy import SQLAlchemy
from datetime import datetime, time
import os

app = Flask(__name__)
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///reservas.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
app.config['SECRET_KEY'] = 'dev-secret'

db = SQLAlchemy(app)

class Reservation(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    cliente = db.Column(db.String(120), nullable=False)
    sala = db.Column(db.String(80), nullable=False)
    fecha = db.Column(db.String(10), nullable=False)  # YYYY-MM-DD
    inicio = db.Column(db.String(5), nullable=False)  # HH:MM
    fin = db.Column(db.String(5), nullable=False)     # HH:MM
    estado = db.Column(db.String(20), nullable=False)

    def to_dict(self):
        return {
            'id': self.id,
            'cliente': self.cliente,
            'sala': self.sala,
            'fecha': self.fecha,
            'inicio': self.inicio,
            'fin': self.fin,
            'estado': self.estado,
        }

def init_db():
    if not os.path.exists('reservas.db'):
        db.create_all()

def parse_time(tstr):
    return datetime.strptime(tstr, '%H:%M').time()

def times_overlap(start1, end1, start2, end2):
    return max(start1, start2) < min(end1, end2)

@app.route('/')
def index():
    q = request.args.get('q', '').strip()
    sala = request.args.get('sala', '').strip()
    reservas = Reservation.query.order_by(Reservation.fecha.desc(), Reservation.inicio).all()
    if q:
        reservas = [r for r in reservas if q.lower() in r.cliente.lower()]
    if sala:
        reservas = [r for r in reservas if sala.lower() in r.sala.lower()]
    return render_template('index.html', reservas=reservas)

@app.route('/reservations', methods=['POST'])
def create_reservation():
    data = request.form
    cliente = data.get('cliente','').strip()
    sala = data.get('sala','').strip()
    fecha = data.get('fecha','').strip()
    inicio = data.get('inicio','').strip()
    fin = data.get('fin','').strip()
    estado = data.get('estado','').strip()

    # Validaciones básicas
    if not all([cliente, sala, fecha, inicio, fin, estado]):
        flash('Todos los campos son obligatorios.', 'warning')
        return redirect(url_for('index'))

    try:
        fecha_dt = datetime.strptime(fecha, '%Y-%m-%d').date()
    except Exception:
        flash('Fecha inválida. Use YYYY-MM-DD.', 'danger')
        return redirect(url_for('index'))

    try:
        inicio_t = parse_time(inicio)
        fin_t = parse_time(fin)
    except Exception:
        flash('Formato de hora inválido. Use HH:MM.', 'danger')
        return redirect(url_for('index'))

    if inicio_t >= fin_t:
        flash('La hora de inicio debe ser menor que la hora de finalización.', 'warning')
        return redirect(url_for('index'))

    # No duplicados / solapamientos para misma sala y fecha
    existing = Reservation.query.filter_by(sala=sala, fecha=fecha).all()
    for e in existing:
        if times_overlap(inicio_t, fin_t, parse_time(e.inicio), parse_time(e.fin)):
            flash('Conflicto: ya existe una reserva para esa sala en el mismo horario.', 'danger')
            return redirect(url_for('index'))

    reserva = Reservation(cliente=cliente, sala=sala, fecha=fecha, inicio=inicio, fin=fin, estado=estado)
    db.session.add(reserva)
    db.session.commit()
    flash('Reserva registrada con éxito.', 'success')
    return redirect(url_for('index'))

@app.route('/reservations/<int:res_id>/update', methods=['POST'])
def update_reservation(res_id):
    reserva = Reservation.query.get_or_404(res_id)
    data = request.form
    cliente = data.get('cliente','').strip()
    sala = data.get('sala','').strip()
    fecha = data.get('fecha','').strip()
    inicio = data.get('inicio','').strip()
    fin = data.get('fin','').strip()
    estado = data.get('estado','').strip()

    if not all([cliente, sala, fecha, inicio, fin, estado]):
        flash('Todos los campos son obligatorios.', 'warning')
        return redirect(url_for('index'))

    try:
        fecha_dt = datetime.strptime(fecha, '%Y-%m-%d').date()
        inicio_t = parse_time(inicio)
        fin_t = parse_time(fin)
    except Exception:
        flash('Fecha u hora inválida.', 'danger')
        return redirect(url_for('index'))

    if inicio_t >= fin_t:
        flash('La hora de inicio debe ser menor que la hora de finalización.', 'warning')
        return redirect(url_for('index'))

    # Chequear solapamiento con otras reservas
    others = Reservation.query.filter(Reservation.id != res_id, Reservation.sala == sala, Reservation.fecha == fecha).all()
    for o in others:
        if times_overlap(inicio_t, fin_t, parse_time(o.inicio), parse_time(o.fin)):
            flash('Conflicto: otra reserva se solapa en esa sala/horario.', 'danger')
            return redirect(url_for('index'))

    reserva.cliente = cliente
    reserva.sala = sala
    reserva.fecha = fecha
    reserva.inicio = inicio
    reserva.fin = fin
    reserva.estado = estado
    db.session.commit()
    flash('Reserva actualizada.', 'success')
    return redirect(url_for('index'))

@app.route('/reservations/<int:res_id>/delete', methods=['POST'])
def delete_reservation(res_id):
    reserva = Reservation.query.get_or_404(res_id)
    db.session.delete(reserva)
    db.session.commit()
    flash('Reserva eliminada.', 'success')
    return redirect(url_for('index'))

@app.route('/api/reservations/<int:res_id>')
def api_get(res_id):
    r = Reservation.query.get_or_404(res_id)
    return jsonify(r.to_dict())

if __name__ == '__main__':
    init_db()
    app.run(debug=True)
