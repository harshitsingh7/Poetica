
import React, { useState, useRef, useEffect } from 'react';
import { enhancePoem, getPoeticInspiration, categorizePoem } from '../services/geminiService';
import { generatePoemImage } from '../services/imageService';
import { useAuth } from '../contexts/AuthContext';

const TEMPLATES = [
  { 
    name: 'Gothic Letter', 
    id: 'gothic',
    content: "My Dearest [Name],\n\nThe ink on this page is as dark as the night that surrounds this manor. I write to you not out of hope, but out of a haunting necessity...\n\nEver yours,\n[Your Pen Name]"
  },
  { 
    name: 'Shakespearean Sonnet', 
    id: 'sonnet',
    content: "Shall I compare thee to a winter's day?\nThou art more lovely and more temperate...\n[Quatrain 1: ABAB]\n\n[Quatrain 2: CDCD]\n\n[Quatrain 3: EFEF]\n\n[Couplet: GG]"
  },
  { 
    name: 'Haiku', 
    id: 'haiku',
    content: "Rain falls on the glass (5)\nSilent echoes fill the room (7)\nTime is but a ghost (5)"
  },
  {
    name: 'Free Verse',
    id: 'free',
    content: "no capital letters.\nno punctuation.\njust the raw weight of the world\nfalling\n   into\n      place."
  },
  {
    name: 'Ballad',
    id: 'ballad',
    content: "The wind was a torrent of darkness (A)\nAmong the gusty trees (B)\nThe moon was a ghostly galleon (C)\nTossed upon cloudy seas (B)\n\n[Stanza 2: ABCB]"
  },
  {
    name: 'Lamentation',
    id: 'lament',
    content: "[STROPHE]\nIn the ruins of what we built,\nI found a shard of memory...\n\n[ANTISTROPHE]\nThe wind carries no apology,\nOnly the dust of stars."
  }
];

const Typewriter: React.FC = () => {
  const { user, updateSubscription } = useAuth();
  const [content, setContent] = useState('');
  const [isEnhancing, setIsEnhancing] = useState(false);
  const [isSharing, setIsSharing] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [inspiration, setInspiration] = useState('');
  const [title, setTitle] = useState('Untitled Melancholy');
  const [isJittering, setIsJittering] = useState(false);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showShare, setShowShare] = useState(false);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  
  // Scoped key for user-specific persistence
  const userDraftKey = `poetica_draft_${user?.email}`;

  // Subscription Wall State
  const [promoCode, setPromoCode] = useState('');
  const [subError, setSubError] = useState('');
  const [hasAttempted, setHasAttempted] = useState(false);

  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Load draft from localStorage on mount (User Specific)
  useEffect(() => {
    if (!user?.email) return;
    const savedDraft = localStorage.getItem(userDraftKey);
    if (savedDraft) {
      try {
        const { title: savedTitle, content: savedContent } = JSON.parse(savedDraft);
        if (savedTitle) setTitle(savedTitle || 'Untitled Melancholy');
        if (savedContent) setContent(savedContent);
      } catch (e) {
        console.error("Failed to load manuscript from archives:", e);
      }
    }
  }, [user?.email, userDraftKey]);

  // Auto-save effect (User Specific)
  useEffect(() => {
    if (!user?.email || (!content && title === 'Untitled Melancholy')) return;
    const timer = setTimeout(() => {
      setSaveStatus('saving');
      try {
        localStorage.setItem(userDraftKey, JSON.stringify({ title, content }));
        setSaveStatus('saved');
        setTimeout(() => setSaveStatus('idle'), 3000);
      } catch (e) {
        setSaveStatus('idle');
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [content, title, user?.email, userDraftKey]);

  const handleApplyCode = () => {
    setHasAttempted(true);
    // Secret code comparison (case-insensitive and trimmed)
    if (promoCode.trim().toLowerCase() === 'thepoetstop2204') {
      updateSubscription(true);
      setSubError('');
      alert("Access granted. Your status as a verified poet has been recorded.");
    } else {
      setSubError("The code is invalid. The department rejects this entry.");
    }
  };

  const handlePaySubscription = () => {
    const message = encodeURIComponent("I need the subscription can I get the code");
    window.open(`https://wa.me/918130163171?text=${message}`, '_blank');
  };

  const handleEnhance = async () => {
    if (!content.trim()) return;
    setIsEnhancing(true);
    const enhanced = await enhancePoem(content);
    if (enhanced) setContent(enhanced);
    setIsEnhancing(false);
  };

  const handleInspire = async () => {
    const prompt = window.prompt("What haunts you today? (e.g., rain, lost love, mirrors)");
    if (!prompt) return;
    setIsEnhancing(true);
    const line = await getPoeticInspiration(prompt);
    setInspiration(line || '');
    setIsEnhancing(false);
  };

  const applyTemplate = (templateContent: string) => {
    if (content.trim() && !window.confirm("This will overwrite your current progress. Continue?")) return;
    setContent(templateContent);
    setShowTemplates(false);
  };

  const handleUploadToArchives = async () => {
    if (!content.trim()) return;
    setIsUploading(true);
    try {
      const category = await categorizePoem(content, ['Gothic', 'Melancholy', 'Nature', 'Romantic', 'Surreal']);
      
      const newEntry = {
        id: Date.now(),
        poemTitle: title,
        poemAuthor: user?.penName || 'Anonymous',
        authorEmail: user?.email,
        authorProfilePic: user?.profilePic || null,
        content: content,
        sharedBy: user?.penName || 'Anonymous',
        timestamp: new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
      };

      const existingShares = JSON.parse(localStorage.getItem('poetica_salon_shares') || '[]');
      localStorage.setItem('poetica_salon_shares', JSON.stringify([newEntry, ...existingShares]));

      const existingLibrary = JSON.parse(localStorage.getItem('poetica_user_library') || '[]');
      const libraryEntry = {
        id: `user_${Date.now()}`,
        title,
        author: user?.penName || 'Anonymous',
        authorEmail: user?.email,
        authorProfilePic: user?.profilePic || null,
        year: new Date().getFullYear().toString(),
        content,
        category,
        image: 'https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&q=80&w=400', 
        isUserContributed: true
      };
      localStorage.setItem('poetica_user_library', JSON.stringify([libraryEntry, ...existingLibrary]));

      alert("The manuscript has been delivered to the eternal archives.");
      setTitle('Untitled Melancholy');
      setContent('');
      localStorage.removeItem(userDraftKey);
    } catch (error) {
      console.error("Failed to archive manuscript:", error);
      alert("The archives are currently closed. Please try again later.");
    } finally {
      setIsUploading(false);
    }
  };

  const clearManuscript = () => {
    if (!content.trim() || window.confirm("Are you sure you wish to burn this manuscript? It cannot be retrieved from the ashes.")) {
      setTitle('Untitled Melancholy');
      setContent('');
      localStorage.removeItem(userDraftKey);
    }
  };

  const handleKeyDown = () => {
    setIsJittering(true);
    setTimeout(() => setIsJittering(false), 100);
  };

  const shareWork = async (platform: string) => {
    if (!content.trim()) return;
    setIsSharing(true);
    
    try {
      const authorName = user?.penName || "Anonymous";
      const fullText = `${title}\n\n${content}\n\n— ${authorName}\nShared via Poetica`;

      if (platform === 'text') {
        await navigator.clipboard.writeText(fullText);
        alert("Manuscript text copied to clipboard.");
      } else if (platform === 'copy_png' || platform === 'export_png' || platform === 'instagram_story') {
        const isDark = document.documentElement.classList.contains('dark');
        const isStory = platform === 'instagram_story';
        const poemFile = await generatePoemImage(title, content, authorName, isDark, isStory);

        if (platform === 'copy_png') {
          try {
            const item = new ClipboardItem({ [poemFile.type]: poemFile });
            await navigator.clipboard.write([item]);
            alert("Manuscript image copied to clipboard.");
          } catch (err) {
            console.error("Clipboard image copy failed, falling back to text", err);
            await navigator.clipboard.writeText(fullText);
            alert("Image copy failed. Manuscript text copied instead.");
          }
        } else if (isStory && navigator.canShare && navigator.canShare({ files: [poemFile] })) {
          // Use Web Share API for Stories on mobile
          try {
            await navigator.share({
              files: [poemFile],
              title: title,
              text: `A verse from the department.`
            });
          } catch (shareErr) {
            console.error("Direct share failed, falling back to download", shareErr);
            // Fallback to download if user cancels or it fails
            const url = URL.createObjectURL(poemFile);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${title.replace(/\s+/g, '_')}_story.png`;
            a.click();
            URL.revokeObjectURL(url);
          }
        } else {
          // Standard download fallback
          const url = URL.createObjectURL(poemFile);
          const a = document.createElement('a');
          a.href = url;
          a.download = `${title.replace(/\s+/g, '_')}${isStory ? '_story' : ''}.png`;
          a.click();
          URL.revokeObjectURL(url);
        }
      }
    } catch (error) {
      console.error("Sharing failed:", error);
      alert("The ink has blurred. Sharing failed.");
    } finally {
      setIsSharing(false);
      setShowShare(false);
    }
  };

  const saveToPrivateCollection = () => {
    if (!content.trim()) return;
    const privateWorks = JSON.parse(localStorage.getItem('poetica_private_works') || '[]');
    const newWork = {
      id: Date.now(),
      title,
      content,
      author: user?.penName || "Anonymous",
      authorEmail: user?.email,
      authorProfilePic: user?.profilePic || null,
      timestamp: new Date().toLocaleString()
    };
    localStorage.setItem('poetica_private_works', JSON.stringify([newWork, ...privateWorks]));
    alert("Manuscript filed in your private collection (Local Storage).");
    setShowShare(false);
  };

  if (!user?.isSubscribed) {
    const showCue = hasAttempted && subError;
    return (
      <div className="max-w-xl mx-auto px-6 py-32">
        <div className="bg-white dark:bg-gray-800 shadow-2xl p-12 border border-primary/10 text-center relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-1 bg-primary"></div>
          <span className="material-icons text-primary text-5xl mb-6">lock_clock</span>
          <h2 className="font-display text-2xl tracking-widest text-primary dark:text-gray-100 uppercase mb-4">The Typewriter is Seized</h2>
          <p className="font-serif italic text-gray-500 mb-10 leading-relaxed">
            Access to the department's writing instruments requires a one-time secret archival code.
          </p>
          
          <div className="space-y-6">
            <div>
              <input 
                type="text"
                placeholder="Enter Archival Code"
                value={promoCode}
                onChange={(e) => setPromoCode(e.target.value)}
                className="w-full bg-background-light dark:bg-accent-dark border-none text-center font-display text-sm tracking-widest py-4 focus:ring-1 focus:ring-primary uppercase"
              />
              {subError && <p className="text-red-500 text-[10px] mt-2 font-display tracking-widest uppercase">{subError}</p>}
              <button 
                onClick={handleApplyCode}
                className="w-full mt-4 bg-primary text-white py-4 font-display tracking-[0.2em] uppercase hover:bg-opacity-90 transition-all text-xs"
              >
                Validate Code
              </button>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex-grow h-px bg-gray-200"></div>
              <span className="font-display text-[9px] text-gray-400 uppercase tracking-widest">OR</span>
              <div className="flex-grow h-px bg-gray-200"></div>
            </div>

            <div className="relative">
              <button 
                onClick={handlePaySubscription}
                className={`w-full border border-primary text-primary dark:text-gray-200 py-4 font-display tracking-[0.2em] uppercase transition-all text-xs flex items-center justify-center space-x-2 relative z-10 
                  ${showCue ? 'bg-primary/5 dark:bg-primary/20 animate-pulse border-2 shadow-[0_0_15px_rgba(92,77,60,0.3)]' : 'hover:bg-primary hover:text-white'}
                `}
              >
                <span className={`material-icons text-sm ${showCue ? 'animate-bounce' : ''}`}>payment</span>
                <span>Request Archival Code</span>
              </button>
              {showCue && (
                <div className="absolute inset-0 bg-primary/10 animate-ping rounded-sm pointer-events-none"></div>
              )}
            </div>
          </div>
          
          <p className="mt-10 font-serif text-xs text-gray-400 italic">
            "Once entered, the ledger remembers your verified status forever."
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-6 py-20 min-h-screen relative">
      <div className={`bg-white dark:bg-gray-800 shadow-2xl p-12 md:p-20 min-h-[80vh] relative border border-gray-100 dark:border-gray-700 transition-all duration-300 ${isJittering ? 'paper-jitter' : ''}`}>
        <div className="absolute top-0 left-0 w-full h-2 bg-primary/10"></div>
        
        <div className="flex flex-col space-y-8">
          <input 
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full bg-transparent border-none text-3xl font-display text-primary dark:text-gray-100 placeholder-primary/20 focus:ring-0 text-center uppercase tracking-widest"
            placeholder="Name your tragedy..."
          />
          
          <div className="w-24 h-px bg-primary/20 mx-auto"></div>

          {inspiration && (
            <div className="p-6 bg-accent-light/20 dark:bg-accent-dark/40 border-l-2 border-primary italic text-lg text-gray-600 dark:text-gray-400 animate-fade-in relative font-serif">
              "{inspiration}"
              <button onClick={() => setInspiration('')} className="absolute top-2 right-2 text-xs opacity-50 hover:opacity-100">
                <span className="material-icons text-sm">close</span>
              </button>
            </div>
          )}

          <div className="relative group">
            <textarea
              ref={textareaRef}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onKeyDown={handleKeyDown}
              className="w-full bg-transparent border-none text-xl md:text-2xl font-typewriter text-gray-800 dark:text-gray-200 placeholder-gray-300 dark:placeholder-gray-600 leading-relaxed min-h-[50vh] focus:ring-0 resize-none caret-transparent"
              placeholder="The white space waits for your sorrow..."
              spellCheck="false"
            />
            <div className="pointer-events-none absolute inset-0 flex">
               <div className="absolute opacity-0 group-focus-within:opacity-100 transition-opacity" style={{
                 left: textareaRef.current ? `${Math.min(textareaRef.current.scrollWidth, 100)}%` : '0'
               }}>
                 <span className="typewriter-cursor"></span>
               </div>
            </div>
          </div>
        </div>

        {/* Floating Toolbar */}
        <div className="fixed bottom-12 left-1/2 -translate-x-1/2 flex items-center space-x-3 bg-white/90 dark:bg-gray-900/90 backdrop-blur-md shadow-2xl border border-primary/20 p-2 rounded-full z-50">
          <div className="relative">
            <button 
              onClick={() => setShowTemplates(!showTemplates)}
              className={`p-3 rounded-full transition-all flex items-center space-x-2 ${showTemplates ? 'bg-primary text-white' : 'text-primary dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'}`}
              title="Poem Templates"
            >
              <span className="material-icons">description</span>
              <span className="font-display text-[10px] tracking-widest uppercase hidden sm:inline">Templates</span>
            </button>
            
            {showTemplates && (
              <div className="absolute bottom-16 left-0 w-64 bg-white dark:bg-gray-800 shadow-2xl border border-primary/10 rounded-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-accent-light/10">
                   <h4 className="font-display text-xs tracking-widest uppercase text-primary">Structures</h4>
                </div>
                <div className="max-h-72 overflow-y-auto">
                  {TEMPLATES.map(t => (
                    <button key={t.id} onClick={() => applyTemplate(t.content)} className="w-full text-left p-4 hover:bg-primary/5 transition-colors border-b border-gray-50 dark:border-gray-700">
                      <span className="block font-display text-sm text-primary dark:text-gray-200">{t.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <button 
            onClick={handleEnhance}
            disabled={isEnhancing}
            className="flex items-center space-x-2 px-6 py-3 bg-primary text-white rounded-full hover:bg-opacity-90 transition-all disabled:opacity-50 shadow-md"
          >
            <span className="material-icons text-lg">{isEnhancing ? 'hourglass_empty' : 'auto_fix_high'}</span>
            <span className="font-display text-xs tracking-widest hidden sm:inline">Enhance</span>
          </button>
          
          <button 
            onClick={handleUploadToArchives}
            disabled={isUploading || !content.trim()}
            className="flex items-center space-x-2 px-6 py-3 bg-primary/20 text-primary dark:text-white rounded-full hover:bg-primary hover:text-white transition-all disabled:opacity-30 border border-primary/30"
          >
            <span className="material-icons text-lg">{isUploading ? 'sync' : 'publish'}</span>
            <span className="font-display text-xs tracking-widest hidden sm:inline">Upload to Archives</span>
          </button>

          <div className="w-px h-8 bg-primary/10 mx-1"></div>

          <div className="relative">
            <button 
              onClick={() => setShowShare(!showShare)}
              disabled={isSharing}
              className={`p-3 rounded-full transition-all ${showShare ? 'bg-primary text-white' : 'text-primary dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800'} ${isSharing ? 'opacity-50' : ''}`}
              title="Share Work"
            >
              <span className="material-icons">{isSharing ? 'hourglass_top' : 'share'}</span>
            </button>

            {showShare && (
              <div className="absolute bottom-16 right-0 w-56 bg-white dark:bg-gray-800 shadow-2xl border border-primary/10 rounded-xl overflow-hidden animate-in fade-in slide-in-from-bottom-4">
                <button onClick={() => shareWork('text')} className="w-full text-left p-4 hover:bg-primary/5 flex items-center space-x-3 text-gray-700 dark:text-gray-200 border-b border-gray-50 dark:border-gray-700">
                  <span className="material-icons text-lg">notes</span>
                  <span className="font-display text-xs tracking-widest uppercase">Share as Text</span>
                </button>
                <button onClick={() => shareWork('copy_png')} className="w-full text-left p-4 hover:bg-primary/5 flex items-center space-x-3 text-gray-700 dark:text-gray-200 border-b border-gray-50 dark:border-gray-700">
                  <span className="material-icons text-lg">content_copy</span>
                  <span className="font-display text-xs tracking-widest uppercase">Copy PNG</span>
                </button>
                <button onClick={() => shareWork('export_png')} className="w-full text-left p-4 hover:bg-primary/5 flex items-center space-x-3 text-gray-700 dark:text-gray-200 border-b border-gray-50 dark:border-gray-700">
                  <span className="material-icons text-lg">download</span>
                  <span className="font-display text-xs tracking-widest uppercase">Export Post PNG</span>
                </button>
                <button onClick={() => shareWork('instagram_story')} className="w-full text-left p-4 hover:bg-primary/5 flex items-center space-x-3 text-gray-700 dark:text-gray-200 border-b border-gray-50 dark:border-gray-700">
                  <span className="material-icons text-lg">history_edu</span>
                  <span className="font-display text-xs tracking-widest uppercase">Instagram Story</span>
                </button>
                <button onClick={saveToPrivateCollection} className="w-full text-left p-4 hover:bg-primary/5 flex items-center space-x-3 text-gray-700 dark:text-gray-200">
                  <span className="material-icons text-lg">inventory_2</span>
                  <span className="font-display text-xs tracking-widest uppercase">Private Save</span>
                </button>
              </div>
            )}
          </div>

          <button 
            onClick={clearManuscript}
            className="p-3 text-primary dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-full transition-all"
            title="Burn Draft"
          >
            <span className="material-icons">delete_forever</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default Typewriter;
