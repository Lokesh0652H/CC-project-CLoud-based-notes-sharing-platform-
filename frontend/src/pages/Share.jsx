import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { AWS_CONFIG } from '../config/aws.config';
import { Share2, Link, Copy, Mail, MessageCircle, Clock, Eye, Users, Download, Lock, Unlock } from 'lucide-react';

const Share = () => {
  const [notes, setNotes] = useState([]);
  const [selectedNote, setSelectedNote] = useState(null);
  const [shareLinks, setShareLinks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [creatingShare, setCreatingShare] = useState(false);
  const [shareSettings, setShareSettings] = useState({
    expires: '7d',
    password: '',
    allowDownload: true,
    allowComment: true
  });

  useEffect(() => {
    fetchNotes();
    fetchShareLinks();
  }, []);

  const fetchNotes = async () => {
    try {
      let notesData = [];
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (response.ok) {
          notesData = await response.json();
        }
      } else {
        notesData = JSON.parse(localStorage.getItem('mockNotes') || '[]');
      }
      setNotes(notesData);
    } catch (err) {
      console.error(err);
    }
  };

  const fetchShareLinks = async () => {
    try {
      const mockShares = [
        {
          id: '1',
          noteId: '1',
          noteTitle: 'Calculus 101 Notes',
          shareId: 'abc123def',
          createdAt: Date.now() - 86400000,
          expires: Date.now() + 7 * 86400000,
          views: 15,
          maxViews: 100,
          password: false,
          allowDownload: true,
          status: 'active'
        },
        {
          id: '2',
          noteId: '2',
          noteTitle: 'Cloud Architecture & AWS Services',
          shareId: 'xyz789uvw',
          createdAt: Date.now() - 172800000,
          expires: Date.now() + 3 * 86400000,
          views: 8,
          maxViews: 50,
          password: true,
          allowDownload: false,
          status: 'active'
        }
      ];
      setShareLinks(mockShares);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createShareLink = async () => {
    if (!selectedNote) return;
    
    setCreatingShare(true);
    try {
      const newShare = {
        id: Date.now().toString(),
        noteId: selectedNote.noteId,
        noteTitle: selectedNote.title,
        shareId: Math.random().toString(36).substr(2, 9),
        createdAt: Date.now(),
        expires: Date.now() + (parseInt(shareSettings.expires) * 86400000),
        views: 0,
        maxViews: 100,
        password: shareSettings.password !== '',
        allowDownload: shareSettings.allowDownload,
        allowComment: shareSettings.allowComment,
        status: 'active'
      };
      
      setShareLinks([newShare, ...shareLinks]);
      setSelectedNote(null);
      setShareSettings({
        expires: '7d',
        password: '',
        allowDownload: true,
        allowComment: true
      });
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingShare(false);
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    // You could add a toast notification here
  };

  const deleteShareLink = async (shareId) => {
    try {
      setShareLinks(shareLinks.filter(link => link.id !== shareId));
    } catch (err) {
      console.error(err);
    }
  };

  const getShareUrl = (shareId) => {
    return `${window.location.origin}/shared/${shareId}`;
  };

  const formatTimeLeft = (expires) => {
    const now = Date.now();
    const diff = expires - now;
    const days = Math.floor(diff / 86400000);
    const hours = Math.floor((diff % 86400000) / 3600000);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} left`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} left`;
    return 'Expires soon';
  };

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="py-6 flex flex-col gap-8 h-full overflow-y-auto pb-20">
      <div>
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">Share Documents</h1>
        <p className="text-muted-foreground mt-2 font-medium">Create secure shareable links for your documents with customizable access controls.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Create New Share */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Share2 size={20} className="text-primary" />
            Create Share Link
          </h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-foreground mb-2">Select Document</label>
              <select
                value={selectedNote?.noteId || ''}
                onChange={(e) => setSelectedNote(notes.find(n => n.noteId === e.target.value))}
                className="w-full p-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
              >
                <option value="">Choose a document...</option>
                {notes.map(note => (
                  <option key={note.noteId} value={note.noteId}>
                    {note.title} ({note.subject})
                  </option>
                ))}
              </select>
            </div>

            {selectedNote && (
              <>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Link Expires In</label>
                  <select
                    value={shareSettings.expires}
                    onChange={(e) => setShareSettings({...shareSettings, expires: e.target.value})}
                    className="w-full p-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  >
                    <option value="1d">1 Day</option>
                    <option value="7d">7 Days</option>
                    <option value="30d">30 Days</option>
                    <option value="never">Never</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Password Protection (Optional)</label>
                  <input
                    type="password"
                    placeholder="Leave empty for no password"
                    value={shareSettings.password}
                    onChange={(e) => setShareSettings({...shareSettings, password: e.target.value})}
                    className="w-full p-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                  />
                </div>

                <div className="space-y-2">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareSettings.allowDownload}
                      onChange={(e) => setShareSettings({...shareSettings, allowDownload: e.target.checked})}
                      className="rounded text-primary"
                    />
                    <span className="text-sm font-medium text-foreground">Allow downloads</span>
                  </label>
                  
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={shareSettings.allowComment}
                      onChange={(e) => setShareSettings({...shareSettings, allowComment: e.target.checked})}
                      className="rounded text-primary"
                    />
                    <span className="text-sm font-medium text-foreground">Allow comments</span>
                  </label>
                </div>

                <button
                  onClick={createShareLink}
                  disabled={creatingShare}
                  className="w-full py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2"
                >
                  {creatingShare ? (
                    <div className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                  ) : (
                    <><Share2 size={16} /> Create Share Link</>
                  )}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Active Share Links */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5">
          <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
            <Link size={20} className="text-primary" />
            Active Share Links
          </h3>
          
          {shareLinks.length === 0 ? (
            <div className="text-center py-8">
              <Share2 size={48} className="text-muted-foreground/30 mx-auto mb-4" />
              <h4 className="text-lg font-bold text-foreground mb-2">No active shares</h4>
              <p className="text-muted-foreground text-sm">Create your first share link to get started</p>
            </div>
          ) : (
            <div className="space-y-4 max-h-96 overflow-y-auto">
              {shareLinks.map((share) => (
                <div key={share.id} className="p-4 bg-secondary/30 rounded-xl border border-white/5">
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <h4 className="font-bold text-foreground mb-1">{share.noteTitle}</h4>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <div className="flex items-center gap-1">
                          <Eye size={12} />
                          <span>{share.views}/{share.maxViews} views</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <Clock size={12} />
                          <span>{formatTimeLeft(share.expires)}</span>
                        </div>
                        {share.password && (
                          <div className="flex items-center gap-1">
                            <Lock size={12} />
                            <span>Password protected</span>
                          </div>
                        )}
                        {share.allowDownload && (
                          <div className="flex items-center gap-1">
                            <Download size={12} />
                            <span>Downloads allowed</span>
                          </div>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => deleteShareLink(share.id)}
                      className="text-red-500 hover:text-red-600 text-sm font-medium"
                    >
                      Delete
                    </button>
                  </div>
                  
                  <div className="flex items-center gap-2 mt-3">
                    <input
                      type="text"
                      value={getShareUrl(share.shareId)}
                      readOnly
                      className="flex-1 p-2 bg-background border border-border rounded-lg text-sm font-mono"
                    />
                    <button
                      onClick={() => copyToClipboard(getShareUrl(share.shareId))}
                      className="p-2 bg-primary hover:bg-primary/90 text-primary-foreground rounded-lg transition-colors"
                      title="Copy link"
                    >
                      <Copy size={16} />
                    </button>
                  </div>
                  
                  <div className="flex gap-2 mt-2">
                    <button className="p-2 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg transition-colors" title="Share via email">
                      <Mail size={16} />
                    </button>
                    <button className="p-2 bg-secondary hover:bg-secondary/80 text-foreground rounded-lg transition-colors" title="Share via message">
                      <MessageCircle size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Share;
