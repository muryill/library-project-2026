import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api from '../api';

interface Author { id: number; name: string; }
interface Category { id: number; name: string; }

export default function EditBook() {
  const { id } = useParams(); 
  const navigate = useNavigate();

  const [title, setTitle] = useState('');
  const [pageCount, setPageCount] = useState('');
  const [selectedAuthor, setSelectedAuthor] = useState<string>('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);

  const [authors, setAuthors] = useState<Author[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [authRes, catRes, bookRes] = await Promise.all([
          api.get('/authors'),
          api.get('/categories'),
          api.get(`/books/${id}`)
        ]);

        setAuthors(authRes.data);
        setCategories(catRes.data);

        const book = bookRes.data;
        setTitle(book.title);
        setPageCount(book.pageCount);
        setSelectedAuthor(book.author?.id.toString() || '');
        setSelectedCategories(book.categories.map((c: any) => c.id.toString()));

      } catch (error) {
        alert("Veriler yüklenemedi.");
        navigate('/');
      }
    };
    fetchData();
  }, [id, navigate]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await api.patch(`/books/${id}`, {
        title,
        pageCount: Number(pageCount),
        authorId: Number(selectedAuthor),
        categoryIds: selectedCategories.map(Number)
      });
      alert('Kitap güncellendi!');
      navigate('/'); 
    } catch (error) {
      alert('Güncelleme hatası.');
    }
  };

  const handleCategoryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = e.target.value;
    if (value && !selectedCategories.includes(value)) {
      setSelectedCategories([...selectedCategories, value]);
    }
  };

  const removeCategory = (catId: string) => {
    setSelectedCategories(selectedCategories.filter(c => c !== catId));
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Kitabı Düzenle</h2>
        <form onSubmit={handleSubmit}>
          <label>Kitap Adı:</label>
          <input type="text" value={title} onChange={e => setTitle(e.target.value)} required />

          <label>Sayfa Sayısı:</label>
          <input type="number" value={pageCount} onChange={e => setPageCount(e.target.value)} required />

          <label>Yazar:</label>
          <select value={selectedAuthor} onChange={e => setSelectedAuthor(e.target.value)} required>
            <option value="">Seçiniz...</option>
            {authors.map(author => (
              <option key={author.id} value={author.id}>{author.name}</option>
            ))}
          </select>

          <label style={{marginTop: '10px', display: 'block'}}>Kategori Ekle:</label>
          <select onChange={handleCategoryChange}>
             <option value="">Kategori Seç...</option>
             {categories.map(cat => (
               <option key={cat.id} value={cat.id}>{cat.name}</option>
             ))}
          </select>

          <div style={{ marginTop: '10px' }}>
            <strong>Seçili Kategoriler:</strong>
            <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap', marginTop: '5px' }}>
              {selectedCategories.map(catId => {
                const catName = categories.find(c => c.id.toString() === catId)?.name;
                return (
                  <span key={catId} onClick={() => removeCategory(catId)} style={{ 
                    background: '#ddd', padding: '2px 8px', borderRadius: '10px', cursor: 'pointer', fontSize: '12px'
                  }}>
                    {catName} ✖
                  </span>
                )
              })}
            </div>
          </div>

          <button type="submit" style={{ marginTop: '20px', background: '#f39c12' }}>Güncelle</button>
        </form>
      </div>
    </div>
  );
}