import { useEffect, useState, useContext } from 'react';
import api from '../api';
import { AuthContext } from '../context/AuthContext';

interface User {
  id: number;
  username: string;
  role: string;
}

export default function Users() {
  const [users, setUsers] = useState<User[]>([]);
  const { user: currentUser } = useContext(AuthContext);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await api.get('/users');
      setUsers(res.data);
    } catch (error) {
      alert("Kullanıcı listesi çekilemedi.");
    }
  };

  const changeRole = async (id: number, newRole: string) => {
    const action = newRole === 'admin' ? "Yönetici (Admin) yapmak" : "Yetkisini alıp Üye (Member) yapmak";
    if (!confirm(`Bu kullanıcıyı ${action} istediğine emin misin?`)) return;
    
    try {
      await api.patch(`/users/${id}/role`, { role: newRole });
      alert(`İşlem başarılı! Kullanıcı artık: ${newRole}`);
      fetchUsers();
    } catch (error) {
      alert("İşlem başarısız.");
    }
  };

  return (
    <div className="container">
      <div className="card">
        <h2>Kullanıcı Yönetimi</h2>
        <p>Buradan üyelere yetki verebilir veya yetkilerini geri alabilirsin.</p>
        
        <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '20px' }}>
          <thead>
            <tr style={{ textAlign: 'left', borderBottom: '2px solid #ddd' }}>
              <th style={{ padding: '10px' }}>ID</th>
              <th style={{ padding: '10px' }}>Kullanıcı Adı</th>
              <th style={{ padding: '10px' }}>Rol</th>
              <th style={{ padding: '10px' }}>İşlem</th>
            </tr>
          </thead>
          <tbody>
            {users.map(u => (
              <tr key={u.id} style={{ borderBottom: '1px solid #eee' }}>
                <td style={{ padding: '10px' }}>{u.id}</td>
                <td style={{ padding: '10px' }}>
                  {u.username} 
                  {currentUser?.username === u.username && <span style={{fontSize:'10px', color:'green'}}> (Sen)</span>}
                </td>
                <td style={{ padding: '10px' }}>
                  <span style={{ 
                    padding: '4px 8px', 
                    borderRadius: '4px', 
                    background: u.role === 'admin' ? '#28a745' : '#6c757d',
                    color: 'white',
                    fontSize: '12px'
                  }}>
                    {u.role}
                  </span>
                </td>
                <td style={{ padding: '10px' }}>
                  {currentUser?.username !== u.username && (
                    <>
                      {u.role !== 'admin' ? (
                        <button 
                          onClick={() => changeRole(u.id, 'admin')}
                          style={{ fontSize: '12px', padding: '5px 10px', background: '#28a745' }}
                        >
                          Admin Yap ⬆️
                        </button>
                      ) : (
                        <button 
                          onClick={() => changeRole(u.id, 'member')}
                          style={{ fontSize: '12px', padding: '5px 10px', background: '#dc3545' }}
                        >
                          Yetkiyi Al ⬇️
                        </button>
                      )}
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      
      <a href="/" style={{ display: 'inline-block', marginTop: '20px' }}>&larr; Kitap Listesine Dön</a>
    </div>
  );
}