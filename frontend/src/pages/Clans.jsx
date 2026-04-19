import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { AWS_CONFIG } from '../config/aws.config';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Users, Crown, Shield, Copy, Plus, Search, Eye, FileText, Calendar,
  TrendingUp, Settings, UserPlus, LogOut, Code, CheckCircle, Download,
  ChevronRight, ArrowLeft, Share2, File, FileType, Clock, Hash, Trash2,
  RefreshCw, MoreVertical, X, FolderOpen, UploadCloud
} from 'lucide-react';

const Clans = () => {
  const [userClans, setUserClans] = useState([]);
  const [allClans, setAllClans] = useState([]);
  const [selectedClan, setSelectedClan] = useState(null);
  const [activeTab, setActiveTab] = useState('documents');
  const [showCreateClan, setShowCreateClan] = useState(false);
  const [showJoinModal, setShowJoinModal] = useState(false);
  const [showShareDocModal, setShowShareDocModal] = useState(false);
  const [inviteCode, setInviteCode] = useState('');
  const [loading, setLoading] = useState(true);
  const [creatingClan, setCreatingClan] = useState(false);
  const [joiningClan, setJoiningClan] = useState(false);
  const [copiedCode, setCopiedCode] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [toast, setToast] = useState(null);

  const [newClan, setNewClan] = useState({
    name: '',
    description: '',
    isPrivate: false
  });

  useEffect(() => {
    fetchUserData();
  }, []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3000);
  };

  const fetchUserData = async () => {
    try {
      const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';

      let storedClans = JSON.parse(localStorage.getItem('mockClans') || 'null');

      if (!storedClans) {
        storedClans = [
          {
            id: '1',
            name: 'Computer Science Elite',
            description: 'Advanced CS study materials and research papers shared by top students',
            inviteCode: 'CSE2024',
            creator: 'admin@cselite.com',
            createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
            members: [
              { id: '1', name: 'Alex Chen', email: 'alex@cselite.com', role: 'admin', joinedAt: Date.now() - 30 * 24 * 60 * 60 * 1000 },
              { id: '2', name: 'Sarah Kim', email: 'sarah@study.com', role: 'member', joinedAt: Date.now() - 25 * 24 * 60 * 60 * 1000 },
              { id: '3', name: 'Mike Johnson', email: 'mike@learn.com', role: 'member', joinedAt: Date.now() - 20 * 24 * 60 * 60 * 1000 }
            ],
            documents: [
              { id: 'd1', title: 'Data Structures Cheat Sheet', subject: 'Computer Science', uploadedBy: 'Alex Chen', uploadDate: Date.now() - 10 * 24 * 60 * 60 * 1000, views: 45, fileSize: '2.4 MB', fileType: 'pdf' },
              { id: 'd2', title: 'Algorithm Analysis Notes', subject: 'Computer Science', uploadedBy: 'Sarah Kim', uploadDate: Date.now() - 8 * 24 * 60 * 60 * 1000, views: 32, fileSize: '1.8 MB', fileType: 'pdf' },
              { id: 'd3', title: 'OOP Design Patterns', subject: 'Software Engineering', uploadedBy: 'Mike Johnson', uploadDate: Date.now() - 5 * 24 * 60 * 60 * 1000, views: 18, fileSize: '3.1 MB', fileType: 'docx' }
            ],
            stats: {
              totalDocuments: 3,
              totalViews: 95,
              totalMembers: 3,
              activeToday: 2
            }
          },
          {
            id: '2',
            name: 'Mathematics Hub',
            description: 'Collaborative space for mathematics enthusiasts — calculus, linear algebra, and more',
            inviteCode: 'MATH2024',
            creator: 'mathprof@university.edu',
            createdAt: Date.now() - 45 * 24 * 60 * 60 * 1000,
            members: [
              { id: '4', name: 'Dr. Williams', email: 'mathprof@university.edu', role: 'admin', joinedAt: Date.now() - 45 * 24 * 60 * 60 * 1000 },
              { id: '5', name: 'Emily Davis', email: 'emily@math.com', role: 'member', joinedAt: Date.now() - 40 * 24 * 60 * 60 * 1000 }
            ],
            documents: [
              { id: 'd4', title: 'Calculus Formula Sheet', subject: 'Mathematics', uploadedBy: 'Dr. Williams', uploadDate: Date.now() - 12 * 24 * 60 * 60 * 1000, views: 67, fileSize: '1.2 MB', fileType: 'pdf' }
            ],
            stats: {
              totalDocuments: 1,
              totalViews: 67,
              totalMembers: 2,
              activeToday: 1
            }
          }
        ];
        localStorage.setItem('mockClans', JSON.stringify(storedClans));
      }

      // Find ALL clans the user is a member of (multi-clan support)
      const memberClans = storedClans.filter(clan =>
        clan.members.some(member => member.email === userEmail)
      );

      // Non-member clans (for discovery)
      const otherClans = storedClans.filter(clan =>
        !clan.members.some(member => member.email === userEmail)
      );

      setUserClans(memberClans);
      setAllClans(otherClans);

      // Auto-select the first clan if available
      if (memberClans.length > 0 && !selectedClan) {
        setSelectedClan(memberClans[0]);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const createClan = async () => {
    if (!newClan.name.trim()) return;

    setCreatingClan(true);
    try {
      const generatedCode = Math.random().toString(36).substr(2, 8).toUpperCase();
      const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';

      const clanData = {
        id: Date.now().toString(),
        name: newClan.name,
        description: newClan.description,
        inviteCode: generatedCode,
        isPrivate: newClan.isPrivate,
        creator: userEmail,
        createdAt: Date.now(),
        members: [
          {
            id: Date.now().toString(),
            name: userEmail.split('@')[0] || 'You',
            email: userEmail,
            role: 'admin',
            joinedAt: Date.now()
          }
        ],
        documents: [],
        stats: {
          totalDocuments: 0,
          totalViews: 0,
          totalMembers: 1,
          activeToday: 1
        }
      };

      const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
      storedClans.push(clanData);
      localStorage.setItem('mockClans', JSON.stringify(storedClans));

      setUserClans(prev => [...prev, clanData]);
      setSelectedClan(clanData);
      setShowCreateClan(false);
      setNewClan({ name: '', description: '', isPrivate: false });
      showToast('Clan created successfully!');
    } catch (err) {
      console.error(err);
    } finally {
      setCreatingClan(false);
    }
  };

  const joinClan = async () => {
    if (!inviteCode.trim()) return;

    setJoiningClan(true);
    try {
      const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
      const foundClanIndex = storedClans.findIndex(clan => clan.inviteCode === inviteCode.toUpperCase());

      if (foundClanIndex !== -1) {
        const foundClan = storedClans[foundClanIndex];
        const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';

        if (!foundClan.members.some(m => m.email === userEmail)) {
          const updatedClan = {
            ...foundClan,
            members: [
              ...foundClan.members,
              {
                id: Date.now().toString(),
                name: userEmail.split('@')[0] || 'You',
                email: userEmail,
                role: 'member',
                joinedAt: Date.now()
              }
            ],
            stats: {
              ...foundClan.stats,
              totalMembers: foundClan.stats.totalMembers + 1
            }
          };

          storedClans[foundClanIndex] = updatedClan;
          localStorage.setItem('mockClans', JSON.stringify(storedClans));
          setUserClans(prev => [...prev, updatedClan]);
          setSelectedClan(updatedClan);
          // Remove from allClans
          setAllClans(prev => prev.filter(c => c.id !== updatedClan.id));
          showToast(`Joined "${updatedClan.name}" successfully!`);
        } else {
          setSelectedClan(foundClan);
          showToast('You are already a member of this clan', 'info');
        }

        setShowJoinModal(false);
        setInviteCode('');
      } else {
        showToast('Invalid invite code. Please check and try again.', 'error');
      }
    } catch (err) {
      console.error(err);
    } finally {
      setJoiningClan(false);
    }
  };

  const leaveClan = async (clanId) => {
    if (!confirm('Are you sure you want to leave this clan?')) return;

    try {
      const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
      const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
      const clanIndex = storedClans.findIndex(c => c.id === clanId);

      if (clanIndex !== -1) {
        storedClans[clanIndex].members = storedClans[clanIndex].members.filter(m => m.email !== userEmail);
        storedClans[clanIndex].stats.totalMembers = storedClans[clanIndex].members.length;
        localStorage.setItem('mockClans', JSON.stringify(storedClans));

        setUserClans(prev => prev.filter(c => c.id !== clanId));
        setAllClans(prev => [...prev, storedClans[clanIndex]]);

        if (selectedClan?.id === clanId) {
          const remaining = userClans.filter(c => c.id !== clanId);
          setSelectedClan(remaining.length > 0 ? remaining[0] : null);
        }
        showToast('Left the clan successfully');
      }
    } catch (err) {
      console.error(err);
    }
  };

  const shareDocumentToClan = (noteId) => {
    if (!selectedClan) return;

    const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
    const mockNotes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
    const note = mockNotes.find(n => n.noteId === noteId);
    if (!note) return;

    // Check if already shared
    if (selectedClan.documents?.some(d => d.sourceNoteId === noteId)) {
      showToast('This document is already shared in this clan', 'info');
      return;
    }

    const newDoc = {
      id: 'cd_' + Date.now(),
      sourceNoteId: noteId,
      title: note.title,
      subject: note.subject || 'General',
      uploadedBy: userEmail.split('@')[0] || 'You',
      uploadDate: Date.now(),
      views: 0,
      fileSize: note.fileUrl ? 'Document' : 'N/A',
      fileType: note.title?.split('.').pop() || 'file',
      fileUrl: note.fileUrl || '#'
    };

    const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
    const clanIndex = storedClans.findIndex(c => c.id === selectedClan.id);
    if (clanIndex !== -1) {
      storedClans[clanIndex].documents = [...(storedClans[clanIndex].documents || []), newDoc];
      storedClans[clanIndex].stats.totalDocuments = storedClans[clanIndex].documents.length;
      localStorage.setItem('mockClans', JSON.stringify(storedClans));

      const updatedClan = storedClans[clanIndex];
      setSelectedClan(updatedClan);
      setUserClans(prev => prev.map(c => c.id === updatedClan.id ? updatedClan : c));
    }

    setShowShareDocModal(false);
    showToast('Document shared to clan!');
  };

  const downloadDocument = (doc) => {
    // Increment view count
    const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
    const clanIndex = storedClans.findIndex(c => c.id === selectedClan.id);
    if (clanIndex !== -1) {
      const docIndex = storedClans[clanIndex].documents.findIndex(d => d.id === doc.id);
      if (docIndex !== -1) {
        storedClans[clanIndex].documents[docIndex].views += 1;
        storedClans[clanIndex].stats.totalViews += 1;
        localStorage.setItem('mockClans', JSON.stringify(storedClans));
        setSelectedClan(storedClans[clanIndex]);
        setUserClans(prev => prev.map(c => c.id === storedClans[clanIndex].id ? storedClans[clanIndex] : c));
      }
    }

    if (doc.fileUrl && doc.fileUrl !== '#') {
      const link = document.createElement('a');
      link.href = doc.fileUrl;
      link.download = doc.title || 'document';
      link.target = '_blank';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast('Download started!');
    } else {
      showToast('File not available for download', 'error');
    }
  };

  const removeDocument = (docId) => {
    if (!confirm('Remove this document from the clan?')) return;
    const storedClans = JSON.parse(localStorage.getItem('mockClans') || '[]');
    const clanIndex = storedClans.findIndex(c => c.id === selectedClan.id);
    if (clanIndex !== -1) {
      storedClans[clanIndex].documents = storedClans[clanIndex].documents.filter(d => d.id !== docId);
      storedClans[clanIndex].stats.totalDocuments = storedClans[clanIndex].documents.length;
      localStorage.setItem('mockClans', JSON.stringify(storedClans));
      setSelectedClan(storedClans[clanIndex]);
      setUserClans(prev => prev.map(c => c.id === storedClans[clanIndex].id ? storedClans[clanIndex] : c));
      showToast('Document removed');
    }
  };

  const copyInviteCode = (code) => {
    navigator.clipboard.writeText(code);
    setCopiedCode(code);
    setTimeout(() => setCopiedCode(null), 2000);
    showToast('Invite code copied!');
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatRelativeDate = (timestamp) => {
    const diff = Date.now() - timestamp;
    const days = Math.floor(diff / (24 * 60 * 60 * 1000));
    if (days === 0) return 'Today';
    if (days === 1) return 'Yesterday';
    if (days < 7) return `${days}d ago`;
    if (days < 30) return `${Math.floor(days / 7)}w ago`;
    return formatDate(timestamp);
  };

  const getFileIcon = (type) => {
    switch (type?.toLowerCase()) {
      case 'pdf': return '📄';
      case 'docx': case 'doc': return '📝';
      case 'png': case 'jpg': case 'jpeg': return '🖼️';
      case 'txt': return '📃';
      default: return '📎';
    }
  };

  const filteredDocuments = selectedClan?.documents?.filter(doc =>
    doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    doc.subject.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (loading) {
    return (
      <div className="h-full w-full flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
          <p className="text-muted-foreground text-sm font-medium animate-pulse">Loading clans...</p>
        </div>
      </div>
    );
  }

  // ─── CLAN DASHBOARD VIEW ───────────────────────────────────────
  const renderClanDashboard = () => {
    if (!selectedClan) return null;
    const userEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
    const isAdmin = selectedClan.creator === userEmail || selectedClan.members.find(m => m.email === userEmail)?.role === 'admin';

    return (
      <motion.div
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ duration: 0.3 }}
        className="flex-1 flex flex-col gap-6 min-w-0"
      >
        {/* Clan Header */}
        <div className="glass-panel rounded-2xl p-6 border border-white/5 relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-primary via-purple-500 to-primary"></div>
          <div className="flex items-start justify-between">
            <div className="flex-1 min-w-0">
              <h2 className="text-2xl font-extrabold text-foreground mb-1 flex items-center gap-3 truncate">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white font-bold shrink-0 shadow-lg shadow-primary/30">
                  {selectedClan.name.charAt(0)}
                </div>
                <span className="truncate">{selectedClan.name}</span>
                {isAdmin && <Crown size={18} className="text-yellow-500 shrink-0" />}
              </h2>
              <p className="text-muted-foreground text-sm ml-[52px] line-clamp-1">{selectedClan.description}</p>
            </div>
            <div className="flex items-center gap-2 shrink-0 ml-4">
              <button
                onClick={() => copyInviteCode(selectedClan.inviteCode)}
                className="flex items-center gap-2 px-4 py-2 bg-secondary/50 hover:bg-secondary/80 text-foreground rounded-xl transition-all text-sm font-medium border border-white/5"
              >
                {copiedCode === selectedClan.inviteCode ? (
                  <><CheckCircle size={14} className="text-green-500" /> Copied!</>
                ) : (
                  <><Code size={14} className="text-muted-foreground" /> <span className="font-mono">{selectedClan.inviteCode}</span></>
                )}
              </button>
              <button
                onClick={() => leaveClan(selectedClan.id)}
                className="p-2.5 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-xl transition-colors"
                title="Leave clan"
              >
                <LogOut size={16} />
              </button>
            </div>
          </div>

          {/* Quick Stats Row */}
          <div className="grid grid-cols-4 gap-3 mt-5 ml-[52px]">
            {[
              { label: 'Members', value: selectedClan.stats.totalMembers, color: 'text-primary', icon: Users },
              { label: 'Documents', value: selectedClan.stats.totalDocuments, color: 'text-emerald-500', icon: FileText },
              { label: 'Views', value: selectedClan.stats.totalViews, color: 'text-blue-500', icon: Eye },
              { label: 'Active', value: selectedClan.stats.activeToday, color: 'text-orange-500', icon: TrendingUp },
            ].map((stat) => (
              <div key={stat.label} className="flex items-center gap-2 p-3 bg-secondary/30 rounded-xl border border-white/5">
                <stat.icon size={14} className={stat.color} />
                <div>
                  <div className={`text-lg font-bold ${stat.color}`}>{stat.value}</div>
                  <div className="text-[10px] text-muted-foreground uppercase tracking-wider font-semibold">{stat.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-between">
          <div className="flex gap-1 p-1 bg-secondary/30 rounded-xl border border-white/5">
            {['documents', 'members'].map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-5 py-2.5 rounded-lg text-sm font-semibold transition-all capitalize ${
                  activeTab === tab
                    ? 'bg-primary text-primary-foreground shadow-lg shadow-primary/30'
                    : 'text-muted-foreground hover:text-foreground hover:bg-white/5'
                }`}
              >
                {tab === 'documents' && <FileText size={14} className="inline mr-2" />}
                {tab === 'members' && <Users size={14} className="inline mr-2" />}
                {tab} ({tab === 'documents' ? selectedClan.documents?.length || 0 : selectedClan.members.length})
              </button>
            ))}
          </div>

          {activeTab === 'documents' && (
            <button
              onClick={() => setShowShareDocModal(true)}
              className="flex items-center gap-2 px-4 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all text-sm shadow-lg shadow-primary/20"
            >
              <UploadCloud size={16} /> Share Document
            </button>
          )}
        </div>

        {/* Tab Content */}
        <AnimatePresence mode="wait">
          {activeTab === 'documents' && (
            <motion.div
              key="documents"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="flex flex-col gap-4"
            >
              {/* Search Bar */}
              {(selectedClan.documents?.length || 0) > 0 && (
                <div className="relative">
                  <Search size={16} className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground" />
                  <input
                    type="text"
                    placeholder="Search documents..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 bg-secondary/30 border border-white/5 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm font-medium"
                  />
                </div>
              )}

              {/* Documents Grid */}
              {filteredDocuments.length === 0 ? (
                <div className="glass-panel rounded-2xl p-12 border border-white/5 text-center">
                  <FolderOpen size={56} className="text-muted-foreground/20 mx-auto mb-4" />
                  <h4 className="text-xl font-bold text-foreground mb-2">No Documents Yet</h4>
                  <p className="text-muted-foreground text-sm mb-6 max-w-md mx-auto">
                    Share documents from your library with this clan so all members can access and download them.
                  </p>
                  <button
                    onClick={() => setShowShareDocModal(true)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all shadow-lg shadow-primary/20"
                  >
                    <UploadCloud size={18} /> Share Your First Document
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 gap-3">
                  {filteredDocuments.map((doc, index) => (
                    <motion.div
                      key={doc.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: index * 0.05 }}
                      className="group glass-panel rounded-2xl p-5 border border-white/5 hover:border-primary/20 transition-all duration-300"
                    >
                      <div className="flex items-start gap-4">
                        {/* File Icon */}
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center text-2xl shrink-0 border border-white/5">
                          {getFileIcon(doc.fileType)}
                        </div>

                        {/* Document Info */}
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between gap-3">
                            <div className="min-w-0">
                              <h4 className="font-bold text-foreground truncate text-base">{doc.title}</h4>
                              <div className="flex items-center gap-3 mt-1 flex-wrap">
                                <span className="px-2 py-0.5 bg-primary/10 text-primary text-xs rounded-md font-semibold">{doc.subject}</span>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Clock size={10} /> {formatRelativeDate(doc.uploadDate)}
                                </span>
                                <span className="text-xs text-muted-foreground flex items-center gap-1">
                                  <Eye size={10} /> {doc.views} views
                                </span>
                                {doc.fileSize && doc.fileSize !== 'N/A' && (
                                  <span className="text-xs text-muted-foreground">
                                    {doc.fileSize}
                                  </span>
                                )}
                              </div>
                            </div>

                            {/* Actions */}
                            <div className="flex items-center gap-2 shrink-0 opacity-60 group-hover:opacity-100 transition-opacity">
                              <button
                                onClick={() => downloadDocument(doc)}
                                className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-500 rounded-lg transition-all text-sm font-semibold border border-emerald-500/10"
                                title="Download document"
                              >
                                <Download size={14} /> Download
                              </button>
                              {isAdmin && (
                                <button
                                  onClick={() => removeDocument(doc.id)}
                                  className="p-2 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-lg transition-colors"
                                  title="Remove document"
                                >
                                  <Trash2 size={14} />
                                </button>
                              )}
                            </div>
                          </div>
                          <div className="flex items-center gap-1.5 mt-2 text-xs text-muted-foreground">
                            <div className="w-4 h-4 rounded-full bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-[8px] text-white font-bold">
                              {doc.uploadedBy?.charAt(0)?.toUpperCase()}
                            </div>
                            <span>Shared by <strong className="text-foreground/80">{doc.uploadedBy}</strong></span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              )}
            </motion.div>
          )}

          {activeTab === 'members' && (
            <motion.div
              key="members"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="glass-panel rounded-2xl border border-white/5 divide-y divide-white/5 overflow-hidden"
            >
              {selectedClan.members.map((member, index) => {
                const memberEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
                const isCurrentUser = member.email === memberEmail;
                return (
                  <motion.div
                    key={member.id}
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: index * 0.05 }}
                    className={`flex items-center justify-between p-4 hover:bg-white/[0.02] transition-colors ${isCurrentUser ? 'bg-primary/5' : ''}`}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-full flex items-center justify-center text-white font-bold shadow-lg ${
                        member.role === 'admin'
                          ? 'bg-gradient-to-br from-yellow-500 to-orange-500 shadow-yellow-500/20'
                          : 'bg-gradient-to-br from-primary to-purple-600 shadow-primary/20'
                      }`}>
                        {member.name.charAt(0).toUpperCase()}
                      </div>
                      <div>
                        <div className="font-semibold text-foreground flex items-center gap-2 text-sm">
                          {member.name}
                          {member.role === 'admin' && <Crown size={12} className="text-yellow-500" />}
                          {isCurrentUser && (
                            <span className="text-[10px] px-1.5 py-0.5 bg-primary/20 text-primary rounded-md font-bold uppercase tracking-wider">You</span>
                          )}
                        </div>
                        <div className="text-xs text-muted-foreground mt-0.5">Joined {formatDate(member.joinedAt)}</div>
                      </div>
                    </div>
                    <div className={`px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider ${
                      member.role === 'admin'
                        ? 'bg-yellow-500/10 text-yellow-500 border border-yellow-500/20'
                        : 'bg-blue-500/10 text-blue-500 border border-blue-500/20'
                    }`}>
                      {member.role}
                    </div>
                  </motion.div>
                );
              })}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    );
  };

  // ─── MAIN LAYOUT ───────────────────────────────────────────────
  return (
    <div className="py-6 flex flex-col gap-6 h-full overflow-y-auto pb-20">
      {/* Toast Notification */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -30, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: -30, x: '-50%' }}
            className={`fixed top-6 left-1/2 z-[100] px-6 py-3 rounded-xl shadow-2xl font-medium text-sm flex items-center gap-2 border ${
              toast.type === 'error'
                ? 'bg-red-500/90 text-white border-red-400/30'
                : toast.type === 'info'
                ? 'bg-blue-500/90 text-white border-blue-400/30'
                : 'bg-emerald-500/90 text-white border-emerald-400/30'
            }`}
          >
            {toast.type === 'error' ? <X size={16} /> : <CheckCircle size={16} />}
            {toast.message}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Page Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-extrabold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">Clans</h1>
          <p className="text-muted-foreground mt-1 font-medium text-sm">Join multiple clans to collaborate and share documents with your teams.</p>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setShowJoinModal(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-secondary/50 hover:bg-secondary/80 text-foreground font-semibold rounded-xl transition-all text-sm border border-white/5"
          >
            <UserPlus size={16} /> Join
          </button>
          <button
            onClick={() => setShowCreateClan(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all text-sm shadow-lg shadow-primary/20"
          >
            <Plus size={16} /> Create
          </button>
        </div>
      </div>

      {/* Content Area */}
      <div className="flex gap-6 flex-1 min-h-0">
        {/* Clan Sidebar */}
        <div className="w-72 shrink-0 flex flex-col gap-2">
          <div className="text-xs uppercase tracking-wider text-muted-foreground font-bold px-1 mb-1">
            Your Clans ({userClans.length})
          </div>

          {userClans.length === 0 ? (
            <div className="glass-panel rounded-2xl p-6 border border-white/5 text-center">
              <Users size={36} className="text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground font-medium">You haven't joined any clans yet</p>
              <button
                onClick={() => setShowJoinModal(true)}
                className="mt-3 text-primary text-sm font-bold hover:underline"
              >
                Join your first clan →
              </button>
            </div>
          ) : (
            <div className="space-y-1.5">
              {userClans.map((clan) => (
                <button
                  key={clan.id}
                  onClick={() => { setSelectedClan(clan); setActiveTab('documents'); setSearchQuery(''); }}
                  className={`w-full text-left p-3.5 rounded-xl transition-all duration-200 group border ${
                    selectedClan?.id === clan.id
                      ? 'bg-primary/10 border-primary/30 shadow-lg shadow-primary/5'
                      : 'bg-secondary/20 border-white/5 hover:bg-secondary/40 hover:border-white/10'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold text-sm shrink-0 ${
                      selectedClan?.id === clan.id
                        ? 'bg-gradient-to-br from-primary to-purple-600 shadow-md shadow-primary/30'
                        : 'bg-gradient-to-br from-gray-600 to-gray-700 group-hover:from-primary group-hover:to-purple-600'
                    }`}>
                      {clan.name.charAt(0)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="font-semibold text-foreground text-sm truncate">{clan.name}</div>
                      <div className="text-[11px] text-muted-foreground flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-0.5"><Users size={9} /> {clan.stats.totalMembers}</span>
                        <span>·</span>
                        <span className="flex items-center gap-0.5"><FileText size={9} /> {clan.stats.totalDocuments}</span>
                      </div>
                    </div>
                    <ChevronRight size={14} className={`text-muted-foreground shrink-0 transition-transform ${
                      selectedClan?.id === clan.id ? 'text-primary rotate-90' : ''
                    }`} />
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* Discover Clans */}
          {allClans.length > 0 && (
            <>
              <div className="text-xs uppercase tracking-wider text-muted-foreground font-bold px-1 mt-6 mb-1">
                Discover ({allClans.length})
              </div>
              <div className="space-y-1.5">
                {allClans.map((clan) => (
                  <div key={clan.id} className="p-3 bg-secondary/10 rounded-xl border border-white/5 hover:border-white/10 transition-all">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-gray-600 to-gray-700 flex items-center justify-center text-white font-bold text-xs">
                        {clan.name.charAt(0)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-sm font-semibold text-foreground truncate">{clan.name}</div>
                        <div className="text-[10px] text-muted-foreground">{clan.stats.totalMembers} members</div>
                      </div>
                      {clan.isPrivate && <Shield size={12} className="text-yellow-500 shrink-0" />}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        {/* Clan Dashboard */}
        {selectedClan ? (
          renderClanDashboard()
        ) : (
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center max-w-md">
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center mx-auto mb-6 border border-white/10">
                <Users size={36} className="text-primary/50" />
              </div>
              <h3 className="text-xl font-bold text-foreground mb-2">Select or Join a Clan</h3>
              <p className="text-muted-foreground text-sm mb-6">
                Choose a clan from the sidebar to view shared documents, or join a new clan using an invite code.
              </p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={() => setShowJoinModal(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-secondary/50 hover:bg-secondary/80 text-foreground font-semibold rounded-xl transition-all text-sm border border-white/5"
                >
                  <UserPlus size={16} /> Join Clan
                </button>
                <button
                  onClick={() => setShowCreateClan(true)}
                  className="flex items-center gap-2 px-5 py-2.5 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold rounded-xl transition-all text-sm shadow-lg shadow-primary/20"
                >
                  <Plus size={16} /> Create Clan
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* ─── MODALS ──────────────────────────────────────────────── */}

      {/* Join Clan Modal */}
      <AnimatePresence>
        {showJoinModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowJoinModal(false)}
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
                  <UserPlus size={22} className="text-primary" />
                  Join a Clan
                </h3>
                <button onClick={() => setShowJoinModal(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Enter Invite Code</label>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="e.g. CSE2024"
                      value={inviteCode}
                      onChange={(e) => setInviteCode(e.target.value.toUpperCase())}
                      onKeyDown={(e) => e.key === 'Enter' && joinClan()}
                      className="w-full p-4 pr-12 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 font-mono text-lg uppercase tracking-widest text-center"
                      maxLength={10}
                      autoFocus
                    />
                    <Code size={20} className="absolute right-4 top-1/2 transform -translate-y-1/2 text-muted-foreground" />
                  </div>
                </div>
                <button
                  onClick={joinClan}
                  disabled={joiningClan || !inviteCode.trim()}
                  className="w-full py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {joiningClan ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                  ) : (
                    <><UserPlus size={18} /> Join Clan</>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Clan Modal */}
      <AnimatePresence>
        {showCreateClan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
            onClick={() => setShowCreateClan(false)}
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
                  <Plus size={22} className="text-primary" />
                  Create a Clan
                </h3>
                <button onClick={() => setShowCreateClan(false)} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground">
                  <X size={18} />
                </button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Clan Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Study Masters"
                    value={newClan.name}
                    onChange={(e) => setNewClan({...newClan, name: e.target.value})}
                    className="w-full p-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50"
                    autoFocus
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-foreground mb-2">Description</label>
                  <textarea
                    placeholder="What's this clan about?"
                    value={newClan.description}
                    onChange={(e) => setNewClan({...newClan, description: e.target.value})}
                    rows={3}
                    className="w-full p-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 resize-none"
                  />
                </div>
                <label className="flex items-center gap-2 cursor-pointer p-3 bg-secondary/20 rounded-xl border border-white/5">
                  <input
                    type="checkbox"
                    checked={newClan.isPrivate}
                    onChange={(e) => setNewClan({...newClan, isPrivate: e.target.checked})}
                    className="rounded text-primary"
                  />
                  <div>
                    <span className="text-sm font-medium text-foreground flex items-center gap-1.5">
                      <Shield size={14} className="text-yellow-500" /> Private Clan
                    </span>
                    <span className="text-xs text-muted-foreground">Members can only join via invite code</span>
                  </div>
                </label>
                <button
                  onClick={createClan}
                  disabled={creatingClan || !newClan.name.trim()}
                  className="w-full py-4 bg-primary hover:bg-primary/90 text-primary-foreground font-bold rounded-xl transition-all disabled:opacity-50 disabled:cursor-wait flex items-center justify-center gap-2 shadow-lg shadow-primary/20"
                >
                  {creatingClan ? (
                    <div className="w-5 h-5 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin"></div>
                  ) : (
                    <><Plus size={18} /> Create Clan</>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Share Document to Clan Modal */}
      <AnimatePresence>
        {showShareDocModal && selectedClan && (
          <ShareDocumentModal
            clan={selectedClan}
            onClose={() => setShowShareDocModal(false)}
            onShare={shareDocumentToClan}
          />
        )}
      </AnimatePresence>
    </div>
  );
};

// ─── SHARE DOCUMENT MODAL ──────────────────────────────────────────
const ShareDocumentModal = ({ clan, onClose, onShare }) => {
  const [userNotes, setUserNotes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const notes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
    setUserNotes(notes);
  }, []);

  const alreadySharedIds = (clan.documents || []).map(d => d.sourceNoteId).filter(Boolean);
  const filteredNotes = userNotes.filter(n =>
    (n.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
     n.subject?.toLowerCase().includes(searchQuery.toLowerCase())) &&
    !alreadySharedIds.includes(n.noteId)
  );

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        onClick={(e) => e.stopPropagation()}
        className="glass-panel rounded-2xl p-6 max-w-lg w-full border border-white/10 shadow-2xl max-h-[80vh] flex flex-col"
      >
        <div className="flex items-center justify-between mb-5 shrink-0">
          <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
            <Share2 size={22} className="text-primary" />
            Share to {clan.name}
          </h3>
          <button onClick={onClose} className="p-2 hover:bg-white/10 rounded-lg transition-colors text-muted-foreground">
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="relative mb-4 shrink-0">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="Search your documents..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-secondary/50 border border-border rounded-xl focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
            autoFocus
          />
        </div>

        {/* Notes List */}
        <div className="flex-1 overflow-y-auto space-y-2 min-h-0">
          {filteredNotes.length === 0 ? (
            <div className="text-center py-8">
              <FileText size={40} className="text-muted-foreground/20 mx-auto mb-3" />
              <p className="text-sm text-muted-foreground font-medium">
                {userNotes.length === 0
                  ? 'No documents found. Upload some documents first!'
                  : 'All your documents are already shared with this clan'
                }
              </p>
            </div>
          ) : (
            filteredNotes.map((note) => (
              <button
                key={note.noteId}
                onClick={() => onShare(note.noteId)}
                className="w-full text-left p-4 bg-secondary/30 hover:bg-primary/10 rounded-xl border border-white/5 hover:border-primary/20 transition-all group flex items-center gap-3"
              >
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-primary/20 to-purple-500/20 flex items-center justify-center shrink-0 border border-white/5">
                  <FileText size={18} className="text-primary" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="font-semibold text-foreground text-sm truncate">{note.title}</div>
                  <div className="text-xs text-muted-foreground mt-0.5">{note.subject || 'General'}</div>
                </div>
                <Share2 size={16} className="text-muted-foreground group-hover:text-primary transition-colors shrink-0" />
              </button>
            ))
          )}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default Clans;
