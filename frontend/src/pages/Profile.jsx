import { useState, useEffect } from 'react';
import { fetchUserAttributes, getCurrentUser, fetchAuthSession } from 'aws-amplify/auth';
import { Camera, Mail, Shield, BookOpen, UploadCloud, Loader2, Trophy, Star, Target, Calendar, Award, TrendingUp, Clock, FileText } from 'lucide-react';
import { AWS_CONFIG } from '../config/aws.config';
import { PieChart, Pie, Cell, ResponsiveContainer } from 'recharts';

const Profile = () => {
  const [userAttr, setUserAttr] = useState(null);
  const [username, setUsername] = useState('Scholar User');
  const [notesCount, setNotesCount] = useState(0);
  const [favCount, setFavCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [joinDate, setJoinDate] = useState(null);
  const [lastActive, setLastActive] = useState(null);
  const [studyStreak, setStudyStreak] = useState(0);
  const [totalViews, setTotalViews] = useState(0);

  useEffect(() => {
    loadProfileData();
  }, []);

  const loadProfileData = async () => {
    try {
      if (!AWS_CONFIG.API.baseUrl.includes('xxxxx')) {
        const user = await getCurrentUser();
        setUsername(user.username);
        const attrs = await fetchUserAttributes();
        setUserAttr(attrs);
        
        const session = await fetchAuthSession();
        const headers = { 'Authorization': `Bearer ${session.tokens?.idToken?.toString()}`, 'Content-Type': 'application/json' };
        const response = await fetch(`${AWS_CONFIG.API.baseUrl}/notes`, { headers });
        if (response.ok) {
           const notes = await response.json();
           setNotesCount(notes.length || 0);
           setFavCount(notes.filter(n => n.isFavorite).length || 0);
           
           // Calculate additional stats
           const totalViews = notes.reduce((sum, note) => sum + (note.views || 0), 0);
           setTotalViews(totalViews);
           
           // Calculate study streak (consecutive days with activity)
           const dates = notes.map(n => new Date(parseInt(n.uploadTimestamp)).toDateString());
           const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
           let streak = 0;
           const today = new Date().toDateString();
           for (let i = 0; i < uniqueDates.length; i++) {
             const expectedDate = new Date();
             expectedDate.setDate(expectedDate.getDate() - i);
             if (uniqueDates[i] === expectedDate.toDateString() || (i === 1 && uniqueDates[i] === today)) {
               streak++;
             } else {
               break;
             }
           }
           setStudyStreak(streak);
           
           // Set last active date
           if (notes.length > 0) {
             const latestNote = notes.reduce((latest, note) => {
               return new Date(parseInt(note.uploadTimestamp)) > new Date(parseInt(latest.uploadTimestamp)) ? note : latest;
             });
             setLastActive(new Date(parseInt(latestNote.uploadTimestamp)));
           }
        }
        
        // Set join date (fallback to user creation date)
        setJoinDate(new Date()); // In real implementation, this would come from user creation date
      } else {
        setTimeout(() => {
           // Get the actual logged-in email from login form or use a default
           const loggedInEmail = sessionStorage.getItem('userEmail') || 'user@example.com';
           const emailName = loggedInEmail.split('@')[0] || 'User';
           
           setUserAttr({ 
             email: loggedInEmail, 
             email_verified: 'true', 
             name: emailName.charAt(0).toUpperCase() + emailName.slice(1), 
             sub: '12345' 
           });
           setUsername(emailName.charAt(0).toUpperCase() + emailName.slice(1));
           const allMockNotes = JSON.parse(localStorage.getItem('mockNotes') || '[]');
           // Filter strictly for this user (if notes have a creator attached, assume they do or use all logic safely)
           const localMockNotes = allMockNotes; 
           
           setNotesCount(localMockNotes.length);
           setFavCount(localMockNotes.filter(n => n.isFavorite).length);
           setJoinDate(new Date(Date.now() - 30 * 24 * 60 * 60 * 1000)); // 30 days ago
           
           // Calculate deterministic views and streaks
           const totalViews = localMockNotes.reduce((sum, note) => sum + (note.views || 10), 0);
           setTotalViews(totalViews);
           
           const dates = localMockNotes.map(n => new Date(parseInt(n.uploadTimestamp)).toDateString());
           const uniqueDates = [...new Set(dates)].sort((a, b) => new Date(b) - new Date(a));
           let streak = 0;
           const today = new Date().toDateString();
           for (let i = 0; i < uniqueDates.length; i++) {
             const expectedDate = new Date();
             expectedDate.setDate(expectedDate.getDate() - i);
             if (uniqueDates[i] === expectedDate.toDateString() || (i === 1 && uniqueDates[i] === today)) {
               streak++;
             } else {
               break;
             }
           }
           setStudyStreak(localMockNotes.length > 0 ? Math.max(1, streak) : 0);
           
           if (localMockNotes.length > 0) {
             const latestNote = localMockNotes.reduce((latest, note) => {
               return new Date(parseInt(note.uploadTimestamp)) > new Date(parseInt(latest.uploadTimestamp)) ? note : latest;
             });
             setLastActive(new Date(parseInt(latestNote.uploadTimestamp)));
           } else {
             setLastActive(new Date());
           }
           
           setLoading(false);
        }, 500);
        return;
      }
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
     return <div className="h-full w-full flex items-center justify-center text-primary"><Loader2 size={48} className="animate-spin" /></div>;
  }

  // Enhanced level system based on multiple factors
  const baseLevel = Math.max(1, Math.floor(notesCount / 3) + 1);
  const streakBonus = Math.floor(studyStreak / 7); // Bonus for weekly streaks
  const level = baseLevel + streakBonus;
  const xpProgress = ((notesCount % 3) * 33.3) + ((studyStreak % 7) * 14.3);
  const normalizedProgress = Math.min(100, xpProgress);

  return (
    <div className="py-6 flex flex-col gap-8 items-center min-h-full overflow-y-auto w-full pb-20">
      <div className="w-full max-w-4xl glass-panel rounded-[3rem] overflow-hidden border border-white/5 shadow-2xl relative animate-fade-in">
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/20 rounded-full blur-[100px] pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-purple-500/20 rounded-full blur-[100px] pointer-events-none"></div>

        <div className="h-48 bg-gradient-to-br from-primary/80 via-purple-700 to-background relative overflow-hidden">
          <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe')] bg-cover bg-center mix-blend-overlay opacity-30"></div>
          <div className="absolute bottom-0 left-0 w-full h-24 bg-gradient-to-t from-background to-transparent"></div>
        </div>
        
        <div className="px-10 pb-10 relative z-10">
          <div className="flex flex-col md:flex-row gap-6 items-start md:items-end -mt-20 mb-8">
            <div className="relative group">
              <div className="w-36 h-36 rounded-full border-[6px] border-background bg-card flex items-center justify-center overflow-hidden shadow-2xl text-4xl font-extrabold text-primary relative">
                 {username.charAt(0).toUpperCase()}
                 <div className="absolute inset-0 bg-gradient-to-br from-primary/20 to-transparent"></div>
              </div>
              <button className="absolute bottom-2 right-2 p-2.5 bg-primary rounded-full text-white shadow-lg hover:bg-primary/90 transition-all hover:scale-110 opacity-0 group-hover:opacity-100">
                <Camera size={18} />
              </button>
            </div>
            
            <div className="flex-1 w-full flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
               <div>
                  <h2 className="text-4xl font-extrabold text-foreground tracking-tight">{username}</h2>
                  <div className="flex items-center gap-2 mt-2">
                     <span className="px-3 py-1 bg-primary/10 text-primary rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-1">
                        <Star size={12} fill="currentColor"/> Level {level} Scholar
                     </span>
                     <span className="text-muted-foreground font-medium text-sm">Authenticated Identity</span>
                  </div>
               </div>
               <button className="px-8 py-3 bg-white/10 hover:bg-white/20 text-foreground font-bold rounded-full backdrop-blur-md border border-white/10 transition-all shadow-lg active:scale-95 flex items-center gap-2">
                 Edit Credentials
               </button>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8 mt-12">
             <div className="lg:col-span-2 space-y-4">
                {/* User Info Cards */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   <div className="p-5 rounded-3xl bg-secondary/30 border border-white/5 flex flex-col justify-center relative overflow-hidden group">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-blue-500/10 rounded-bl-full flex items-start justify-end p-3"><Mail size={20} className="text-blue-500" /></div>
                     <p className="text-sm text-muted-foreground font-medium mb-1 relative z-10">Secure Email</p>
                     <p className="font-bold text-foreground text-lg relative z-10 truncate">{userAttr?.email || 'N/A'}</p>
                   </div>
                   <div className="p-5 rounded-3xl bg-secondary/30 border border-white/5 flex flex-col justify-center relative overflow-hidden">
                     <div className="absolute top-0 right-0 w-16 h-16 bg-green-500/10 rounded-bl-full flex items-start justify-end p-3"><Shield size={20} className="text-green-500" /></div>
                     <p className="text-sm text-muted-foreground font-medium mb-1 relative z-10">Auth Status</p>
                     <p className="font-bold text-green-500 text-lg relative z-10">
                        {userAttr?.email_verified === 'true' ? 'Verified ✓' : 'Unverified'}
                     </p>
                   </div>
                </div>

                {/* Enhanced Stats Grid */}
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-500/10 to-blue-600/5 border border-blue-500/20 text-center">
                      <Calendar size={20} className="text-blue-500 mx-auto mb-2" />
                      <p className="text-2xl font-black text-foreground">{joinDate ? new Date(joinDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'N/A'}</p>
                      <p className="text-xs text-muted-foreground font-medium">Member Since</p>
                   </div>
                   <div className="p-4 rounded-2xl bg-gradient-to-br from-orange-500/10 to-orange-600/5 border border-orange-500/20 text-center">
                      <TrendingUp size={20} className="text-orange-500 mx-auto mb-2" />
                      <p className="text-2xl font-black text-foreground">{studyStreak}</p>
                      <p className="text-xs text-muted-foreground font-medium">Day Streak</p>
                   </div>
                   <div className="p-4 rounded-2xl bg-gradient-to-br from-purple-500/10 to-purple-600/5 border border-purple-500/20 text-center">
                      <FileText size={20} className="text-purple-500 mx-auto mb-2" />
                      <p className="text-2xl font-black text-foreground">{totalViews}</p>
                      <p className="text-xs text-muted-foreground font-medium">Total Views</p>
                   </div>
                   <div className="p-4 rounded-2xl bg-gradient-to-br from-green-500/10 to-green-600/5 border border-green-500/20 text-center">
                      <Clock size={20} className="text-green-500 mx-auto mb-2" />
                      <p className="text-2xl font-black text-foreground">{lastActive ? new Date(lastActive).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }) : 'Today'}</p>
                      <p className="text-xs text-muted-foreground font-medium">Last Active</p>
                   </div>
                </div>

                {/* Progress Section */}
                <div className="p-5 rounded-3xl bg-secondary/30 border border-white/5">
                   <div className="flex items-center justify-between mb-4">
                      <div className="flex items-center gap-2">
                         <Award className="text-yellow-500" size={20} />
                         <span className="text-sm font-bold text-foreground">Level {level} Achievement Progress</span>
                      </div>
                      <span className="text-sm font-bold text-primary">{Math.round(normalizedProgress)}%</span>
                   </div>
                   <div className="w-full bg-background rounded-full h-4 border border-white/5 overflow-hidden mb-3">
                      <div className="bg-gradient-to-r from-primary via-purple-500 to-primary h-4 rounded-full transition-all duration-1000 relative" style={{ width: `${normalizedProgress}%` }}>
                         <div className="absolute inset-0 bg-white/20 animate-pulse rounded-full"></div>
                      </div>
                   </div>
                   <div className="flex justify-between text-xs text-muted-foreground">
                      <span>{notesCount} Documents • {studyStreak} Day Streak</span>
                      <span>Level {level + 1}: {Math.max(0, 3 - (notesCount % 3))} docs to go</span>
                   </div>
                </div>
             </div>
             
             {/* Achievement Card */}
             <div className="p-6 rounded-3xl bg-gradient-to-br from-primary/10 via-purple-500/10 to-pink-500/10 border border-primary/20 flex flex-col items-center justify-center text-center relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-yellow-500/20 rounded-full blur-3xl"></div>
                <div className="absolute bottom-0 left-0 w-32 h-32 bg-blue-500/20 rounded-full blur-3xl"></div>
                <Trophy size={56} className="text-yellow-500 drop-shadow-[0_0_20px_rgba(234,179,8,0.6)] mb-4 relative z-10" />
                <h3 className="text-3xl font-black text-foreground mb-2 relative z-10">{notesCount}</h3>
                <p className="text-muted-foreground text-sm font-medium mb-4 relative z-10">Documents Indexed</p>
                
                <div className="w-full space-y-3 relative z-10">
                   <div className="flex justify-between items-center px-4 py-2 bg-white/5 rounded-2xl">
                      <span className="text-xs text-muted-foreground font-bold uppercase flex items-center gap-1">
                         <Star size={12} className="text-yellow-500" /> Favorites
                      </span>
                      <span className="text-sm font-bold text-foreground">{favCount}</span>
                   </div>
                   <div className="flex justify-between items-center px-4 py-2 bg-white/5 rounded-2xl">
                      <span className="text-xs text-muted-foreground font-bold uppercase flex items-center gap-1">
                         <TrendingUp size={12} className="text-green-500" /> Engagement
                      </span>
                      <span className="text-sm font-bold text-foreground">{notesCount > 0 ? Math.round((favCount/notesCount) * 100) : 0}%</span>
                   </div>
                </div>
             </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Profile;
