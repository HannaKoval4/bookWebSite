import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useLocation } from 'react-router-dom';
import Books from './components/Books';
import Readers from './components/Readers';
import Loans from './components/Loans';
import Statistics from './components/Statistics';
import './App.css';

function Navigation() {
  const location = useLocation();
  
  return (
    <nav className="nav">
      <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
        Книги
      </Link>
      <Link to="/readers" className={location.pathname === '/readers' ? 'active' : ''}>
        Читатели
      </Link>
      <Link to="/loans" className={location.pathname === '/loans' ? 'active' : ''}>
        Выдача книг
      </Link>
      <Link to="/statistics" className={location.pathname === '/statistics' ? 'active' : ''}>
        Статистика
      </Link>
    </nav>
  );
}

function App() {
  return (
    <Router>
      <div className="App">
        <header className="header">
          <div className="container">
            <h1>Библиотечная система управления</h1>
            <Navigation />
          </div>
        </header>
        <div className="container">
          <Routes>
            <Route path="/" element={<Books />} />
            <Route path="/readers" element={<Readers />} />
            <Route path="/loans" element={<Loans />} />
            <Route path="/statistics" element={<Statistics />} />
          </Routes>
        </div>
      </div>
    </Router>
  );
}

export default App;




