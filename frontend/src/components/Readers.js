import React, { useState, useEffect } from 'react';
import { readersAPI } from '../services/api';

function Readers() {
  const [readers, setReaders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReader, setEditingReader] = useState(null);
  const [search, setSearch] = useState('');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: ''
  });

  useEffect(() => {
    loadReaders();
  }, [search]);

  const loadReaders = async () => {
    try {
      setLoading(true);
      const params = search ? { search } : {};
      const response = await readersAPI.getAll(params);
      setReaders(response.data);
    } catch (error) {
      console.error('Error loading readers:', error);
      alert('Ошибка загрузки читателей');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingReader) {
        await readersAPI.update(editingReader.id, formData);
      } else {
        await readersAPI.create(formData);
      }
      setShowModal(false);
      setEditingReader(null);
      resetForm();
      loadReaders();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка сохранения читателя');
    }
  };

  const handleEdit = (reader) => {
    setEditingReader(reader);
    setFormData({
      name: reader.name,
      email: reader.email,
      phone: reader.phone || '',
      address: reader.address || ''
    });
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Вы уверены, что хотите удалить этого читателя?')) return;
    
    try {
      await readersAPI.delete(id);
      loadReaders();
    } catch (error) {
      alert(error.response?.data?.error || 'Ошибка удаления читателя');
    }
  };

  const resetForm = () => {
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: ''
    });
  };

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h2>Читатели</h2>
          <button className="btn btn-primary" onClick={() => { setEditingReader(null); resetForm(); setShowModal(true); }}>
            Добавить читателя
          </button>
        </div>

        <div className="search-bar">
          <input
            type="text"
            placeholder="Поиск по имени или email..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {loading ? (
          <p>Загрузка...</p>
        ) : (
          <table className="table">
            <thead>
              <tr>
                <th>Имя</th>
                <th>Email</th>
                <th>Телефон</th>
                <th>Адрес</th>
                <th>Действия</th>
              </tr>
            </thead>
            <tbody>
              {readers.map(reader => (
                <tr key={reader.id}>
                  <td>{reader.name}</td>
                  <td>{reader.email}</td>
                  <td>{reader.phone || '-'}</td>
                  <td>{reader.address || '-'}</td>
                  <td>
                    <button className="btn btn-secondary btn-small" onClick={() => handleEdit(reader)}>
                      Редактировать
                    </button>
                    <button className="btn btn-danger btn-small" onClick={() => handleDelete(reader.id)}>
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
              <h2>{editingReader ? 'Редактировать читателя' : 'Добавить читателя'}</h2>
              <button className="close-btn" onClick={() => setShowModal(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label>Имя *</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  required
                />
              </div>
              <div className="form-group">
                <label>Телефон</label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Адрес</label>
                <textarea
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  rows="3"
                />
              </div>
              <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end' }}>
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>
                  Отмена
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingReader ? 'Сохранить' : 'Добавить'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Readers;




