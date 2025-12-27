
import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const Login: React.FC = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [isShaking, setIsShaking] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Simple attempt to show what profile pic *might* be if we recognize the user
  const [candidatePic, setCandidatePic] = useState<string | null>(null);

  const handleEmailChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    setEmail(val);
    
    // Check if user exists to show their pic for a "Welcome Back" feel
    const users = JSON.parse(localStorage.getItem('poetica_users') || '[]');
    const user = users.find((u: any) => u.email.toLowerCase() === val.toLowerCase());
    if (user?.profilePic) {
      setCandidatePic(user.profilePic);
    } else {
      setCandidatePic(null);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setIsShaking(false);
    setLoading(true);
    try {
      await login(email, password);
      navigate('/typewriter');
    } catch (err: any) {
      setError(err.message);
      setIsShaking(true);
      // Reset shake after animation completes
      setTimeout(() => setIsShaking(false), 500);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-6 py-20 bg-background-light dark:bg-background-dark">
      <div className={`max-w-xl w-full bg-white dark:bg-gray-800 shadow-2xl relative border border-primary/10 overflow-hidden transition-all duration-300 ${isShaking ? 'shake border-red-500/50' : ''}`}>
        <div className={`absolute top-0 left-0 w-full h-1.5 transition-colors ${error ? 'bg-red-600' : 'bg-primary'}`}></div>
        
        <div className="grid grid-cols-1 md:grid-cols-12">
          {/* Visual Sidebar */}
          <div className="md:col-span-4 bg-primary/5 dark:bg-accent-dark/20 p-8 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-primary/10">
            <div className={`w-32 h-32 md:w-36 md:h-36 rounded-full border-2 ${candidatePic ? 'border-primary' : 'border-primary/10'} flex items-center justify-center overflow-hidden bg-white dark:bg-gray-900 shadow-inner transition-all duration-700`}>
              {candidatePic ? (
                <img src={candidatePic} alt="Recognized Profile" className="w-full h-full object-cover grayscale animate-in fade-in zoom-in duration-500" />
              ) : (
                <span className={`material-icons text-5xl transition-colors ${error ? 'text-red-500/20' : 'text-primary/20'}`}>
                  {error ? 'lock_open' : 'key'}
                </span>
              )}
            </div>
            <p className={`mt-4 font-display text-[10px] text-center uppercase tracking-[0.2em] leading-relaxed transition-colors ${error ? 'text-red-600' : 'text-primary/60'}`}>
              {error ? 'ACCESS DENIED' : candidatePic ? 'Welcome Back, Poet' : 'Entry to the Sanctum'}
            </p>
          </div>

          {/* Login Form */}
          <div className="md:col-span-8 p-10 md:p-12">
            <div className="text-center md:text-left mb-10">
              <h2 className="font-display text-3xl text-primary dark:text-gray-100 uppercase tracking-widest">Entry Log</h2>
              <p className="font-serif italic text-gray-500 mt-2">Return to your archives.</p>
            </div>

            {error && (
              <div className="mb-8 p-4 bg-red-50 dark:bg-red-900/10 border-l-4 border-red-600 text-red-900 dark:text-red-400 font-serif italic text-sm animate-in fade-in slide-in-from-top-2 duration-300">
                <div className="flex items-start space-x-2">
                  <span className="material-icons text-red-600 text-sm mt-0.5">error_outline</span>
                  <span>{error}</span>
                </div>
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-8">
              <div className="space-y-6">
                <div>
                  <label className="block font-display text-[10px] tracking-[0.2em] text-gray-400 uppercase mb-2">Identity (Email)</label>
                  <input 
                    type="email" 
                    required
                    value={email}
                    onChange={handleEmailChange}
                    className={`w-full bg-primary/5 dark:bg-accent-dark/30 border-none focus:ring-1 font-serif text-lg py-3 px-4 transition-all ${error ? 'focus:ring-red-600' : 'focus:ring-primary'}`}
                    placeholder="e.g. poet@archives.com"
                  />
                </div>
                <div>
                  <label className="block font-display text-[10px] tracking-[0.2em] text-gray-400 uppercase mb-2">Passphrase</label>
                  <input 
                    type="password" 
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className={`w-full bg-primary/5 dark:bg-accent-dark/30 border-none focus:ring-1 font-serif text-lg py-3 px-4 transition-all ${error ? 'focus:ring-red-600' : 'focus:ring-primary'}`}
                  />
                </div>
              </div>

              <button 
                type="submit" 
                disabled={loading}
                className={`w-full py-4 font-display text-xs tracking-[0.3em] transition-all shadow-xl disabled:opacity-50 uppercase ${error ? 'bg-red-800 hover:bg-red-700' : 'bg-primary hover:bg-opacity-95'} text-white`}
              >
                {loading ? 'CONSULTING ARCHIVES...' : 'UNLOCK SANCTUM'}
              </button>
            </form>

            <p className="mt-10 text-center md:text-left font-serif text-gray-500 italic text-sm">
              New to the society? <Link to="/signup" className="text-primary hover:underline font-bold">Enlist here</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
