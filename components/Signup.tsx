
import React, { useState, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth, UserRole } from '../contexts/AuthContext';

const Signup: React.FC = () => {
  const [email, setEmail] = useState('');
  const [penName, setPenName] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<UserRole>('reader');
  const [profilePic, setProfilePic] = useState<string>('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { signup } = useAuth();
  const navigate = useNavigate();

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProfilePic(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (role === 'writer' && !profilePic) {
      setError("A Writer must provide a visual representation (Portrait).");
      return;
    }

    setLoading(true);
    try {
      await signup(email, password, penName, role, profilePic);
      navigate('/typewriter');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-background-light dark:bg-background-dark">
      <div className="max-w-xl w-full bg-white dark:bg-gray-800 shadow-2xl relative border border-primary/10 overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1.5 bg-primary"></div>
        
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Sidebar / Aesthetic part */}
          <div className="md:col-span-4 bg-primary/5 dark:bg-accent-dark/20 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-primary/10">
            <div 
              onClick={() => fileInputRef.current?.click()}
              className={`w-32 h-32 md:w-36 md:h-36 rounded-full border-4 ${profilePic ? 'border-primary' : 'border-dashed border-primary/20'} flex items-center justify-center overflow-hidden cursor-pointer bg-white dark:bg-gray-900 hover:scale-105 transition-transform shadow-lg relative group`}
            >
              {profilePic ? (
                <img src={profilePic} alt="Profile" className="w-full h-full object-cover grayscale" />
              ) : (
                <span className="material-icons text-primary/30 text-5xl">portrait</span>
              )}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                <span className="material-icons text-white">camera_alt</span>
              </div>
            </div>
            <input 
              type="file" 
              ref={fileInputRef} 
              onChange={handleImageUpload} 
              className="hidden" 
              accept="image/*"
            />
            <p className="mt-4 font-display text-[10px] text-primary/60 text-center uppercase tracking-[0.2em] leading-relaxed">
              {profilePic ? 'Portrait Recorded' : 'Seal your image into the archives'}
            </p>
          </div>

          {/* Form part */}
          <div className="md:col-span-8 p-10 md:p-12">
            <div className="mb-10 text-center md:text-left">
              <h2 className="font-display text-3xl text-primary dark:text-gray-100 uppercase tracking-widest">Enlistment</h2>
              <p className="font-serif italic text-gray-500 mt-2">Join the Tortured Poets Department.</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border-l-2 border-red-600 text-red-800 dark:text-red-400 font-serif italic text-xs">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="flex justify-center space-x-4 mb-8">
                <button 
                  type="button"
                  onClick={() => setRole('reader')}
                  className={`flex-1 py-3 font-display text-[10px] tracking-widest uppercase border transition-all ${role === 'reader' ? 'bg-primary text-white border-primary shadow-md' : 'border-primary/20 text-gray-400 hover:bg-primary/5'}`}
                >
                  Reader
                </button>
                <button 
                  type="button"
                  onClick={() => setRole('writer')}
                  className={`flex-1 py-3 font-display text-[10px] tracking-widest uppercase border transition-all ${role === 'writer' ? 'bg-primary text-white border-primary shadow-md' : 'border-primary/20 text-gray-400 hover:bg-primary/5'}`}
                >
                  Writer
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block font-display text-[10px] tracking-[0.2em] text-gray-400 uppercase mb-2">Pen Name</label>
                  <input 
                    type="text" 
                    required
                    value={penName}
                    onChange={(e) => setPenName(e.target.value)}
                    placeholder="e.g. Sylvia A."
                    className="w-full bg-primary/5 dark:bg-accent-dark/30 border-none focus:ring-1 focus:ring-primary font-serif text-lg py-3 px-4 transition-all"
                  />
                </div>
                <div>
                  <label className="block font-display text-[10px] tracking-[0.2em] text-gray-400 uppercase mb-2">Email Address</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full bg-primary/5 dark:bg-accent-dark/30 border-none focus:ring-1 focus:ring-primary font-serif text-lg py-3 px-4 transition-all"
                  />
                </div>
                <div>
                  <label className="block font-display text-[10px] tracking-[0.2em] text-gray-400 uppercase mb-2">Secure Passphrase</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full bg-primary/5 dark:bg-accent-dark/30 border-none focus:ring-1 focus:ring-primary font-serif text-lg py-3 px-4 transition-all"
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className="w-full bg-primary text-white py-4 font-display text-xs tracking-[0.3em] hover:bg-opacity-95 transition-all shadow-xl disabled:opacity-50 mt-4 uppercase"
              >
                {loading ? 'SEALING RECORDS...' : 'JOIN THE SOCIETY'}
              </button>
            </form>

            <p className="mt-8 text-center md:text-left font-serif text-gray-500 italic text-sm">
              Already a member? <Link to="/login" className="text-primary hover:underline font-bold">Sign the ledger</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Signup;
