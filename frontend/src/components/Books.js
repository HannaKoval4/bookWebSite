import React, { useState, useEffect } from 'react';
import { booksAPI } from '../services/api';

function Books() {
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingBook, setEditingBook] = useState(null);
  const [search, setSearch] = useState('');
  const [genreFilter, setGenreFilter] = useState('');
  const [formData, setFormData] = useState({
    title: '',
    author: '',
    isbn: '',
    year: '',
    genre: '',
    total_copies: 1
  });

  useEffect(() => {
    loadBooks();
  }, [search, genreFilter]);

  const loadBooks = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (genreFilter) params.genre = genreFilter;
      const response = await booksAPI.getAll(params);
      setBooks(response.data);
    } catch (error) {
      console.error('Error loading books:', error);
      alert('Ошибка загрузки книг');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingBook) {
        await booksAPI.update(editingBook.id, formData);
      } else {
        await booksAPI.create(formData);
      }
      setShowModal(false);
      setEditingBook(null);
      resetForm();
      loadBooks();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка сохранения книги');
    }
  };

  const handleEdit = (book) => {
    setEditingBook(book);
    setFormData({
      title: book.title,
      author: book.author,
      isbn: book.isbn,
      year: book.year,
      genre: book.genre || '',
      total_copies: book.total_copies
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить эту книгу?')) return;
    
    try {
      await booksAPI.delete(id);
      loadBooks();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка удаления книги');
    }
  };

  const resetForm = () => {
    setFormData({
      title: '',
      author: '',
      isbn: '',
      year: '',
      genre: '',
      total_copies: 1
    });
  };

  const genres = [...new Set(books.map(b => b.genre).filter(Boolean))];

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Книги</h2>
          <button className="btn btn-primary" onClick={() => { setEditingBook(null); resetForm(); setShowModal(true); }}>
            Добавить книгу
          </button>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Поиск по названию, автору или ISBN..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="filters">
          <select value={genreFilter} onChange={(e) => setGenreFilter(e.target.value)}>
            <option value="">Все жанры</option>
            {genres.map(genre => (
              <option key={genre} value={genre}>{genre}</option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Название</th>
                <th>Автор</th>
                <th>ISBN</th>
                <th>Год</th>
                <th>Жанр</th>
                <th>Доступно</th>
                <th>Всего</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {books.map(book => (
                <tr key={book.id}>
                  <td>{book.title}</td>
                  <td>{book.author}</td>
                  <td>{book.isbn}</td>
                  <td>{book.year}</td>
                  <td>{book.genre || '-'}</td>
                  <td>
                    <span className={`badge ${book.available_copies > 0 ? 'badge-success' : 'badge-danger'}`}>
                      {book.available_copies}
                    </span>
                  </td>
                  <td>{book.total_copies}</td>
                  <td>
                    <button className="btn btn-secondary btn-small" onClick={() => handleEdit(book)}>
                      Редактировать
                    </button>
                    <button className="btn btn-danger btn-small" onClick={() => handleDelete(book.id)}>
                      Удалить
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div className="modal" onClick={() => setShowModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>{editingBook ? 'Редактировать книгу' : 'Добавить книгу'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Название *</label>
                <input
                  type="text"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Автор *</label>
                <input
                  type="text"
                  value={formData.author}
                  onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>ISBN *</label>
                <input
                  type="text"
                  value={formData.isbn}
                  onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                  required
                  disabled={!!editingBook}
                />
              </div>
              <div className="form-group">
                <label>Год *</label>
                <input
                  type="number"
                  value={formData.year}
                  onChange={(e) => setFormData({ ...formData, year: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Жанр</label>
                <input
                  type="text"
                  value={formData.genre}
                  onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Количество экземпляров *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.total_copies}
                  onChange={(e) => setFormData({ ...formData, total_copies: parseInt(e.target.value) || 1 })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingBook ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Books;




