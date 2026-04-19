import { create } from 'zustand';
import { persist } from 'zustand/middleware';

const useStore = create(
  persist(
    (set) => ({
      theme: 'dark', // default to dark per instructions
      toggleTheme: () => set((state) => ({ theme: state.theme === 'dark' ? 'light' : 'dark' })),
      setTheme: (theme) => set({ theme }),
      
      searchQuery: '',
      setSearchQuery: (query) => set({ searchQuery: query }),

      notifications: [
        { id: '1', text: 'Welcome to CloudNotes Premium!', read: false },
        { id: '2', text: 'Checkout our new AI Summary feature.', read: false }
      ],
      markNotificationRead: (id) => set((state) => ({
        notifications: state.notifications.map((n) => n.id === id ? { ...n, read: true } : n)
      })),
      
      isSidebarOpen: true,
      toggleSidebar: () => set((state) => ({ isSidebarOpen: !state.isSidebarOpen }))
    }),
    {
      name: 'notes-app-storage',
      partialize: (state) => ({ theme: state.theme }) // Only persist theme
    }
  )
);

export default useStore;
