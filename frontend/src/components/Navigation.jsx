import { Link, useLocation } from 'react-router-dom';
import { signOut } from 'aws-amplify/auth';
import { Cloud, Upload, LogOut, LayoutDashboard, User, BarChart3, Settings, Bell, Tag, Activity, Share2, Search as SearchIcon, Users } from 'lucide-react';
import './Navigation.css';

const Navigation = ({ onLogout }) => {
  const location = useLocation();

  const handleLogout = async () => {
    try {
      await signOut();
      onLogout();
    } catch (error) {
      console.error('Error signing out: ', error);
      // Even if it fails (not configured locally), we simulate logout
      onLogout();
    }
  };

  return (
    <nav className="glass-nav">
      <div className="nav-container">
        <div className="nav-brand">
          <Cloud className="brand-icon" size={28} />
          <h1>NexusCloud</h1>
        </div>
        
        <div className="nav-links">
          <Link 
            to="/" 
            className={`nav-item ${location.pathname === '/' ? 'active' : ''}`}
          >
            <LayoutDashboard size={18} />
            <span>Dashboard</span>
          </Link>
          <Link 
            to="/upload" 
            className={`nav-item ${location.pathname === '/upload' ? 'active' : ''}`}
          >
            <Upload size={18} />
            <span>Upload</span>
          </Link>
          <Link 
            to="/profile" 
            className={`nav-item ${location.pathname === '/profile' ? 'active' : ''}`}
          >
            <User size={18} />
            <span>Profile</span>
          </Link>
          <Link 
            to="/categories" 
            className={`nav-item ${location.pathname === '/categories' ? 'active' : ''}`}
          >
            <Tag size={18} />
            <span>Categories</span>
          </Link>
          <Link 
            to="/clans" 
            className={`nav-item ${location.pathname === '/clans' ? 'active' : ''}`}
          >
            <Users size={18} />
            <span>Clans</span>
          </Link>
          <Link 
            to="/activity" 
            className={`nav-item ${location.pathname === '/activity' ? 'active' : ''}`}
          >
            <Activity size={18} />
            <span>Activity</span>
          </Link>
          <Link 
            to="/share" 
            className={`nav-item ${location.pathname === '/share' ? 'active' : ''}`}
          >
            <Share2 size={18} />
            <span>Share</span>
          </Link>
        </div>
        
        <div className="nav-actions">
          <button className="nav-action-btn" title="Notifications">
            <Bell size={18} />
            <span className="notification-badge">3</span>
          </button>
          <button className="nav-action-btn" title="Settings">
            <Settings size={18} />
          </button>
          <button onClick={handleLogout} className="btn-secondary logout-btn">
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation;
