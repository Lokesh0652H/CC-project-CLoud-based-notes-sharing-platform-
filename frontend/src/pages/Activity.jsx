import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { AWS_CONFIG } from '../config/aws.config';
import { Activity as ActivityIcon, Eye, Heart, MessageSquare, Upload, Download, Clock, FileText, User } from 'lucide-react';

const ActivityPage = () => {
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    fetchActivities();
  }, []);

  const fetchActivities = async () => {
    setLoading(true);
    try {
      let notes = [];
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (response.ok) {
          notes = await response.json();
        }
      } else {
        notes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
      }
      
      // Generate mock activities based on notes
      const mockActivities = [];
      
      notes.forEach((note, index) => {
        const uploadDate = new Date(parseInt(note.uploadTimestamp));
        
        // Upload activity
        mockActivities.push({
          id: `upload-${note.noteId}`,
          type: 'upload',
          title: `Uploaded "${note.title}"`,
          description: `Added to ${note.subject || 'General'}`,
          timestamp: uploadDate.getTime(),
          noteId: note.noteId,
          user: 'You',
          metadata: {
            subject: note.subject,
            fileSize: Math.floor(Math.random() * 5000) + 500 + ' KB'
          }
        });
        
        // View activities
        const viewCount = note.views || Math.floor(Math.random() * 20) + 5;
        for (let i = 0; i < Math.min(viewCount, 3); i++) {
          const viewDate = new Date(uploadDate.getTime() + (i + 1) * 3600000);
          mockActivities.push({
            id: `view-${note.noteId}-${i}`,
            type: 'view',
            title: `Document viewed: "${note.title}"`,
            description: `Someone accessed your document`,
            timestamp: viewDate.getTime(),
            noteId: note.noteId,
            user: i === 0 ? 'Anonymous User' : `User ${i + 1}`,
            metadata: {
              duration: Math.floor(Math.random() * 300) + 60 + ' seconds'
            }
          });
        }
        
        // Favorite activity
        if (note.isFavorite) {
          const favDate = new Date(uploadDate.getTime() + 3600000);
          mockActivities.push({
            id: `fav-${note.noteId}`,
            type: 'favorite',
            title: `Added to favorites: "${note.title}"`,
            description: 'Marked as important',
            timestamp: favDate.getTime(),
            noteId: note.noteId,
            user: 'You',
            metadata: {}
          });
        }
        
        // Comment activity
        if (Math.random() > 0.6) {
          const commentDate = new Date(uploadDate.getTime() + 7200000);
          mockActivities.push({
            id: `comment-${note.noteId}`,
            type: 'comment',
            title: `New comment on "${note.title}"`,
            description: 'Received feedback on your document',
            timestamp: commentDate.getTime(),
            noteId: note.noteId,
            user: 'Collaborator',
            metadata: {
              comment: 'Great insights in this document!'
            }
          });
        }
      });
      
      // Sort by timestamp (newest first)
      mockActivities.sort((a, b) => b.timestamp - a.timestamp);
      
      setActivities(mockActivities);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filteredActivities = activities.filter(activity => {
    if (filter === 'all') return true;
    return activity.type === filter;
  });

  const getActivityIcon = (type) => {
    switch (type) {
      case 'upload': return <Upload size={16} className="text-blue-500" />;
      case 'view': return <Eye size={16} className="text-green-500" />;
      case 'favorite': return <Heart size={16} className="text-red-500" />;
      case 'comment': return <MessageSquare size={16} className="text-purple-500" />;
      case 'download': return <Download size={16} className="text-orange-500" />;
      default: return <Activity size={16} className="text-muted-foreground" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'upload': return 'border-blue-500/20 bg-blue-500/5';
      case 'view': return 'border-green-500/20 bg-green-500/5';
      case 'favorite': return 'border-red-500/20 bg-red-500/5';
      case 'comment': return 'border-purple-500/20 bg-purple-500/5';
      case 'download': return 'border-orange-500/20 bg-orange-500/5';
      default: return 'border-border bg-secondary/50';
    }
  };

  const formatTimeAgo = (timestamp) => {
    const now = Date.now();
    const diff = now - timestamp;
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (days > 0) return `${days} day${days > 1 ? 's' : ''} ago`;
    if (hours > 0) return `${hours} hour${hours > 1 ? 's' : ''} ago`;
    if (minutes > 0) return `${minutes} minute${minutes > 1 ? 's' : ''} ago`;
    return 'Just now';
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
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">Recent Activity</h1>
        <p className="text-muted-foreground mt-2 font-medium">Track all interactions with your documents and knowledge base.</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex gap-2 bg-secondary/30 p-1 rounded-2xl border border-white/5 w-fit">
        {['all', 'upload', 'view', 'favorite', 'comment'].map((filterType) => (
          <button
            key={filterType}
            onClick={() => setFilter(filterType)}
            className={`px-6 py-2 rounded-xl font-medium transition-all capitalize ${
              filter === filterType
                ? 'bg-primary text-primary-foreground shadow-lg'
                : 'text-muted-foreground hover:text-foreground hover:bg-white/10'
            }`}
          >
            {filterType}
          </button>
        ))}
      </div>

      {/* Activity Feed */}
      <div className="space-y-4">
        {filteredActivities.length === 0 ? (
          <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
            <Activity size={48} className="text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-foreground mb-2">No activity found</h3>
            <p className="text-muted-foreground">
              {filter === 'all' ? 'Start uploading documents to see activity' : `No ${filter} activities yet`}
            </p>
          </div>
        ) : (
          filteredActivities.map((activity) => (
            <div key={activity.id} className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-primary/30 transition-all group">
              <div className="flex items-start gap-4">
                <div className={`p-3 rounded-xl ${getActivityColor(activity.type)}`}>
                  {getActivityIcon(activity.type)}
                </div>
                
                <div className="flex-1">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h4 className="font-bold text-foreground mb-1">{activity.title}</h4>
                      <p className="text-sm text-muted-foreground">{activity.description}</p>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-muted-foreground whitespace-nowrap ml-4">
                      <Clock size={12} />
                      {formatTimeAgo(activity.timestamp)}
                    </div>
                  </div>
                  
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <User size={12} />
                    <span>{activity.user}</span>
                    {activity.metadata.subject && (
                      <>
                        <FileText size={12} />
                        <span>{activity.metadata.subject}</span>
                      </>
                    )}
                    {activity.metadata.fileSize && (
                      <span>• {activity.metadata.fileSize}</span>
                    )}
                  </div>
                  
                  {activity.metadata.comment && (
                    <div className="mt-3 p-3 bg-secondary/30 rounded-xl border border-white/5">
                      <p className="text-sm text-foreground italic">"{activity.metadata.comment}"</p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default ActivityPage;
