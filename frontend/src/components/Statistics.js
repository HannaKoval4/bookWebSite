import React, { useState, useEffect } from 'react';
import { statisticsAPI } from '../services/api';

function Statistics() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadStatistics();
  }, []);

  const loadStatistics = async () => {
    try {
      setLoading(true);
      const response = await statisticsAPI.get();
      setStats(response.data);
    } catch (error) {
      console.error('Error loading statistics:', error);
      alert('Ошибка загрузки статистики');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="card"><p>Загрузка...</p></div>;
  }

  if (!stats) {
    return <div className="card"><p>Нет данных</p></div>;
  }

  return (
    <div>
      <h2 style={{ marginBottom: '20px' }}>Статистика библиотеки</h2>
      
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Всего книг</h3>
          <div className="value">{stats.total_books}</div>
        </div>
        <div className="stat-card">
          <h3>Всего читателей</h3>
          <div className="value">{stats.total_readers}</div>
        </div>
        <div className="stat-card">
          <h3>Активных выдач</h3>
          <div className="value">{stats.active_loans}</div>
        </div>
        <div className="stat-card">
          <h3>Просроченных</h3>
          <div className="value" style={{ color: stats.overdue_loans > 0 ? '#e74c3c' : '#2c3e50' }}>
            {stats.overdue_loans}
          </div>
        </div>
        <div className="stat-card">
          <h3>Всего экземпляров</h3>
          <div className="value">{stats.total_copies}</div>
        </div>
        <div className="stat-card">
          <h3>Доступно</h3>
          <div className="value">{stats.available_copies}</div>
        </div>
      </div>

      {Object.keys(stats.genre_stats).length > 0 && (
        <div className="card">
          <h3>Книги по жанрам</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Жанр</th>
                <th>Количество</th>
              </tr>
            </thead>
            <tbody>
              {Object.entries(stats.genre_stats)
                .sort((a, b) => b[1] - a[1])
                .map(([genre, count]) => (
                  <tr key={genre}>
                    <td>{genre}</td>
                    <td>{count}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

export default Statistics;




