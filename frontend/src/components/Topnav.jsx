import { Search, Bell, Sun, Moon, Menu } from 'lucide-react';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

const Topnav = ({ onLogout }) => {
  const { theme, toggleTheme, toggleSidebar, searchQuery, setSearchQuery, notifications } = useStore();
  const [showNotifications, setShowNotifications] = useState(false);
  const unreadCount = notifications.filter(n => !n.read).length;

  return (
    <div className="h-16 border-b border-border bg-background/80 backdrop-blur-md sticky top-0 z-30 flex items-center justify-between px-6 shadow-sm">
      <div className="flex items-center gap-4 flex-1">
        <button onClick={toggleSidebar} className="p-2 rounded-full hover:bg-white/10 transition-colors text-foreground">
          <Menu size={20} />
        </button>
        
        <div className="relative w-full max-w-md hidden md:block">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={16} className="text-muted-foreground" />
          </div>
          <input
            type="text"
            className="w-full bg-secondary/50 border border-border text-foreground rounded-full py-2 pl-10 pr-4 focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
            placeholder="Search notes globally..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Theme Toggle */}
        <button onClick={toggleTheme} className="p-2 rounded-full hover:bg-white/10 transition-colors text-foreground">
          {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
        </button>

        {/* Notifications */}
        <div className="relative">
          <button onClick={() => setShowNotifications(!showNotifications)} className="p-2 rounded-full hover:bg-white/10 transition-colors text-foreground relative">
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute top-1 right-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-background"></span>
            )}
          </button>
          
          <AnimatePresence>
            {showNotifications && (
              <motion.div 
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className="absolute right-0 mt-2 w-72 glass-panel rounded-xl overflow-hidden shadow-2xl border border-white/10"
              >
                <div className="p-3 border-b border-border bg-secondary/50 font-medium">Notifications</div>
                <div className="max-h-64 overflow-y-auto p-2 flex flex-col gap-1">
                  {notifications.map(n => (
                    <div key={n.id} className="text-sm p-3 hover:bg-white/5 rounded-lg cursor-pointer">
                      <div className="flex justify-between items-start">
                        <span className="text-foreground">{n.text}</span>
                        {!n.read && <span className="w-2 h-2 rounded-full bg-primary mt-1 flex-shrink-0"></span>}
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Avatar Dropdown stub */}
        <div className="relative group cursor-pointer">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-primary to-purple-600 flex items-center justify-center text-white font-bold shadow-md hover:shadow-lg transition-transform hover:scale-105">
            U
          </div>
          <div className="absolute right-0 mt-2 w-48 glass-panel rounded-xl hidden group-hover:block border border-border overflow-hidden">
             <button className="w-full text-left px-4 py-3 hover:bg-white/10 transition-colors text-sm text-foreground">Profile Settings</button>
             <button onClick={onLogout} className="w-full text-left px-4 py-3 hover:bg-red-500/20 text-red-500 transition-colors text-sm">Sign Out</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Topnav;
