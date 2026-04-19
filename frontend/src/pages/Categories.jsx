import { useState, useEffect } from 'react';
import { fetchAuthSession } from 'aws-amplify/auth';
import { AWS_CONFIG } from '../config/aws.config';
import { Tag, Search, FileText, TrendingUp, Clock } from 'lucide-react';

const Categories = () => {
  const [categories, setCategories] = useState([]);
  const [notes, setNotes] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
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
      
      // Extract and count categories
      const categoryCount = {};
      notesData.forEach(note => {
        const cats = note.categories || [note.subject || 'General'];
        cats.forEach(cat => {
          const normalizedCat = cat.trim();
          categoryCount[normalizedCat] = (categoryCount[normalizedCat] || 0) + 1;
        });
      });
      
      const categoryList = Object.keys(categoryCount).map(cat => ({
        name: cat,
        count: categoryCount[cat],
        color: getCategoryColor(cat)
      }));
      
      setCategories(categoryList.sort((a, b) => b.count - a.count));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const getCategoryColor = (category) => {
    const colors = [
      'bg-blue-500', 'bg-green-500', 'bg-purple-500', 'bg-orange-500', 
      'bg-pink-500', 'bg-indigo-500', 'bg-red-500', 'bg-yellow-500'
    ];
    let hash = 0;
    for (let i = 0; i < category.length; i++) {
      hash = category.charCodeAt(i) + ((hash << 5) - hash);
    }
    return colors[Math.abs(hash) % colors.length];
  };

  const filteredNotes = notes.filter(note => {
    const matchesCategory = selectedCategory === 'all' || 
      (note.categories || [note.subject || 'General']).includes(selectedCategory);
    const matchesSearch = note.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (note.subject || '').toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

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
        <h1 className="text-4xl font-extrabold bg-gradient-to-r from-primary via-purple-500 to-primary bg-clip-text text-transparent">Categories</h1>
        <p className="text-muted-foreground mt-2 font-medium">Organize and browse your documents by tags and categories.</p>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground" size={20} />
          <input
            type="text"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-secondary/50 border border-border rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary/50 transition-all"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Categories Sidebar */}
        <div className="lg:col-span-1">
          <div className="glass-panel rounded-2xl p-6 border border-white/5">
            <h3 className="text-xl font-bold mb-6 flex items-center gap-2">
              <Tag size={20} className="text-primary" />
              Categories
            </h3>
            <div className="space-y-2">
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${
                  selectedCategory === 'all' 
                    ? 'bg-primary text-primary-foreground' 
                    : 'hover:bg-white/10 text-muted-foreground hover:text-foreground'
                }`}
              >
                <span className="font-medium">All Documents</span>
                <span className="text-sm bg-white/10 px-2 py-1 rounded-md">{notes.length}</span>
              </button>
              
              {categories.map((category) => (
                <button
                  key={category.name}
                  onClick={() => setSelectedCategory(category.name)}
                  className={`w-full text-left px-4 py-3 rounded-xl transition-all flex items-center justify-between group ${
                    selectedCategory === category.name 
                      ? 'bg-primary text-primary-foreground' 
                      : 'hover:bg-white/10 text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <div className="flex items-center gap-2">
                    <div className={`w-3 h-3 rounded-full ${category.color}`}></div>
                    <span className="font-medium">{category.name}</span>
                  </div>
                  <span className="text-sm bg-white/10 px-2 py-1 rounded-md">{category.count}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Documents Grid */}
        <div className="lg:col-span-2">
          <div className="mb-6 flex items-center justify-between">
            <h3 className="text-xl font-bold">
              {selectedCategory === 'all' ? 'All Documents' : selectedCategory}
            </h3>
            <span className="text-sm text-muted-foreground">
              {filteredNotes.length} document{filteredNotes.length !== 1 ? 's' : ''}
            </span>
          </div>
          
          {filteredNotes.length === 0 ? (
            <div className="glass-panel rounded-2xl p-12 text-center border border-white/5">
              <FileText size={48} className="text-muted-foreground/30 mx-auto mb-4" />
              <h3 className="text-xl font-bold text-foreground mb-2">No documents found</h3>
              <p className="text-muted-foreground">
                {searchTerm ? 'Try adjusting your search terms' : 'No documents in this category'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredNotes.map((note) => (
                <div key={note.noteId} className="glass-panel rounded-2xl p-6 border border-white/5 hover:border-primary/30 transition-all group">
                  <div className="flex items-start justify-between mb-4">
                    <div className="p-3 bg-primary/10 rounded-xl text-primary">
                      <FileText size={20} />
                    </div>
                    <div className="flex items-center gap-2">
                      {(note.categories || [note.subject || 'General']).slice(0, 2).map((cat, idx) => (
                        <span key={idx} className={`px-2 py-1 text-xs text-white rounded-md ${getCategoryColor(cat)}`}>
                          {cat}
                        </span>
                      ))}
                    </div>
                  </div>
                  
                  <h4 className="font-bold text-foreground mb-2 line-clamp-2 group-hover:text-primary transition-colors">
                    {note.title}
                  </h4>
                  
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center gap-1">
                      <Clock size={14} />
                      {new Date(parseInt(note.uploadTimestamp)).toLocaleDateString()}
                    </div>
                    <div className="flex items-center gap-1">
                      <TrendingUp size={14} />
                      {note.views || 0} views
                    </div>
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

export default Categories;
