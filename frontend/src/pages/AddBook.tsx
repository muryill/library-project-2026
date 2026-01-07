import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';

interface Author { id: number; name: string; }
interface Category { id: number; name: string; }

export default function AddBook() {
  const [title, setTitle] = useState('');
  const [pageCount, setPageCount] = useState('');
  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  
  const [selectedAuthor, setSelectedAuthor] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const navigate = useNavigate();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const authorRes = await api.get('/authors');
        const categoryRes = await api.get('/categories');
        setAuthors(authorRes.data);
        setCategories(categoryRes.data);
      } catch (error) {
        console.error("Veriler yüklenemedi");
      }
    };
    fetchData();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.post('/books', {
        title,
        pageCount: Number(pageCount),
        authorId: Number(selectedAuthor),
        categoryIds: selectedCategories.map(Number)
      });
      alert('Kitap başarıyla eklendi!');
      navigate('/'); 
    } catch (error) {
      alert('Hata oluştu. Lütfen tüm alanları doldurun.');
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value && !selectedCategories.includes(value)) {
      setSelectedCategories([...selectedCategories, value]);
    }
  };

  const removeCategory = (catId: string) => {
    setSelectedCategories(selectedCategories.filter(id => id !== catId));
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Yeni Kitap Ekle</h2>
        <form onSubmit={handleSubmit}>
          <label>Kitap Adı:</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} required />

          <label>Sayfa Sayısı:</label>
          <input type="number" value={pageCount} onChange={e => setPageCount(e.target.value)} required />

          <label>Yazar Seç:</label>
          <select value={selectedAuthor} onChange={e => setSelectedAuthor(e.target.value)} required>
            <option value="">Seçiniz...</option>
            {authors.map(author => (
              <option key={author.id} value={author.id}>{author.name}</option>
            ))}
          </select>

          <label style={{marginTop: '10px', display: 'block'}}>Kategori Seç:</label>
          <select onChange={handleCategoryChange}>
             <option value="">Kategori Ekle...</option>
             {categories.map(cat => (
               <option key={cat.id} value={cat.id}>{cat.name}</option>
             ))}
          </select>

          <div style={{ marginTop: '10px', display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
            {selectedCategories.map(catId => {
               const cat = categories.find(c => c.id.toString() === catId);
               return (
                 <span key={catId} onClick={() => removeCategory(catId)} style={{ 
                   background: '#ddd', padding: '2px 8px', borderRadius: '12px', cursor: 'pointer', fontSize: '12px' 
                 }}>
                   {cat?.name} ✖
                 </span>
               );
            })}
          </div>

          <button type="submit" style={{ marginTop: '20px' }}>Kaydet</button>
        </form>
      </div>
    </div>
  );
}