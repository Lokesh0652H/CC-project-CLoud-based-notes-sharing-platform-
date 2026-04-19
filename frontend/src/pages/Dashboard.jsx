import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { Search, Loader2, LayoutGrid, Sparkles, Users } from 'lucide-react';
import NoteCard from '../components/NoteCard';
import { AWS_CONFIG } from '../config/aws.config';
import useStore from '../store/useStore';
import { motion, AnimatePresence } from 'framer-motion';

const Dashboard = () => {
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  
  const searchQuery = useStore((state) => state.searchQuery);

  useEffect(() => {
    fetchNotes();
  }, []);

  const getHeaders = async () => {
    try {
      const session = await fetchAuthSession();
      return {
        'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`,
        'Content-Type': 'application/json'
      };
    } catch {
      return { 'Content-Type': 'application/json' };
    }
  };

  const fetchNotes = async () => {
    setLoading(true);
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const headers = await getHeaders();
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (!response.ok) throw new Error('Failed to fetch notes');
        const data = await response.json();
        setNotes(data || []);
      } else {
        const localMockNotes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
        const defaultMocks = [
          { noteId: '1', title: 'Calculus 101 Notes', subject: 'Mathematics', isFavorite: false, uploadTimestamp: Date.now(), fileUrl: '#' },
          { noteId: '2', title: 'Cloud Architecture & AWS Services', subject: 'Computer Science', isFavorite: true, uploadTimestamp: Date.now() - 86400000, fileUrl: '#' },
          { noteId: '3', title: 'History of Quantum Mechanics', subject: 'Physics', isFavorite: false, uploadTimestamp: Date.now() - (86400000*3), fileUrl: '#' }
        ];
        if (localMockNotes.length > 0) {
          setNotes(localMockNotes);
        } else {
          setNotes(defaultMocks);
          localStorage.setItem('mockNotes', JSON.stringify(defaultMocks));
        }
      }
    } catch (err) {
      console.error(err);
      setError('Could not load notes.');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (noteId) => {
    if (!window.confirm('Delete this note?')) return;
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const headers = await getHeaders();
        await fetch(`${AWS_CONFIG.API.baseUrl}/notes/${noteId}`, { method: 'DELETE', headers });
      }
      const currentMocks = JSON.parse(localStorage.getItem('mockNotes') || '[]');
      localStorage.setItem('mockNotes', JSON.stringify(currentMocks.filter(n => n.noteId !== noteId)));
      setNotes(notes.filter(n => n.noteId !== noteId));
    } catch { alert('Failed to delete note'); }
  };

  const handleToggleFavorite = async (noteId, isFavorite) => {
    try {
      setNotes(notes.map(n => n.noteId === noteId ? { ...n, isFavorite } : n));
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const headers = await getHeaders();
        await fetch(`${AWS_CONFIG.API.baseUrl}/notes/${noteId}/favorite`, {
          method: 'POST', headers, body: JSON.stringify({ isFavorite })
        });
      }
      const currentMocks = JSON.parse(localStorage.getItem('mockNotes') || '[]');
      localStorage.setItem('mockNotes', JSON.stringify(currentMocks.map(n => n.noteId === noteId ? { ...n, isFavorite } : n)));
    } catch {
      setNotes(notes.map(n => n.noteId === noteId ? { ...n, isFavorite: !isFavorite } : n));
    }
  };

  const filteredNotes = notes.filter(note => 
    note.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
    note.subject.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const [isAiModalOpen, setIsAiModalOpen] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiReport, setAiReport] = useState(null);

  const handleGenerateGlobalAI = () => {
     setIsAiModalOpen(true);
     setAiLoading(true);
     setAiReport(null);
     
     // Simulate deep analysis
     setTimeout(() => {
        if (notes.length === 0) {
           setAiReport("You have an empty knowledge vault. Please upload documents so the Nexus-AI can build your personalized learning matrix.");
        } else {
           const subCount = {};
           notes.forEach(n => { subCount[n.subject] = (subCount[n.subject] || 0) + 1; });
           const topSub = Object.keys(subCount).sort((a,b)=>subCount[b]-subCount[a])[0];
           
           setAiReport(`Nexus-AI has successfully mapped your repository containing ${notes.length} documents. We detect a heavy focus on "${topSub}" studies. Based on your indexing velocity, you are establishing a solid knowledge base. Consider uploading more interdisciplinary materials to build a holistic AI connection graph.`);
        }
        setAiLoading(false);
     }, 3000);
  };

  const handleShareToClan = async (note, clan) => {
    // Mock sharing to clan - in real app, this would call backend API
    console.log(`Shared "${note.title}" to clan "${clan.name}"`);
    
    // You could show a success notification here
    alert(`Successfully shared "${note.title}" to ${clan.name}!`);
  };

  return (
    <div className="py-6 flex flex-col gap-8 h-full">
            
      {/* Global AI Summary Modal */}
      <AnimatePresence>
         {isAiModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
               <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} exit={{opacity:0, scale:0.9}} className="glass-panel w-full max-w-lg p-8 rounded-[2rem] border border-purple-500/30 relative overflow-hidden shadow-2xl shadow-purple-500/20">
                  <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-purple-500 to-transparent"></div>
                  
                  <div className="flex justify-between items-start mb-6">
                     <h2 className="text-2xl font-bold flex items-center gap-2"><Sparkles className="text-purple-500"/> Platform Analytics AI</h2>
                     <button onClick={()=>setIsAiModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full transition-colors">✕</button>
                  </div>
                  
                  {aiLoading ? (
                     <div className="flex flex-col items-center justify-center py-12 gap-4">
                        <div className="relative w-16 h-16">
                           <div className="absolute inset-0 border-4 border-purple-500/30 border-t-purple-500 rounded-full animate-spin"></div>
                           <Sparkles className="absolute inset-0 m-auto text-purple-500 animate-pulse" size={24}/>
                        </div>
                        <p className="text-muted-foreground font-medium animate-pulse">Running semantic analysis on {notes.length} documents...</p>
                     </div>
                  ) : (
                     <div className="bg-black/20 p-5 rounded-2xl border border-white/5 relative">
                        <p className="text-foreground/90 font-medium leading-relaxed">{aiReport}</p>
                     </div>
                  )}
               </motion.div>
            </div>
         )}
      </AnimatePresence>

      <motion.div initial={{opacity:0, y:-10}} animate={{opacity:1, y:0}} className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-bold tracking-tight bg-gradient-to-br from-foreground to-foreground/70 bg-clip-text text-transparent">Notes Hub</h1>
          <p className="text-muted-foreground mt-1 text-sm md:text-base">Your digital knowledge vault, powered by cloud.</p>
        </div>
        
        <div className="hidden md:flex gap-2">
          <button onClick={handleGenerateGlobalAI} className="flex items-center gap-2 bg-primary/10 text-primary hover:bg-primary/20 px-4 py-2 rounded-full font-medium transition-colors text-sm border border-primary/20 shadow-[0_0_15px_rgba(59,130,246,0.3)] hover:shadow-[0_0_20px_rgba(59,130,246,0.5)]">
            <Sparkles size={16} /> AI Summary Run
          </button>
        </div>
      </motion.div>

      {error ? (
        <div className="glass-panel p-6 border-destructive/30 text-destructive">{error}</div>
      ) : loading ? (
        <div className="flex-1 flex flex-col items-center justify-center gap-4 text-muted-foreground">
          <Loader2 size={40} className="animate-spin text-primary" />
          <p className="animate-pulse">Syncing encrypted payloads...</p>
        </div>
      ) : filteredNotes.length === 0 ? (
        <motion.div initial={{opacity:0, scale:0.9}} animate={{opacity:1, scale:1}} className="flex flex-col items-center justify-center h-64 glass-panel border border-dashed rounded-3xl mt-8">
          <LayoutGrid size={48} className="text-muted-foreground/30 mb-4" />
          <h3 className="text-lg font-semibold text-foreground">No notes found</h3>
          <p className="text-muted-foreground text-sm">Upload a new document or adjust your search.</p>
        </motion.div>
      ) : (
        <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <AnimatePresence>
            {filteredNotes.map((note) => (
              <NoteCard 
                key={note.noteId} 
                note={note} 
                onDelete={handleDelete} 
                onToggleFavorite={handleToggleFavorite} 
                onShareToClan={handleShareToClan}
              />
            ))}
          </AnimatePresence>
        </motion.div>
      )}
    </div>
  );
};

export default Dashboard;
