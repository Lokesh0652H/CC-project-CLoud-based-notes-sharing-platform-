import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Sparkles, Send, MessageSquare, Loader2, Bot, Bookmark, FileType, Search, ExternalLink } from 'lucide-react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { AWS_CONFIG } from '../config/aws.config';

const NoteDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [note, setNote] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [comments, setComments] = useState([]);
  const [newComment, setNewComment] = useState('');
  
  const [aiLoading, setAiLoading] = useState(false);
  const [aiSummary, setAiSummary] = useState('');

  useEffect(() => {
    fetchNote();
    loadComments();
  }, [id]);

  const fetchNote = async () => {
    setLoading(true);
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (response.ok) {
           const notes = await response.json();
           setNote(notes.find(n => n.noteId === id));
        }
      } else {
        const localMockNotes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
        setNote(localMockNotes.find(n => n.noteId === id));
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const loadComments = () => {
    const saved = localStorage.getItem(`comments_${id}`);
    if (saved) setComments(JSON.parse(saved));
  };

  const handleAddComment = (e) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    const updated = [...comments, { id: Date.now(), text: newComment, user: 'You', timestamp: new Date().toLocaleTimeString() }];
    setComments(updated);
    localStorage.setItem(`comments_${id}`, JSON.stringify(updated));
    setNewComment('');
  };

  const handleGenerateAI = async () => {
    setAiLoading(true);
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 
          'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 
          'Content-Type': 'application/json' 
        };
        
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/generate-summary`, {
          method: 'POST',
          headers,
          body: JSON.stringify({ noteId: id })
        });
        
        if (response.ok) {
          const data = await response.json();
          setAiSummary(data.summary);
        } else {
          throw new Error('Failed to generate summary');
        }
      } else {
        // Fallback mock for development
        const mockSummary = `# Comprehensive Analysis: ${note?.title}

## Document Overview
This document titled "${note?.title}" is a significant contribution to the field of ${note?.subject}. The material appears to be structured in a logical progression, making it suitable for both beginners and advanced learners seeking to deepen their understanding.

## Key Concepts and Themes
The primary focus revolves around fundamental principles that establish a strong foundation in ${note?.subject}. Several key themes emerge throughout the content:
- Core theoretical frameworks that underpin the subject matter
- Practical applications and real-world implementations
- Advanced concepts that build upon basic principles
- Interdisciplinary connections to related fields

## Structure and Organization
The document follows a well-organized format that guides readers through complex topics systematically. Each section builds upon previous knowledge, creating a cohesive learning experience that enhances retention and understanding.

## Important Findings and Conclusions
Several critical insights are presented that challenge conventional thinking and offer new perspectives on ${note?.subject}. These findings have significant implications for both academic study and practical application.

## Educational Value and Target Audience
This material is particularly valuable for students and professionals looking to:
- Gain comprehensive understanding of ${note?.subject}
- Develop practical skills applicable to real-world scenarios
- Prepare for advanced studies or professional examinations
- Stay current with latest developments in the field

## Study Recommendations
For optimal learning outcomes, it is recommended to:
- Review the material in sequential order
- Take detailed notes on key concepts
- Practice applying the principles through exercises
- Connect the content to personal experiences and observations

## Integration with Broader Curriculum
This document serves as an excellent complement to other materials in your learning repository, providing unique perspectives and insights that enhance overall understanding of ${note?.subject}.

## Future Learning Paths
Based on the content covered, recommended next steps include exploring advanced topics, related interdisciplinary subjects, and practical applications of the concepts presented.`;
        
        setAiSummary(mockSummary);
      }
    } catch (error) {
      console.error('Error generating AI summary:', error);
      setAiSummary('Unable to generate summary at this time. Please try again later.');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="h-full flex items-center justify-center"><Loader2 size={40} className="animate-spin text-primary" /></div>;
  if (!note) return <div className="h-full flex items-center justify-center flex-col text-muted-foreground"><h2 className="text-2xl font-bold">Note Not Found</h2><button onClick={()=>navigate('/')} className="mt-4 text-primary underline">Return to Dashboard</button></div>;

  return (
    <div className="py-6 flex flex-col gap-6 lg:h-[calc(100vh-8rem)]">
      <div className="flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="p-3 bg-secondary text-secondary-foreground rounded-full hover:bg-secondary/80 transition-all hover:scale-110 border border-white/5 shadow-md">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-3xl lg:text-4xl font-extrabold text-foreground truncate drop-shadow-md">{note.title}</h1>
          <div className="flex items-center gap-2 mt-1">
             <span className="px-3 py-1 bg-primary/10 text-primary border border-primary/20 rounded-full text-xs font-bold uppercase tracking-wider">{note.subject}</span>
             <span className="text-muted-foreground text-sm font-medium">Uploaded on {new Date(parseInt(note.uploadTimestamp)).toLocaleDateString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 flex-1 min-h-0">
        
        {/* Left Column: Visual Data Area */}
        <div className="lg:col-span-2 glass-panel rounded-[2.5rem] overflow-hidden flex flex-col relative border border-white/10 shadow-2xl">
          <div className="bg-secondary/80 backdrop-blur-md border-b border-white/5 p-4 flex justify-between items-center z-10 shadow-sm relative">
            <div className="flex items-center gap-3">
               <div className="p-2 bg-primary/20 text-primary rounded-xl"><FileType size={20}/></div>
               <div>
                  <span className="font-bold text-foreground text-sm">Secure Viewer</span>
                  <p className="text-xs text-muted-foreground line-clamp-1">{note.fileUrl !== '#' ? note.fileUrl : 'Encrypted Proxy Hook'}</p>
               </div>
            </div>
            <div className="flex gap-2">
               <button className="w-10 h-10 flex items-center justify-center bg-white/5 hover:bg-white/10 text-foreground rounded-full transition-colors"><Search size={16}/></button>
               <a href={note.fileUrl} download={note.title || "download"} target="_blank" rel="noopener noreferrer" className="px-5 py-2.5 bg-gradient-to-r from-primary to-purple-600 text-white rounded-full text-sm font-bold shadow-lg shadow-primary/25 transition-all active:scale-95 flex items-center gap-2">
                 Download Raw <ExternalLink size={14}/>
               </a>
            </div>
          </div>
          
          <div className="flex-1 min-h-[300px] flex items-center justify-center bg-[#0a0a0c] relative overflow-hidden group">
            {note.fileUrl !== '#' && (note.fileUrl.match(/\.(jpeg|jpg|gif|png|blob)$/) != null || note.fileUrl.startsWith('blob:') || note.fileUrl.startsWith('data:image')) ? (
               <img src={note.fileUrl} alt="Preview" className="max-w-full max-h-full object-contain drop-shadow-2xl z-10" />
            ) : (
               <div className="text-center text-muted-foreground">
                  <div className="w-full max-w-md mx-auto aspect-[1/1.4] bg-white/5 border border-white/10 rounded-xl shadow-2xl flex flex-col p-8 relative overflow-hidden group-hover:border-primary/30 transition-colors">
                     <div className="w-3/4 h-6 bg-white/10 rounded-md mb-8 animate-pulse"></div>
                     <div className="w-full h-3 bg-white/5 rounded-md mb-4 animate-pulse"></div>
                     <div className="w-full h-3 bg-white/5 rounded-md mb-4 animate-pulse"></div>
                     <div className="w-5/6 h-3 bg-white/5 rounded-md mb-4 animate-pulse"></div>
                     <div className="w-full h-3 bg-white/5 rounded-md mb-4 animate-pulse"></div>
                     <div className="w-4/6 h-3 bg-white/5 rounded-md mb-12 animate-pulse"></div>
                     
                     <div className="mt-auto w-full flex justify-center">
                        <Bookmark size={48} className="text-primary/20 group-hover:text-primary/40 transition-colors" />
                     </div>
                  </div>
               </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-tr from-primary/5 via-transparent to-purple-500/5 pointer-events-none"></div>
          </div>
        </div>

        {/* Right Column: AI & Social */}
        <div className="flex flex-col gap-8 min-h-0 h-full overflow-y-auto pr-2 pb-10">
           
           {/* AI Summary Section */}
           <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} className="glass-panel p-6 rounded-[2rem] relative overflow-hidden shrink-0 border border-purple-500/20 shadow-xl shadow-purple-500/5">
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-purple-500/20 blur-3xl rounded-full pointer-events-none"></div>
              <h3 className="font-extrabold text-xl mb-4 flex items-center gap-2 text-foreground tracking-tight">
                 <Bot size={24} className="text-purple-500 drop-shadow-[0_0_10px_rgba(168,85,247,0.5)]" /> Nexus-AI Insights
              </h3>
              
              {!aiSummary ? (
                <div className="flex flex-col gap-4 relative z-10">
                  <p className="text-sm text-muted-foreground font-medium">Unlock an intelligently generated synopsis of this note's metadata and structured references instantly.</p>
                  <button 
                    onClick={handleGenerateAI} 
                    disabled={aiLoading}
                    className="flex justify-center items-center gap-2 w-full py-3.5 rounded-2xl bg-purple-600 hover:bg-purple-500 text-white font-bold transition-all shadow-lg shadow-purple-600/30 disabled:opacity-75 disabled:cursor-wait active:scale-[0.98] overflow-hidden relative"
                  >
                    {aiLoading ? (
                       <>
                         <div className="absolute inset-0 bg-white/20 animate-pulse"></div>
                         <Loader2 size={20} className="animate-spin relative z-10" /> <span className="relative z-10 tracking-widest uppercase text-xs">Synthesizing Data...</span>
                       </>
                    ) : (
                       <><Sparkles size={20} /> Generate Summary</>
                    )}
                  </button>
                </div>
              ) : (
                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="relative z-10">
                  <div className="bg-black/30 p-5 rounded-2xl border border-purple-500/30 backdrop-blur-md relative max-h-96 overflow-y-auto">
                     <Sparkles size={16} className="text-purple-400 absolute top-3 right-3 opacity-50" />
                     <div className="text-sm text-foreground/90 leading-relaxed font-medium whitespace-pre-wrap">
                       {aiSummary}
                     </div>
                  </div>
                </motion.div>
              )}
           </motion.div>

           {/* Comments Section */}
           <motion.div initial={{ x: 20, opacity: 0 }} animate={{ x: 0, opacity: 1 }} transition={{ delay: 0.1 }} className="glass-panel rounded-[2rem] flex flex-col flex-1 min-h-[400px] overflow-hidden border border-white/5 shadow-xl bg-gradient-to-b from-white/5 to-transparent">
              <div className="p-5 border-b border-white/5 flex items-center justify-between font-bold text-foreground shrink-0 bg-secondary/30">
                 <div className="flex items-center gap-2"><MessageSquare size={20} className="text-blue-400" /> Peer Discussions</div>
                 <span className="text-xs bg-white/10 px-2 py-1 rounded-md text-muted-foreground">{comments.length} Topics</span>
              </div>
              <div className="flex-1 overflow-y-auto p-5 flex flex-col gap-5">
                 {comments.length === 0 ? (
                    <div className="flex flex-col items-center justify-center h-full text-muted-foreground/50 text-center gap-2">
                       <MessageSquare size={48} className="opacity-20" />
                       <p className="text-sm font-medium">No discussions yet.<br/>Be the first to spark a topic!</p>
                    </div>
                 ) : (
                    comments.map(c => (
                       <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} key={c.id} className="bg-primary/10 rounded-2xl rounded-tr-none p-4 max-w-[90%] self-end border border-primary/20 shadow-sm relative group">
                          <div className="flex justify-between items-center mb-2 gap-4">
                             <span className="font-bold text-primary text-xs tracking-wider">{c.user}</span>
                             <span className="text-[10px] text-muted-foreground font-medium">{c.timestamp}</span>
                          </div>
                          <p className="text-sm text-foreground/90 leading-relaxed font-medium">{c.text}</p>
                       </motion.div>
                    ))
                 )}
              </div>
              <div className="p-4 border-t border-white/5 bg-black/20 shrink-0">
                 <form onSubmit={handleAddComment} className="flex gap-3">
                    <input 
                      type="text" 
                      value={newComment}
                      onChange={(e)=>setNewComment(e.target.value)}
                      placeholder="Type your insight..." 
                      className="flex-1 bg-secondary/80 border border-white/10 rounded-2xl px-5 py-3 text-sm focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all font-medium placeholder:text-muted-foreground"
                    />
                    <button type="submit" disabled={!newComment.trim()} className="p-3 w-12 flex items-center justify-center bg-primary hover:bg-primary/90 text-white rounded-2xl disabled:opacity-50 transition-all shadow-lg active:scale-95 disabled:active:scale-100">
                       <Send size={18} className="ml-1" />
                    </button>
                 </form>
              </div>
           </motion.div>

        </div>
      </div>
    </div>
  );
};

export default NoteDetail;
