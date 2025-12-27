import React from 'react';
import { Link } from 'react-router-dom';

const Home: React.FC = () => {
  return (
    <div className="space-y-0">
      {/* Hero Section */}
      <header className="relative min-h-[90vh] flex items-center justify-center px-6 overflow-hidden">
        <div className="absolute top-1/4 left-10 w-64 h-80 bg-gray-300 dark:bg-gray-800 opacity-20 rotate-[-5deg] pointer-events-none">
          <img src="https://picsum.photos/id/10/300/400" alt="vintage" className="w-full h-full object-cover grayscale" />
        </div>
        <div className="absolute bottom-20 right-20 w-80 h-96 bg-accent-light dark:bg-accent-dark opacity-30 rotate-[3deg] pointer-events-none">
          <img src="https://picsum.photos/id/11/400/500" alt="starry" className="w-full h-full object-cover grayscale" />
        </div>

        <div className="relative z-10 max-w-4xl text-center flex flex-col items-center">
          <p className="font-display text-sm tracking-[0.3em] text-primary dark:text-gray-400 mb-6 uppercase">From the desk of the melancholic</p>
          <h1 className="font-display text-5xl md:text-8xl leading-tight mb-8 text-primary dark:text-gray-200 uppercase tracking-tighter">
            THE POETS <br/>
            <span className="italic font-serif font-light lowercase text-4xl md:text-7xl text-gray-600 dark:text-gray-400 block mt-2 tracking-normal">department</span>
          </h1>
          
          <div className="relative inline-block my-8 p-10 max-w-2xl mx-auto">
            <div className="absolute inset-0 bg-white dark:bg-gray-800 shadow-2xl rotate-1 transform border border-gray-100 dark:border-gray-700"></div>
            <div className="relative z-10">
              <p className="font-serif text-2xl md:text-3xl leading-relaxed italic text-gray-700 dark:text-gray-300">
                "I swear to you that to think too much is a disease, a real, actual disease."
              </p>
              <p className="mt-6 font-display text-xs tracking-widest text-right text-gray-500">— Fyodor Dostoevsky</p>
            </div>
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 w-32 h-8 bg-yellow-100/40 dark:bg-gray-600/30 backdrop-blur-sm rotate-[-2deg] shadow-sm"></div>
          </div>

          <div className="mt-12 flex flex-col md:flex-row gap-6">
            <Link to="/typewriter" className="bg-primary text-[#f0ebe3] px-12 py-5 font-display tracking-widest border border-primary hover:bg-transparent hover:text-primary dark:hover:text-white transition-all duration-300 shadow-xl text-center">
              START WRITING
            </Link>
            <Link to="/library" className="text-primary dark:text-gray-300 px-12 py-5 font-display tracking-widest border border-primary dark:border-gray-500 hover:bg-primary hover:text-white transition-all duration-300 text-center">
              EXPLORE WORKS
            </Link>
          </div>
        </div>
      </header>

      {/* Features Section */}
      <section className="py-32 px-6 bg-white dark:bg-[#1f1d1b]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-20 items-center">
          <div className="relative h-[650px] w-full hidden md:block">
            <div className="absolute top-0 left-0 w-72 h-96 z-20 shadow-2xl rotate-[-3deg] border-8 border-white dark:border-gray-800 overflow-hidden group">
              <img alt="Portrait" className="w-full h-full object-cover grayscale contrast-125" src="https://picsum.photos/id/64/400/600" />
            </div>
            <div className="absolute top-48 right-0 w-80 h-72 z-10 shadow-xl rotate-[5deg] bg-[#fdfbf7] dark:bg-gray-900 p-8 flex items-center justify-center border border-gray-100 dark:border-gray-700">
              <p className="font-serif text-lg leading-loose opacity-70 italic text-center">
                ...but talk your own nonsense, and I'll kiss you for it. To go wrong in your own way is better than to go right in someone else's.
              </p>
            </div>
            <div className="absolute bottom-0 left-20 w-64 h-80 z-30 shadow-2xl rotate-[2deg] overflow-hidden border-8 border-white dark:border-gray-800">
              <img alt="Art" className="w-full h-full object-cover sepia brightness-90" src="https://picsum.photos/id/24/400/500" />
            </div>
          </div>
          
          <div className="space-y-16">
            <div className="border-l-4 border-primary pl-8 py-2">
              <h2 className="font-display text-4xl md:text-5xl text-primary dark:text-gray-200 mb-6">Curate Your Sorrow</h2>
              <p className="font-serif text-xl text-gray-600 dark:text-gray-400 leading-relaxed italic">
                A digital sanctuary for the brooding soul. Collect your fragments, structure your verses, and find beauty in the melancholy.
              </p>
            </div>
            
            <div className="grid grid-cols-1 gap-12">
              <div className="flex items-start gap-6 group">
                <div className="p-4 bg-accent-light dark:bg-accent-dark rounded-sm group-hover:bg-primary transition-all duration-300">
                  <span className="material-icons text-primary dark:text-gray-300 group-hover:text-white text-3xl">edit_note</span>
                </div>
                <div>
                  <h3 className="font-display text-xl mb-3 dark:text-gray-100">The Typewriter</h3>
                  <p className="font-serif text-gray-600 dark:text-gray-400 text-lg">Distraction-free writing environment styled like classic parchment with typewriter fonts.</p>
                </div>
              </div>
              <div className="flex items-start gap-6 group">
                <div className="p-4 bg-accent-light dark:bg-accent-dark rounded-sm group-hover:bg-primary transition-all duration-300">
                  <span className="material-icons text-primary dark:text-gray-300 group-hover:text-white text-3xl">auto_stories</span>
                </div>
                <div>
                  <h3 className="font-display text-xl mb-3 dark:text-gray-100">The Library</h3>
                  <p className="font-serif text-gray-600 dark:text-gray-400 text-lg">Access a curated collection of public domain classics from Woolf, Wilde, and Plath.</p>
                </div>
              </div>
              <div className="flex items-start gap-6 group">
                <div className="p-4 bg-accent-light dark:bg-accent-dark rounded-sm group-hover:bg-primary transition-all duration-300">
                  <span className="material-icons text-primary dark:text-gray-300 group-hover:text-white text-3xl">people_outline</span>
                </div>
                <div>
                  <h3 className="font-display text-xl mb-3 dark:text-gray-100">The Salon</h3>
                  <p className="font-serif text-gray-600 dark:text-gray-400 text-lg">Share your works anonymously or openly in a community that values depth over likes.</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Quote Break */}
      <section className="py-40 px-6 bg-primary dark:bg-black text-center relative">
        <div className="relative z-10 max-w-4xl mx-auto">
          <span className="material-icons text-7xl text-white/10 mb-8">format_quote</span>
          <blockquote className="font-serif text-4xl md:text-6xl text-[#e6e0d4] leading-tight italic font-light">
            "Your worst sin is that you have destroyed and betrayed yourself for nothing."
          </blockquote>
          {/* Changed 'class' to 'className' as per React requirements to fix the error on line 111/112 */}
          <cite className="block mt-12 font-display text-sm tracking-[0.3em] text-white/50 uppercase not-italic">— Fyodor Dostoevsky</cite>
        </div>
      </section>
    </div>
  );
};

export default Home;