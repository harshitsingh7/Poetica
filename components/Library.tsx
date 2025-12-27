
import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { generatePoemImage } from '../services/imageService';

interface Poem {
  id: string | number;
  title: string;
  author: string;
  authorEmail?: string;
  authorProfilePic?: string;
  year: string;
  content: string;
  category: string;
  image: string;
  isUserContributed?: boolean;
}

const INITIAL_POEMS: Poem[] = [
  {
    id: 1,
    title: 'The Raven',
    author: 'Edgar Allan Poe',
    year: '1845',
    category: 'Gothic',
    image: 'https://images.unsplash.com/photo-1509248961158-e54f6934749c?auto=format&fit=crop&q=80&w=400',
    content: `Once upon a midnight dreary, while I pondered, weak and weary,
Over many a quaint and curious volume of forgotten lore—
    While I nodded, nearly napping, suddenly there came a tapping,
As of some one gently rapping, rapping at my chamber door.
“’Tis some visitor,” I muttered, “tapping at my chamber door—
            Only this and nothing more.”`
  },
  {
    id: 2,
    title: 'Because I could not stop for Death',
    author: 'Emily Dickinson',
    year: '1890',
    category: 'Melancholy',
    image: 'https://images.unsplash.com/photo-1490750967868-88aa4486c946?auto=format&fit=crop&q=80&w=400',
    content: `Because I could not stop for Death –
He kindly stopped for me –
The Carriage held but just Ourselves –
And Immortality.

We slowly drove – He knew no haste
And I had put away
My labor and my leisure too,
For His Civility –`
  },
  {
    id: 3,
    title: 'Ozymandias',
    author: 'Percy Bysshe Shelley',
    year: '1818',
    category: 'Nature',
    image: 'https://images.unsplash.com/photo-1543002588-bfa74002ed7e?auto=format&fit=crop&q=80&w=400',
    content: `I met a traveller from an antique land,
Who said—“Two vast and trunkless legs of stone
Stand in the desert. . . . Near them, on the sand,
Half sunk a shattered visage lies, whose frown,
And wrinkled lip, and sneer of cold command,
Tell that its sculptor well those passions read
Which yet survive, stamped on these lifeless things...`
  },
  {
    id: 4,
    title: 'The Road Not Taken',
    author: 'Robert Frost',
    year: '1916',
    category: 'Nature',
    image: 'https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&q=80&w=400',
    content: `Two roads diverged in a yellow wood,
And sorry I could not travel both
And be one traveler, long I stood
And looked down one as far as I could
To where it bent in the undergrowth;

Then took the other, as just as fair,
And having perhaps the better claim,
Because it was grassy and wanted wear;`
  }
];

const Library: React.FC = () => {
  const [userPoems, setUserPoems] = useState<Poem[]>([]);
  const [filter, setFilter] = useState<string>('All');
  const [showMyWorks, setShowMyWorks] = useState(false);
  const [selectedPoem, setSelectedPoem] = useState<Poem | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isSharing, setIsSharing] = useState(false);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [allUsers, setAllUsers] = useState<any[]>([]);
  const { user, isAuthenticated } = useAuth();

  useEffect(() => {
    const stored = localStorage.getItem('poetica_user_library');
    if (stored) setUserPoems(JSON.parse(stored));
    
    const storedLikes = localStorage.getItem('poetica_likes');
    if (storedLikes) setLikes(JSON.parse(storedLikes));

    const storedCounts = localStorage.getItem('poetica_like_counts');
    if (storedCounts) {
      setLikeCounts(JSON.parse(storedCounts));
    } else {
      // Initialize with zero counts
      const initialCounts: Record<string, number> = {};
      INITIAL_POEMS.forEach(p => {
        initialCounts[p.id.toString()] = 0;
      });
      setLikeCounts(initialCounts);
      localStorage.setItem('poetica_like_counts', JSON.stringify(initialCounts));
    }

    const storedUsers = localStorage.getItem('poetica_users');
    if (storedUsers) setAllUsers(JSON.parse(storedUsers));
  }, []);

  const allPoems = useMemo(() => [...INITIAL_POEMS, ...userPoems], [userPoems]);

  const categories = useMemo(() => {
    const set = new Set(allPoems.map(p => p.category));
    return ['All', ...Array.from(set)];
  }, [allPoems]);

  const filteredPoems = useMemo(() => {
    return allPoems.filter(poem => {
      const matchesFilter = filter === 'All' || poem.category === filter;
      const matchesSearch = 
        poem.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
        poem.author.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesMyWorks = !showMyWorks || (poem.authorEmail === user?.email);
      return matchesFilter && matchesSearch && matchesMyWorks;
    });
  }, [filter, searchQuery, allPoems, showMyWorks, user?.email]);

  const getProfilePic = (poem: Poem) => {
    if (poem.authorProfilePic) return poem.authorProfilePic;
    if (poem.authorEmail) {
      const found = allUsers.find(u => u.email === poem.authorEmail);
      if (found?.profilePic) return found.profilePic;
    }
    return null;
  };

  const toggleLike = (poemId: string | number) => {
    if (!isAuthenticated) {
      alert("Sign the ledger to express your affinity for these verses.");
      return;
    }
    const idStr = poemId.toString();
    const isCurrentlyLiked = !!likes[idStr];
    
    const newLikes = { ...likes, [idStr]: !isCurrentlyLiked };
    setLikes(newLikes);
    localStorage.setItem('poetica_likes', JSON.stringify(newLikes));

    const newCounts = { ...likeCounts };
    const currentCount = newCounts[idStr] || 0;
    newCounts[idStr] = isCurrentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1;
    setLikeCounts(newCounts);
    localStorage.setItem('poetica_like_counts', JSON.stringify(newCounts));
  };

  const handleDelete = (poem: Poem) => {
    if (window.confirm("Do you wish to permanently remove this manuscript from the Library's archives?")) {
      const updatedUserPoems = userPoems.filter(p => p.id !== poem.id);
      localStorage.setItem('poetica_user_library', JSON.stringify(updatedUserPoems));
      setUserPoems(updatedUserPoems);
      
      // Also cleanup likes
      const newCounts = { ...likeCounts };
      delete newCounts[poem.id.toString()];
      setLikeCounts(newCounts);
      localStorage.setItem('poetica_like_counts', JSON.stringify(newCounts));
      
      setSelectedPoem(null);
    }
  };

  const shareToSocial = async (platform: 'x' | 'copy' | 'copy_text' | 'download') => {
    if (!selectedPoem) return;
    
    // Non-image shares
    if (platform === 'copy_text') {
      try {
        await navigator.clipboard.writeText(`${selectedPoem.title}\n\n${selectedPoem.content}\n\n— ${selectedPoem.author}\nShared via Poetica`);
        alert("Manuscript text copied to clipboard.");
        return;
      } catch (err) {
        console.error("Copy text failed:", err);
        return;
      }
    }

    if (platform === 'x') {
      const text = encodeURIComponent(`"${selectedPoem.title}" by ${selectedPoem.author}\n\n${selectedPoem.content.substring(0, 100)}...\n\nShared via Poetica #Poetica #ThePoetsDepartment`);
      window.open(`https://twitter.com/intent/tweet?text=${text}`, '_blank');
      return;
    }

    // Image-based shares
    setIsSharing(true);
    try {
      const isDark = document.documentElement.classList.contains('dark');
      const poemFile = await generatePoemImage(selectedPoem.title, selectedPoem.content, selectedPoem.author, isDark);
      
      if (platform === 'copy') {
        try {
          const item = new ClipboardItem({ [poemFile.type]: poemFile });
          await navigator.clipboard.write([item]);
          alert("Manuscript image copied to clipboard.");
        } catch (err) {
          alert("Failed to copy image. Trying to copy text instead.");
          await navigator.clipboard.writeText(`${selectedPoem.title}\n\n${selectedPoem.content}`);
        }
      } else if (platform === 'download') {
        const url = URL.createObjectURL(poemFile);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${selectedPoem.title.replace(/\s+/g, '_')}_manuscript.png`;
        a.click();
        URL.revokeObjectURL(url);
      }
    } catch (err) {
      console.error("Failed to process manuscript:", err);
    } finally { setIsSharing(false); }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 relative min-h-screen">
      <div className="flex flex-col md:flex-row justify-between items-end mb-16 border-b border-primary/10 pb-12">
        <div className="w-full md:w-1/2">
          <span className="font-display text-xs tracking-[0.3em] text-primary/60 dark:text-gray-500 uppercase mb-4 block">The Eternal Collection</span>
          <h2 className="font-display text-4xl md:text-6xl text-primary dark:text-gray-100">The Library</h2>
          <div className="mt-8 flex flex-col sm:flex-row gap-4">
            <div className="relative max-w-sm flex-grow">
              <span className="material-icons absolute left-3 top-1/2 -translate-y-1/2 text-primary/30 text-sm">search</span>
              <input 
                type="text" placeholder="Search archives..." value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white/50 dark:bg-white/5 border border-primary/10 pl-10 pr-4 py-2 font-serif text-sm focus:ring-1 focus:ring-primary rounded-sm"
              />
            </div>
            {isAuthenticated && (
              <button 
                onClick={() => setShowMyWorks(!showMyWorks)}
                className={`px-4 py-2 font-display text-[10px] tracking-widest uppercase border transition-all ${showMyWorks ? 'bg-primary text-white border-primary' : 'border-primary/20 text-primary dark:text-gray-400 hover:bg-primary/5'}`}
              >
                {showMyWorks ? 'Showing My Works' : 'View My Manuscripts'}
              </button>
            )}
          </div>
        </div>
        <div className="flex flex-wrap gap-4 md:gap-8 font-display text-xs tracking-widest text-gray-400 mt-8 md:mt-0 uppercase max-w-lg justify-end">
          {categories.map(item => (
            <button key={item} onClick={() => setFilter(item)} className={`hover:text-primary transition-colors py-1 relative ${filter === item ? 'text-primary font-bold' : ''}`}>
              {item}
              {filter === item && <div className="absolute -bottom-1 left-0 w-full h-px bg-primary"></div>}
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-12">
        {filteredPoems.map(poem => {
          const authorPic = getProfilePic(poem);
          const isOwner = user?.email === poem.authorEmail;
          return (
            <div key={poem.id} className="group relative">
              <div className="cursor-pointer" onClick={() => setSelectedPoem(poem)}>
                <div className="relative aspect-[3/4] overflow-hidden shadow-2xl mb-6 bg-gray-200 dark:bg-gray-800 border border-primary/5">
                  <img src={poem.image} alt={poem.title} className="w-full h-full object-cover grayscale transition-all duration-700 group-hover:grayscale-0" />
                  <div className="absolute inset-0 bg-primary/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                    <div className="bg-white/90 dark:bg-black/90 text-primary px-6 py-3 font-display text-xs tracking-widest uppercase">Open Manuscript</div>
                  </div>
                  {isOwner && poem.isUserContributed && (
                    <div className="absolute top-2 right-2">
                       <span className="bg-primary/80 text-white text-[8px] font-display uppercase tracking-widest px-2 py-1">Author</span>
                    </div>
                  )}
                </div>
              </div>
              <div className="flex justify-between items-start">
                <div className="flex-1 overflow-hidden">
                  <h3 className="font-display text-lg text-primary dark:text-gray-200 truncate leading-tight">{poem.title}</h3>
                  <div className="flex items-center space-x-2 mt-2">
                    {authorPic && (
                      <div className="w-4 h-4 rounded-full overflow-hidden grayscale border border-primary/10 flex-shrink-0">
                        <img src={authorPic} alt={poem.author} className="w-full h-full object-cover" />
                      </div>
                    )}
                    <p className="font-serif italic text-gray-500 text-sm truncate">{poem.author}</p>
                  </div>
                </div>
                <div className="flex flex-col items-center">
                  <button 
                    onClick={() => toggleLike(poem.id)}
                    className={`p-1 transition-all ${likes[poem.id.toString()] ? 'text-red-500 scale-110' : 'text-gray-300 hover:text-red-400'}`}
                  >
                    <span className="material-icons text-lg">{likes[poem.id.toString()] ? 'favorite' : 'favorite_border'}</span>
                  </button>
                  <span className="text-[10px] font-display text-gray-400 dark:text-gray-500 leading-none">{likeCounts[poem.id.toString()] || 0}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {selectedPoem && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedPoem(null)}></div>
          <div className="relative w-full max-w-3xl bg-[#fdfbf7] dark:bg-[#1f1d1b] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col p-8 md:p-16 border border-primary/10">
            <div className="text-center mb-8">
              <h1 className="font-display text-2xl md:text-4xl text-primary dark:text-gray-100 mb-4">{selectedPoem.title}</h1>
              <div className="flex items-center justify-center space-x-3">
                 {getProfilePic(selectedPoem) && (
                    <div className="w-10 h-10 rounded-full overflow-hidden grayscale border border-primary/20 flex-shrink-0">
                      <img src={getProfilePic(selectedPoem)!} alt={selectedPoem.author} className="w-full h-full object-cover" />
                    </div>
                  )}
                <p className="font-serif text-xl italic text-gray-500">{selectedPoem.author}</p>
              </div>
            </div>
            
            <div className="overflow-y-auto font-typewriter text-lg md:text-xl text-gray-700 dark:text-gray-300 leading-relaxed whitespace-pre-wrap text-center mb-10 px-4">
              {selectedPoem.content}
            </div>

            <div className="border-t border-primary/10 pt-8 flex flex-col items-center gap-6">
              <div className="flex flex-wrap items-center justify-center gap-x-8 gap-y-4">
                {/* Share as Image Group */}
                <div className="flex items-center space-x-6 border-r border-primary/10 pr-8">
                  <span className="font-display text-[9px] text-gray-400 uppercase tracking-widest">Visual</span>
                  <button 
                    onClick={() => shareToSocial('copy')} 
                    disabled={isSharing}
                    className="text-primary/70 hover:text-primary uppercase tracking-widest font-display text-[10px] disabled:opacity-50 transition-colors"
                  >
                    Copy PNG
                  </button>
                  <button 
                    onClick={() => shareToSocial('download')} 
                    disabled={isSharing}
                    className="flex items-center space-x-2 text-primary/70 hover:text-primary uppercase tracking-widest font-display text-[10px] disabled:opacity-50 transition-colors"
                  >
                    <span className="material-icons text-sm">{isSharing ? 'hourglass_top' : 'download'}</span>
                    <span>Download</span>
                  </button>
                </div>

                {/* Share as Text Group */}
                <div className="flex items-center space-x-6">
                  <span className="font-display text-[9px] text-gray-400 uppercase tracking-widest">Textual</span>
                  <button 
                    onClick={() => shareToSocial('copy_text')} 
                    className="text-primary/70 hover:text-primary uppercase tracking-widest font-display text-[10px] transition-colors"
                  >
                    Copy Text
                  </button>
                  <button 
                    onClick={() => shareToSocial('x')} 
                    className="flex items-center space-x-1.5 text-primary/70 hover:text-primary uppercase tracking-widest font-display text-[10px] transition-colors"
                  >
                    <span className="material-icons text-sm">share</span>
                    <span>Share on X</span>
                  </button>
                </div>
              </div>

              <div className="flex items-center space-x-8">
                <button onClick={() => toggleLike(selectedPoem.id)} className={`flex items-center space-x-2 font-display text-[11px] uppercase tracking-widest ${likes[selectedPoem.id.toString()] ? 'text-red-500' : 'text-primary'}`}>
                  <span className="material-icons text-base">{likes[selectedPoem.id.toString()] ? 'favorite' : 'favorite_border'}</span>
                  <span>{likes[selectedPoem.id.toString()] ? 'Adored' : 'Adore'} ({likeCounts[selectedPoem.id.toString()] || 0})</span>
                </button>
                
                {user?.email === selectedPoem.authorEmail && selectedPoem.isUserContributed && (
                  <button 
                    onClick={() => handleDelete(selectedPoem)}
                    className="flex items-center space-x-2 text-red-900/60 hover:text-red-600 uppercase tracking-widest font-display text-[10px] border border-red-900/10 px-3 py-1.5 hover:bg-red-50 transition-all"
                  >
                    <span className="material-icons text-sm">delete_forever</span>
                    <span>Withdraw</span>
                  </button>
                )}
              </div>
            </div>

            <button onClick={() => setSelectedPoem(null)} className="absolute top-6 right-6 text-primary/40 hover:text-primary transition-all">
              <span className="material-icons text-3xl">close</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Library;
