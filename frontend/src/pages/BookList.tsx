import { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

interface Book {
  id: number;
  title: string;
  author: { name: string };
  categories: { name: string }[];
}

export default function BookList() {
  const [books, setBooks] = useState<Book[]>([]);
  const { user, logout } = useContext(AuthContext);
  const navigate = useNavigate();

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const res = await api.get('/books');
      setBooks(res.data);
    } catch (error) {
      console.error(error);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Bu kitabı silmek istediğine emin misin?")) return;
    try {
      await api.delete(`/books/${id}`);
      setBooks(books.filter(book => book.id !== id));
      alert("Kitap silindi.");
    } catch (error) {
      alert("Silme başarısız. Yetkiniz olmayabilir.");
    }
  };

  return (
    <div>
      <nav className="navbar">
        <h3>Kütüphane Sistemi</h3>
        <div>
            {user?.role === 'admin' && (
               <button 
                 onClick={() => navigate('/users')} 
                 style={{ marginRight: '10px', background: '#f39c12', color: 'white' }}
               >
                 👥 Kullanıcıları Yönet
               </button>
            )}

            <span style={{ marginRight: '15px' }}>
              Merhaba, {user?.username} ({user?.role === 'admin' ? 'Yönetici' : 'Üye'})
            </span>
            <button onClick={logout} style={{ background: '#e74c3c' }}>Çıkış</button>
        </div>
      </nav>

      <div className="container">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
          <h1>Kitap Listesi</h1>
          
          {user?.role === 'admin' && (
            <button onClick={() => navigate('/add-book')}>+ Yeni Kitap Ekle</button>
          )}
        </div>
        
        {books.length === 0 ? (
          <div className="card">
            <p style={{ textAlign: 'center', color: '#777' }}>Henüz hiç kitap yok.</p>
          </div>
        ) : (
          <div className="book-grid">
            {books.map((book) => (
              <div key={book.id} className="card">
                <h3 style={{ marginTop: 0 }}>{book.title}</h3>
                <p><strong>Yazar:</strong> {book.author?.name || 'Bilinmiyor'}</p>
                <p><strong>Kategoriler:</strong> {book.categories?.map(c => c.name).join(', ') || 'Yok'}</p>
                
                {user?.role === 'admin' && (
                  <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
                    <button 
                      onClick={() => navigate(`/edit-book/${book.id}`)} 
                      style={{ background: '#f1c40f', color: '#000', fontSize: '14px', padding: '5px 10px', flex: 1 }}
                    >
                      ✏️ Düzenle
                    </button>
                    
                    <button 
                      onClick={() => handleDelete(book.id)} 
                      style={{ background: '#e74c3c', color: '#fff', fontSize: '14px', padding: '5px 10px', flex: 1 }}
                    >
                      🗑️ Sil
                    </button>
                  </div>
                )}
                
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}