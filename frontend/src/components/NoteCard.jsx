import { Download, Trash2, Heart, FileText, Calendar, MessageSquare, Eye, Star, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import ClanShare from './ClanShare';

const NoteCard = ({ note, onDelete, onToggleFavorite, onShareToClan }) => {
  const date = new Date(parseInt(note.uploadTimestamp)).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });
  
  // Mock engagement metrics (in real app, these would come from backend)
  const views = note.views || 42;
  const engagement = note.engagement || 15;

  return (
    <div 
      className="glass-panel rounded-2xl p-5 flex flex-col justify-between h-full bg-gradient-to-br from-white/5 to-transparent border border-white/10 dark:border-white/5 group relative overflow-hidden transition-all duration-300 hover:scale-[1.02] hover:-translate-y-1"
    >
      <div className="absolute -right-10 -top-10 w-32 h-32 bg-primary/10 rounded-full blur-3xl group-hover:bg-primary/20 transition-all duration-500"></div>

      <div>
        <div className="flex justify-between items-start mb-4 relative z-10">
          <Link to={`/note/${note.noteId}`}>
            <div className="p-3 bg-primary/10 rounded-xl text-primary flex-shrink-0 cursor-pointer hover:bg-primary hover:text-white transition-colors">
              <FileText size={24} />
            </div>
          </Link>
          <button 
            className="p-2 rounded-full hover:bg-white/10 transition-colors"
            onClick={() => onToggleFavorite(note.noteId, !note.isFavorite)}
          >
            <Heart 
              size={20} 
              className={note.isFavorite ? "text-red-500 drop-shadow-[0_0_8px_rgba(239,68,68,0.6)]" : "text-muted-foreground"} 
              fill={note.isFavorite ? "currentColor" : "none"} 
            />
          </button>
        </div>
        
        <Link to={`/note/${note.noteId}`} className="relative z-10 block hover:underline underline-offset-4 decoration-primary/50">
           <h3 className="text-xl font-bold text-foreground mb-1 line-clamp-2">{note.title}</h3>
        </Link>
        <div className="flex items-center gap-2 mb-4 relative z-10">
          <span className="px-2.5 py-1 rounded-md bg-gradient-to-r from-primary/20 to-purple-500/20 text-primary text-xs font-bold uppercase tracking-wider border border-primary/30">
            {note.subject}
          </span>
          {note.isFavorite && (
            <span className="px-2 py-1 rounded-md bg-gradient-to-r from-yellow-500/20 to-orange-500/20 text-yellow-500 text-xs font-bold flex items-center gap-1">
              <Star size={10} fill="currentColor" /> Featured
            </span>
          )}
        </div>
        
        {/* Engagement Metrics */}
        <div className="flex items-center gap-4 mb-4 relative z-10">
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Eye size={12} />
            <span>{views}</span>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <TrendingUp size={12} />
            <span>{engagement}%</span>
          </div>
        </div>
      </div>
      
      <div className="pt-4 mt-2 border-t border-white/10 flex items-center justify-between">
        <div className="flex items-center text-xs text-muted-foreground gap-2 relative z-10">
          <Calendar size={14} />
          {date}
        </div>
        
        <div className="flex gap-2 relative z-10">
          <Link to={`/note/${note.noteId}`} className="p-2 hover:text-primary transition-colors hover:bg-primary/10 rounded-full text-muted-foreground" title="Comments & Output">
            <MessageSquare size={16} />
          </Link>
          <ClanShare note={note} onShareToClan={onShareToClan} />
          <a 
            href={note.fileUrl} 
            download={note.title || "download"} 
            target="_blank" 
            rel="noopener noreferrer" 
            className="p-2 hover:text-primary transition-colors hover:bg-primary/10 rounded-full text-muted-foreground" 
            title="Download"
          >
            <Download size={16} />
          </a>
          <button 
            onClick={() => onDelete(note.noteId)} 
            className="p-2 hover:text-destructive transition-colors hover:bg-destructive/10 rounded-full text-muted-foreground" 
            title="Delete"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default NoteCard;
