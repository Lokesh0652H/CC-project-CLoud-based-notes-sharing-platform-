import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { getCurrentUser } from 'aws-amplify/auth';
import useStore from './store/useStore';
import { AWS_CONFIG } from './config/aws.config';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Login from './pages/Login';
import Upload from './pages/Upload';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Categories from './pages/Categories';
import ActivityPage from './pages/Activity';
import Share from './pages/Share';
import Clans from './pages/Clans';
import NoteDetail from './pages/NoteDetail';

// Minimal Auth Guard
const ProtectedRoute = ({ children, isAuthenticated, onLogout }) => {
  if (isAuthenticated === null) return <div className="h-screen w-screen flex items-center justify-center bg-background text-foreground"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div></div>;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  return <Layout onLogout={onLogout}>{children}</Layout>;
};

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(null);
  const theme = useStore((state) => state.theme);

  useEffect(() => {
    // Clear this tab's session on initial load to guarantee the Login page shows.
    if (!AWS_CONFIG?.Auth?.Cognito?.userPoolId || AWS_CONFIG.Auth.Cognito.userPoolId.includes('xxxxx')) {
      sessionStorage.removeItem('userEmail');
    }
    checkAuth();
  }, []);

  useEffect(() => {
    if (theme === 'light') {
      document.body.classList.add('theme-light');
      document.documentElement.classList.add('theme-light');
    } else {
      document.body.classList.remove('theme-light');
      document.documentElement.classList.remove('theme-light');
    }
  }, [theme]);

  const checkAuth = async () => {
    try {
      await getCurrentUser();
      setIsAuthenticated(true);
    } catch {
      setIsAuthenticated(false);
    }
  };

  return (
    <div className={`${theme === 'light' ? 'theme-light' : 'theme-dark'} text-foreground bg-background font-sans antialiased h-screen w-screen overflow-hidden`}>
      <Routes>
        <Route path="/login" element={<Login onLogin={() => setIsAuthenticated(true)} />} />
        
        <Route path="/" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Dashboard /></ProtectedRoute>} />
        <Route path="/upload" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Upload /></ProtectedRoute>} />
        <Route path="/favorites" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Favorites /></ProtectedRoute>} />
        <Route path="/categories" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Categories /></ProtectedRoute>} />
        <Route path="/clans" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Clans /></ProtectedRoute>} />
        <Route path="/activity" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><ActivityPage /></ProtectedRoute>} />
        <Route path="/share" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Share /></ProtectedRoute>} />
        <Route path="/profile" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><Profile /></ProtectedRoute>} />
        <Route path="/note/:id" element={<ProtectedRoute isAuthenticated={isAuthenticated} onLogout={() => setIsAuthenticated(false)}><NoteDetail /></ProtectedRoute>} />
      </Routes>
    </div>
  );
}

export default App;
