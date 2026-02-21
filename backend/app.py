from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
from datetime import datetime, timedelta
import os

app = Flask(__name__)
CORS(app)

basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = f'sqlite:///{os.path.join(basedir, "library.db")}'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

class Book(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    author = db.Column(db.String(200), nullable=False)
    isbn = db.Column(db.String(20), unique=True, nullable=False)
    year = db.Column(db.Integer, nullable=False)
    genre = db.Column(db.String(100))
    total_copies = db.Column(db.Integer, default=1)
    available_copies = db.Column(db.Integer, default=1)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'title': self.title,
            'author': self.author,
            'isbn': self.isbn,
            'year': self.year,
            'genre': self.genre,
            'total_copies': self.total_copies,
            'available_copies': self.available_copies,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Reader(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    email = db.Column(db.String(200), unique=True, nullable=False)
    phone = db.Column(db.String(20))
    address = db.Column(db.String(500))
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    def to_dict(self):
        return {
            'id': self.id,
            'name': self.name,
            'email': self.email,
            'phone': self.phone,
            'address': self.address,
            'created_at': self.created_at.isoformat() if self.created_at else None
        }

class Loan(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    book_id = db.Column(db.Integer, db.ForeignKey('book.id'), nullable=False)
    reader_id = db.Column(db.Integer, db.ForeignKey('reader.id'), nullable=False)
    loan_date = db.Column(db.DateTime, default=datetime.utcnow)
    due_date = db.Column(db.DateTime, nullable=False)
    return_date = db.Column(db.DateTime, nullable=True)
    status = db.Column(db.String(20), default='active')

    book = db.relationship('Book', backref=db.backref('loans', lazy=True))
    reader = db.relationship('Reader', backref=db.backref('loans', lazy=True))

    def to_dict(self):
        return {
            'id': self.id,
            'book_id': self.book_id,
            'reader_id': self.reader_id,
            'book_title': self.book.title if self.book else None,
            'reader_name': self.reader.name if self.reader else None,
            'loan_date': self.loan_date.isoformat() if self.loan_date else None,
            'due_date': self.due_date.isoformat() if self.due_date else None,
            'return_date': self.return_date.isoformat() if self.return_date else None,
            'status': self.status
        }

with app.app_context():
    db.create_all()

@app.route('/api/books', methods=['GET'])
def get_books():
    search = request.args.get('search', '')
    genre = request.args.get('genre', '')
    author = request.args.get('author', '')
    
    query = Book.query
    
    if search:
        query = query.filter(
            db.or_(
                Book.title.contains(search),
                Book.author.contains(search),
                Book.isbn.contains(search)
            )
        )
    
    if genre:
        query = query.filter(Book.genre == genre)
    
    if author:
        query = query.filter(Book.author.contains(author))
    
    books = query.all()
    return jsonify([book.to_dict() for book in books])

@app.route('/api/books/<int:book_id>', methods=['GET'])
def get_book(book_id):
    book = Book.query.get_or_404(book_id)
    return jsonify(book.to_dict())

@app.route('/api/books', methods=['POST'])
def create_book():
    data = request.json
    
    if not data or not all(k in data for k in ['title', 'author', 'isbn', 'year']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    if Book.query.filter_by(isbn=data['isbn']).first():
        return jsonify({'error': 'Book with this ISBN already exists'}), 400
    
    total_copies = data.get('total_copies', 1)
    book = Book(
        title=data['title'],
        author=data['author'],
        isbn=data['isbn'],
        year=data['year'],
        genre=data.get('genre'),
        total_copies=total_copies,
        available_copies=total_copies
    )
    
    db.session.add(book)
    db.session.commit()
    return jsonify(book.to_dict()), 201

@app.route('/api/books/<int:book_id>', methods=['PUT'])
def update_book(book_id):
    book = Book.query.get_or_404(book_id)
    data = request.json
    
    if 'title' in data:
        book.title = data['title']
    if 'author' in data:
        book.author = data['author']
    if 'year' in data:
        book.year = data['year']
    if 'genre' in data:
        book.genre = data['genre']
    if 'total_copies' in data:
        diff = data['total_copies'] - book.total_copies
        book.total_copies = data['total_copies']
        book.available_copies = max(0, book.available_copies + diff)
    
    db.session.commit()
    return jsonify(book.to_dict())

@app.route('/api/books/<int:book_id>', methods=['DELETE'])
def delete_book(book_id):
    book = Book.query.get_or_404(book_id)
    
    active_loans = Loan.query.filter_by(book_id=book_id, status='active').count()
    if active_loans > 0:
        return jsonify({'error': 'Cannot delete book with active loans'}), 400
    
    db.session.delete(book)
    db.session.commit()
    return jsonify({'message': 'Book deleted successfully'}), 200

@app.route('/api/readers', methods=['GET'])
def get_readers():
    search = request.args.get('search', '')
    
    query = Reader.query
    if search:
        query = query.filter(
            db.or_(
                Reader.name.contains(search),
                Reader.email.contains(search)
            )
        )
    
    readers = query.all()
    return jsonify([reader.to_dict() for reader in readers])

@app.route('/api/readers/<int:reader_id>', methods=['GET'])
def get_reader(reader_id):
    reader = Reader.query.get_or_404(reader_id)
    return jsonify(reader.to_dict())

@app.route('/api/readers', methods=['POST'])
def create_reader():
    data = request.json
    
    if not data or not all(k in data for k in ['name', 'email']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    if Reader.query.filter_by(email=data['email']).first():
        return jsonify({'error': 'Reader with this email already exists'}), 400
    
    reader = Reader(
        name=data['name'],
        email=data['email'],
        phone=data.get('phone'),
        address=data.get('address')
    )
    
    db.session.add(reader)
    db.session.commit()
    return jsonify(reader.to_dict()), 201

@app.route('/api/readers/<int:reader_id>', methods=['PUT'])
def update_reader(reader_id):
    reader = Reader.query.get_or_404(reader_id)
    data = request.json
    
    if 'name' in data:
        reader.name = data['name']
    if 'email' in data:
        existing = Reader.query.filter_by(email=data['email']).first()
        if existing and existing.id != reader_id:
            return jsonify({'error': 'Email already in use'}), 400
        reader.email = data['email']
    if 'phone' in data:
        reader.phone = data['phone']
    if 'address' in data:
        reader.address = data['address']
    
    db.session.commit()
    return jsonify(reader.to_dict())

@app.route('/api/readers/<int:reader_id>', methods=['DELETE'])
def delete_reader(reader_id):
    reader = Reader.query.get_or_404(reader_id)
    
    active_loans = Loan.query.filter_by(reader_id=reader_id, status='active').count()
    if active_loans > 0:
        return jsonify({'error': 'Cannot delete reader with active loans'}), 400
    
    db.session.delete(reader)
    db.session.commit()
    return jsonify({'message': 'Reader deleted successfully'}), 200

@app.route('/api/loans', methods=['GET'])
def get_loans():
    status = request.args.get('status', '')
    reader_id = request.args.get('reader_id', type=int)
    book_id = request.args.get('book_id', type=int)
    
    query = Loan.query
    
    if status:
        query = query.filter_by(status=status)
    if reader_id:
        query = query.filter_by(reader_id=reader_id)
    if book_id:
        query = query.filter_by(book_id=book_id)
    
    loans = query.all()
    return jsonify([loan.to_dict() for loan in loans])

@app.route('/api/loans', methods=['POST'])
def create_loan():
    data = request.json
    
    if not data or not all(k in data for k in ['book_id', 'reader_id']):
        return jsonify({'error': 'Missing required fields'}), 400
    
    book = Book.query.get_or_404(data['book_id'])
    reader = Reader.query.get_or_404(data['reader_id'])
    
    if book.available_copies <= 0:
        return jsonify({'error': 'No available copies'}), 400
    
    active_loans_count = Loan.query.filter_by(reader_id=data['reader_id'], status='active').count()
    if active_loans_count >= 5:
        return jsonify({'error': 'Reader has reached maximum loan limit (5)'}), 400
    
    loan_days = data.get('loan_days', 14)
    due_date = datetime.utcnow() + timedelta(days=loan_days)
    
    loan = Loan(
        book_id=data['book_id'],
        reader_id=data['reader_id'],
        due_date=due_date
    )
    
    book.available_copies -= 1
    db.session.add(loan)
    db.session.commit()
    return jsonify(loan.to_dict()), 201

@app.route('/api/loans/<int:loan_id>/return', methods=['POST'])
def return_loan(loan_id):
    loan = Loan.query.get_or_404(loan_id)
    
    if loan.status != 'active':
        return jsonify({'error': 'Loan is already returned'}), 400
    
    loan.status = 'returned'
    loan.return_date = datetime.utcnow()
    loan.book.available_copies += 1
    
    db.session.commit()
    return jsonify(loan.to_dict())

@app.route('/api/statistics', methods=['GET'])
def get_statistics():
    total_books = Book.query.count()
    total_readers = Reader.query.count()
    active_loans = Loan.query.filter_by(status='active').count()
    overdue_loans = Loan.query.filter_by(status='active').filter(Loan.due_date < datetime.utcnow()).count()
    
    total_copies = db.session.query(db.func.sum(Book.total_copies)).scalar() or 0
    available_copies = db.session.query(db.func.sum(Book.available_copies)).scalar() or 0
    
    genres = db.session.query(Book.genre, db.func.count(Book.id)).group_by(Book.genre).all()
    genre_stats = {genre: count for genre, count in genres if genre}
    
    return jsonify({
        'total_books': total_books,
        'total_readers': total_readers,
        'active_loans': active_loans,
        'overdue_loans': overdue_loans,
        'total_copies': total_copies,
        'available_copies': available_copies,
        'genre_stats': genre_stats
    })

if __name__ == '__main__':
    app.run(debug=True, port=5000)




