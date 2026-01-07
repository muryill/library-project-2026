import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import type { ReactNode } from 'react';

import Login from './pages/Login';
import Register from './pages/Register';
import BookList from './pages/BookList';
import AddBook from './pages/AddBook';
import Users from './pages/Users';
import EditBook from './pages/EditBook'; 

const PrivateRoute = ({ children }: { children: ReactNode }) => {
  const token = localStorage.getItem('token');
  return token ? children : <Navigate to="/login" />;
};

function App() {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          <Route 
            path="/" 
            element={
              <PrivateRoute>
                <BookList />
              </PrivateRoute>
            } 
          />
          
          <Route 
            path="/add-book" 
            element={
              <PrivateRoute>
                <AddBook />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/edit-book/:id" 
            element={
              <PrivateRoute>
                <EditBook />
              </PrivateRoute>
            } 
          />

          <Route 
            path="/users" 
            element={
              <PrivateRoute>
                <Users />
              </PrivateRoute>
            } 
          />

        </Routes>
      </Router>
    </AuthProvider>
  );
}

export default App;