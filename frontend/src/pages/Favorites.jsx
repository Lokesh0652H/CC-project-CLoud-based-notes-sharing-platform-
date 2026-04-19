import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { Loader2, LayoutGrid, Heart } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import { AWS_CONFIG } from '../config/aws.config';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

const Favorites = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  
  const searchQuery = useStore((state) => state.searchQuery);

  useEffect(() => {
    fetchNotes();
  }, []);

  const fetchNotes = async () => {
    setLoading(true);
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (!response.ok) throw new Error('Failed to fetch');
        const data = await response.json();
        setNotes((data || []).filter(n => n.isFavorite));
      } else {
        const localMockNotes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
        setNotes(localMockNotes.filter(n => n.isFavorite));
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleToggleFavorite = async (noteId, isFavorite) => {
    // If unfavorited here, remove from local list instantly
    setNotes(notes.filter(n => n.noteId !== noteId));
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        await fetch(`${AWS_CONFIG.API.baseUrl}/notes/${noteId}/favorite`, {
          method: 'POST', headers, body: JSON.stringify({ isFavorite })
        });
      }
      const currentMocks = JSON.parse(localStorage.getItem('mockNotes') || '[]');
      localStorage.setItem('mockNotes', JSON.stringify(currentMocks.map(n => n.noteId === noteId ? { ...n, isFavorite } : n)));
    } catch {
       fetchNotes(); // rollback
    }
  };

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    note.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="py-6 flex flex-col gap-8 h-full">
      <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} className="flex items-end gap-3">
        <Heart size={32} className="text-red-500 fill-red-500 mb-1 drop-shadow-md" />
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Favorites</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Your highly valued notes.</p>
        </div>
      </motion.div>

      {loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-muted-foreground">
          <Loader2 size={40} className="animate-spin text-primary" />
        </div>
      ) : filteredNotes.length === 0 ? (
        <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="flex flex-col items-center justify-center h-64 glass-panel border border-dashed rounded-3xl mt-8">
          <LayoutGrid size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">No favorites yet</h3>
          <p className="text-muted-foreground text-sm">Heart a note from the dashboard to see it here.</p>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <NoteCard 
                key={note.noteId} 
                note={note} 
                onDelete={()=>{}} // usually you dont delete from favorites view
                onToggleFavorite={handleToggleFavorite} 
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default Favorites;
