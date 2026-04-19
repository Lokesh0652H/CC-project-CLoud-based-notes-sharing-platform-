import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, UploadCloud, BookMarked, User, BarChart } from 'lucide-react';
import useStore from '../store/useStore';
import { motion } from 'framer-motion';

const Sidebar = () => {
  const location = useLocation();
  const isSidebarOpen = useStore((state) => state.isSidebarOpen);

  const links = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Upload', path: '/upload', icon: UploadCloud },
    { name: 'Favorites', path: '/favorites', icon: BookMarked },
    { name: 'Profile', path: '/profile', icon: User },
  ];

  return (
    <motion.div 
      initial={{ width: 250 }}
      animate={{ width: isSidebarOpen ? 250 : 80 }}
      className="h-screen bg-card border-r border-border flex flex-col pt-4 pb-8 transition-all relative z-20 shadow-xl"
    >
      <div className="flex items-center justify-center mb-10 h-10">
        {isSidebarOpen ? (
          <h1 className="text-xl font-bold bg-gradient-to-r from-primary to-purple-500 bg-clip-text text-transparent">
            NexusCloud
          </h1>
        ) : (
          <h1 className="text-xl font-bold text-primary">N</h1>
        )}
      </div>

      <nav className="flex-1 flex flex-col gap-2 px-3">
        {links.map((link) => {
          const isActive = location.pathname === link.path;
          const Icon = link.icon;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center gap-4 px-3 py-3 rounded-lg transition-all duration-200 group ${
                isActive ? 'bg-primary/10 text-primary' : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
              }`}
            >
              <Icon size={20} className={isActive ? 'text-primary' : 'group-hover:scale-110 transition-transform'} />
              {isSidebarOpen && (
                <span className="font-medium whitespace-nowrap">{link.name}</span>
              )}
            </Link>
          );
        })}
      </nav>
    </motion.div>
  );
};

export default Sidebar;
