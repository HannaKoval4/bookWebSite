import React, { useState, useEffect } from 'react';
import { loansAPI, booksAPI, readersAPI } from '../services/api';

function Loans() {
  const [loans, setLoans] = useState([]);
  const [books, setBooks] = useState([]);
  const [readers, setReaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');
  const [formData, setFormData] = useState({
    book_id: '',
    reader_id: '',
    loan_days: 14
  });

  useEffect(() => {
    loadLoans();
    loadBooks();
    loadReaders();
  }, [statusFilter]);

  const loadLoans = async () => {
    try {
      setLoading(true);
      const params = statusFilter ? { status: statusFilter } : {};
      const response = await loansAPI.getAll(params);
      setLoans(response.data);
    } catch (error) {
      console.error('Error loading loans:', error);
      alert('Ошибка загрузки выдачи книг');
    } finally {
      setLoading(false);
    }
  };

  const loadBooks = async () => {
    try {
      const response = await booksAPI.getAll();
      setBooks(response.data.filter(book => book.available_copies > 0));
    } catch (error) {
      console.error('Error loading books:', error);
    }
  };

  const loadReaders = async () => {
    try {
      const response = await readersAPI.getAll();
      setReaders(response.data);
    } catch (error) {
      console.error('Error loading readers:', error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await loansAPI.create(formData);
      setShowModal(false);
      setFormData({ book_id: '', reader_id: '', loan_days: 14 });
      loadLoans();
      loadBooks();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка выдачи книги');
    }
  };

  const handleReturn = async (loanId) => {
    if (!window.confirm('Подтвердить возврат книги?')) return;
    
    try {
      await loansAPI.return(loanId);
      loadLoans();
      loadBooks();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка возврата книги');
    }
  };

  const isOverdue = (dueDate) => {
    return new Date(dueDate) < new Date();
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Выдача книг</h2>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            Выдать книгу
          </button>
        </div>

        <div className="filters">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">Все записи</option>
            <option value="active">Активные</option>
            <option value="returned">Возвращенные</option>
          </select>
        </div>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Книга</th>
                <th>Читатель</th>
                <th>Дата выдачи</th>
                <th>Срок возврата</th>
                <th>Дата возврата</th>
                <th>Статус</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {loans.map(loan => (
                <tr key={loan.id}>
                  <td>{loan.book_title}</td>
                  <td>{loan.reader_name}</td>
                  <td>{new Date(loan.loan_date).toLocaleDateString('ru-RU')}</td>
                  <td>
                    <span className={isOverdue(loan.due_date) && loan.status === 'active' ? 'badge badge-danger' : ''}>
                      {new Date(loan.due_date).toLocaleDateString('ru-RU')}
                    </span>
                  </td>
                  <td>{loan.return_date ? new Date(loan.return_date).toLocaleDateString('ru-RU') : '-'}</td>
                  <td>
                    {loan.status === 'active' ? (
                      <span className={`badge ${isOverdue(loan.due_date) ? 'badge-danger' : 'badge-success'}`}>
                        {isOverdue(loan.due_date) ? 'Просрочено' : 'Активно'}
                      </span>
                    ) : (
                      <span className="badge badge-secondary">Возвращено</span>
                    )}
                  </td>
                  <td>
                    {loan.status === 'active' && (
                      <button className="btn btn-success btn-small" onClick={() => handleReturn(loan.id)}>
                        Вернуть
                      </button>
                    )}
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
              <h2>Выдать книгу</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Книга *</label>
                <select
                  value={formData.book_id}
                  onChange={(e) => setFormData({ ...formData, book_id: e.target.value })}
                  required
                >
                  <option value="">Выберите книгу</option>
                  {books.map(book => (
                    <option key={book.id} value={book.id}>
                      {book.title} - {book.author} (доступно: {book.available_copies})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Читатель *</label>
                <select
                  value={formData.reader_id}
                  onChange={(e) => setFormData({ ...formData, reader_id: e.target.value })}
                  required
                >
                  <option value="">Выберите читателя</option>
                  {readers.map(reader => (
                    <option key={reader.id} value={reader.id}>
                      {reader.name} ({reader.email})
                    </option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Срок выдачи (дней) *</label>
                <input
                  type="number"
                  min="1"
                  value={formData.loan_days}
                  onChange={(e) => setFormData({ ...formData, loan_days: parseInt(e.target.value) || 14 })}
                  required
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  Выдать
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Loans;




