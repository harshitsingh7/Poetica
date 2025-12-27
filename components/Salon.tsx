
import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';
import { generatePoemImage } from '../services/imageService';

interface SharedVerse {
  id: number;
  poemTitle: string;
  poemAuthor: string;
  authorEmail?: string;
  authorProfilePic?: string;
  content: string;
  sharedBy: string;
  timestamp: string;
}

const Salon: React.FC = () => {
  const [shares, setShares] = useState<SharedVerse[]>([]);
  const [likes, setLikes] = useState<Record<string, boolean>>({});
  const [likeCounts, setLikeCounts] = useState<Record<string, number>>({});
  const [isProcessing, setIsProcessing] = useState<number | null>(null);
  const { isAuthenticated, user } = useAuth();

  useEffect(() => {
    const loadData = () => {
      const stored = JSON.parse(localStorage.getItem('poetica_salon_shares') || '[]');
      setShares(stored);
      
      const storedLikes = localStorage.getItem('poetica_salon_likes');
      if (storedLikes) setLikes(JSON.parse(storedLikes));

      const storedCounts = localStorage.getItem('poetica_salon_like_counts');
      if (storedCounts) {
        setLikeCounts(JSON.parse(storedCounts));
      } else {
        // Initialize with zero counts
        const initialCounts: Record<string, number> = {};
        stored.forEach((s: SharedVerse) => {
          initialCounts[s.id.toString()] = 0;
        });
        setLikeCounts(initialCounts);
        localStorage.setItem('poetica_salon_like_counts', JSON.stringify(initialCounts));
      }
    };
    
    loadData();
    const interval = setInterval(loadData, 5000);
    return () => clearInterval(interval);
  }, []);

  const toggleLike = (id: number) => {
    if (!isAuthenticated) {
      alert("Only members can react to the Salon archives.");
      return;
    }
    const idStr = id.toString();
    const isCurrentlyLiked = !!likes[idStr];

    const newLikes = { ...likes, [idStr]: !isCurrentlyLiked };
    setLikes(newLikes);
    localStorage.setItem('poetica_salon_likes', JSON.stringify(newLikes));

    const newCounts = { ...likeCounts };
    const currentCount = newCounts[idStr] || 0;
    newCounts[idStr] = isCurrentlyLiked ? Math.max(0, currentCount - 1) : currentCount + 1;
    setLikeCounts(newCounts);
    localStorage.setItem('poetica_salon_like_counts', JSON.stringify(newCounts));
  };

  const handleDelete = (id: number) => {
    if (window.confirm("Are you sure you wish to strike this verse from the Salon? This action cannot be undone.")) {
      const updatedShares = shares.filter(share => share.id !== id);
      localStorage.setItem('poetica_salon_shares', JSON.stringify(updatedShares));
      setShares(updatedShares);
      
      // Also clean up likes
      const newCounts = { ...likeCounts };
      delete newCounts[id.toString()];
      setLikeCounts(newCounts);
      localStorage.setItem('poetica_salon_like_counts', JSON.stringify(newCounts));
    }
  };

  const handleDownload = async (share: SharedVerse) => {
    setIsProcessing(share.id);
    try {
      const isDark = document.documentElement.classList.contains('dark');
      const poemFile = await generatePoemImage(
        share.poemTitle, 
        share.content, 
        `${share.poemAuthor} (shared by ${share.sharedBy})`, 
        isDark
      );
      const url = URL.createObjectURL(poemFile);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${share.poemTitle.replace(/\s+/g, '_')}_salon.png`;
      a.click();
      URL.revokeObjectURL(url);
    } catch (error) {
      console.error("Failed to generate manuscript image:", error);
    } finally {
      setIsProcessing(null);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-20 min-h-screen">
      <div className="text-center mb-20">
        <span className="font-display text-xs tracking-[0.4em] text-primary/60 dark:text-gray-500 uppercase mb-4 block">The Gathering of Souls</span>
        <h2 className="font-display text-4xl md:text-6xl text-primary dark:text-gray-100 mb-8 italic">The Salon</h2>
        <p className="font-serif text-xl text-gray-500 italic max-w-2xl mx-auto">"Whispers of the soul pinned for all to witness."</p>
      </div>

      {shares.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
          {shares.map((share) => (
            <div key={share.id} className="bg-white dark:bg-[#1f1d1b] p-10 border border-primary/5 shadow-xl relative group flex flex-col h-full hover:border-primary/20 transition-all duration-500">
              <div className="absolute top-4 right-4 flex space-x-3">
                <button 
                  onClick={() => handleDownload(share)}
                  disabled={isProcessing === share.id}
                  className="p-1 transition-all text-gray-300 dark:text-gray-600 hover:text-primary disabled:opacity-50"
                  title="Download Manuscript PNG"
                >
                  <span className={`material-icons text-lg ${isProcessing === share.id ? 'animate-spin' : ''}`}>
                    {isProcessing === share.id ? 'sync' : 'file_download'}
                  </span>
                </button>
                <div className="flex flex-col items-center">
                  <button 
                    onClick={() => toggleLike(share.id)}
                    className={`p-1 transition-all ${likes[share.id.toString()] ? 'text-red-500' : 'text-gray-300 dark:text-gray-600 hover:text-red-300'}`}
                  >
                    <span className="material-icons text-lg">{likes[share.id.toString()] ? 'favorite' : 'favorite_border'}</span>
                  </button>
                  <span className="text-[10px] font-display text-gray-400 dark:text-gray-600 leading-none">{likeCounts[share.id.toString()] || 0}</span>
                </div>
                {user?.email === share.authorEmail && (
                  <button 
                    onClick={() => handleDelete(share.id)}
                    className="p-1 text-gray-300 dark:text-gray-600 hover:text-red-700 transition-all"
                    title="Strike from Salon"
                  >
                    <span className="material-icons text-lg text-red-900/40">delete_sweep</span>
                  </button>
                )}
              </div>
              
              <div className="mb-8 pr-20">
                <h3 className="font-display text-lg text-primary dark:text-gray-200 leading-tight">{share.poemTitle}</h3>
                <div className="flex items-center space-x-2 mt-2">
                  {share.authorProfilePic && (
                    <div className="w-6 h-6 rounded-full overflow-hidden grayscale border border-primary/10 flex-shrink-0">
                      <img src={share.authorProfilePic} alt={share.poemAuthor} className="w-full h-full object-cover" />
                    </div>
                  )}
                  <p className="font-serif italic text-gray-500 text-sm">by {share.poemAuthor}</p>
                </div>
              </div>

              <div className="font-typewriter text-sm text-gray-600 dark:text-gray-400 leading-relaxed italic mb-10 line-clamp-6 flex-grow whitespace-pre-line">
                {share.content}
              </div>

              <div className="pt-8 border-t border-primary/5 flex items-center justify-between mt-auto">
                <div className="flex items-center space-x-2">
                  <span className="font-serif text-primary italic font-bold text-sm">~ {share.sharedBy}</span>
                </div>
                <span className="font-display text-[9px] text-gray-400 uppercase tracking-widest">{share.timestamp}</span>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="py-40 text-center flex flex-col items-center">
          <span className="material-icons text-7xl text-primary/10 mb-8">auto_stories</span>
          <p className="font-serif italic text-2xl text-gray-400 mb-12">The walls are silent.</p>
          <Link to="/typewriter" className="border-b border-primary text-primary font-display text-xs tracking-[0.3em] uppercase pb-2">Contribute a verse</Link>
        </div>
      )}
    </div>
  );
};

export default Salon;
