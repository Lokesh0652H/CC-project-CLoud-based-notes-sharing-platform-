import { useState, useEffect } from 'react';
import { Users, Share2, Eye, FileText, Clock, TrendingUp, Send, Check, ChevronDown, X } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const ClanShare = ({ note, onShareToClan }) => {
  const [userClans, setUserClans] = useState([]);
  const [showShareModal, setShowShareModal] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [selectedClanId, setSelectedClanId] = useState(null);
  const [sharedSuccess, setSharedSuccess] = useState(null);

  useEffect(() => {
    fetchUserClans();
  }, []);

  const fetchUserClans = () => {
    const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
    const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
    
    // Find ALL clans the user is a member of (multi-clan support)
    const memberClans = storedClans.filter(clan => 
      clan.members.some(member => member.email === userEmail)
    );
    
    setUserClans(memberClans);
    if (memberClans.length > 0) {
      setSelectedClanId(memberClans[0].id);
    }
  };

  const handleShareToClan = async () => {
    const selectedClan = userClans.find(c => c.id === selectedClanId);
    if (!selectedClan || !note) return;
    
    setSharing(true);
    try {
      // Check if already shared
      if (selectedClan.documents?.some(d => d.sourceNoteId === note.noteId)) {
        setSharedSuccess('already');
        setTimeout(() => setSharedSuccess(null), 2000);
        return;
      }

      // Add document to clan
      const newDoc = {
        id: 'cd_' + Date.now(),
        sourceNoteId: note.noteId,
        title: note.title,
        subject: note.subject || 'General',
        uploadedBy: (sessionStorage.getItem('userEmail') || 'user@example.com').split('@')[0],
        uploadDate: Date.now(),
        views: 0,
        fileSize: 'Document',
        fileType: note.title?.split('.').pop() || 'file',
        fileUrl: note.fileUrl || '#'
      };

      const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
      const clanIndex = storedClans.findIndex(c => c.id === selectedClan.id);
      if (clanIndex !== -1) {
        storedClans[clanIndex].documents = [...(storedClans[clanIndex].documents || []), newDoc];
        storedClans[clanIndex].stats.totalDocuments = storedClans[clanIndex].documents.length;
        localStorage.setItem('mockClans', JSON.stringify(storedClans));
      }

      if (onShareToClan) {
        onShareToClan(note, selectedClan);
      }
      
      setSharedSuccess('success');
      setTimeout(() => {
        setSharedSuccess(null);
        setShowShareModal(false);
      }, 1500);
    } catch (err) {
      console.error('Failed to share to clan:', err);
    } finally {
      setSharing(false);
    }
  };

  if (userClans.length === 0) {
    return null;
  }

  return (
    <>
      <button
        onClick={() => setShowShareModal(true)}
        className="p-2 bg-primary/10 hover:bg-primary/20 text-primary rounded-xl transition-colors"
        title="Share to Clan"
      >
        <Users size={16} />
      </button>

      <AnimatePresence>
        {showShareModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowShareModal(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel rounded-2xl p-6 max-w-md w-full border border-white/10 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-6">
                <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
                  <Share2 size={20} className="text-primary" />
                  Share to Clan
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="space-y-4">
                {/* Document Info */}
                {note && (
                  <div className="p-4 bg-secondary/30 rounded-xl border border-white/5">
                    <h4 className="font-bold text-foreground mb-1 flex items-center gap-2 text-sm">
                      <FileText size={16} className="text-primary" />
                      {note.title}
                    </h4>
                    <div className="flex items-center gap-4 text-xs text-muted-foreground">
                      <span>Subject: {note.subject}</span>
                      {note.views && (
                        <div className="flex items-center gap-1">
                          <Eye size={10} />
                          {note.views} views
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Clan Selection (multi-clan) */}
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Select Clan</label>
                  <div className="space-y-2">
                    {userClans.map((clan) => (
                      <button
                        key={clan.id}
                        onClick={() => setSelectedClanId(clan.id)}
                        className={`w-full text-left p-3 rounded-xl border transition-all flex items-center gap-3 ${
                          selectedClanId === clan.id
                            ? 'bg-primary/10 border-primary/30'
                            : 'bg-secondary/20 border-white/5 hover:bg-secondary/40'
                        }`}
                      >
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-sm ${
                          selectedClanId === clan.id
                            ? 'bg-gradient-to-br from-primary to-purple-600 shadow-md shadow-primary/30'
                            : 'bg-gradient-to-br from-gray-600 to-gray-700'
                        }`}>
                          {clan.name.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold text-foreground text-sm truncate">{clan.name}</h4>
                          <p className="text-xs text-muted-foreground">{clan.members.length} members</p>
                        </div>
                        {selectedClanId === clan.id && (
                          <div className="w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                            <Check size={12} className="text-white" />
                          </div>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Share Action */}
                <button
                  onClick={handleShareToClan}
                  disabled={sharing || !selectedClanId}
                  className={`w-full py-4 font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2 shadow-lg ${
                    sharedSuccess === 'success'
                      ? 'bg-emerald-500 text-white shadow-emerald-500/20'
                      : sharedSuccess === 'already'
                      ? 'bg-yellow-500 text-white shadow-yellow-500/20'
                      : 'bg-primary hover:bg-primary/90 text-primary-foreground shadow-primary/20'
                  }`}
                >
                  {sharing ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                  ) : sharedSuccess === 'success' ? (
                    <><Check size={18} /> Shared Successfully!</>
                  ) : sharedSuccess === 'already' ? (
                    <><Clock size={18} /> Already Shared</>
                  ) : (
                    <><Send size={16} /> Share to {userClans.find(c => c.id === selectedClanId)?.name}</>
                  )}
                </button>

                {/* Members Preview */}
                {selectedClanId && (
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground mb-2">
                      Shared with {userClans.find(c => c.id === selectedClanId)?.members.length} clan members
                    </p>
                    <div className="flex flex-wrap gap-1.5 justify-center">
                      {userClans.find(c => c.id === selectedClanId)?.members.slice(0, 8).map((member) => (
                        <div
                          key={member.id}
                          className="w-7 h-7 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-[10px] font-bold"
                          title={member.name}
                        >
                          {member.name.charAt(0).toUpperCase()}
                        </div>
                      ))}
                      {(userClans.find(c => c.id === selectedClanId)?.members.length || 0) > 8 && (
                        <div className="w-7 h-7 rounded-full bg-muted flex items-center justify-center text-[10px] font-bold">
                          +{(userClans.find(c => c.id === selectedClanId)?.members.length || 0) - 8}
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};

export default ClanShare;
