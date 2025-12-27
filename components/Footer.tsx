
import React from 'react';

const Footer: React.FC = () => {
  return (
    <footer className="bg-[#2c2824] dark:bg-black text-[#d4c5b0] pt-24 pb-12 border-t border-gray-800">
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-16 mb-20">
        <div className="col-span-1 md:col-span-2">
          <div className="flex items-center space-x-3 mb-8">
            <span className="material-icons text-4xl">history_edu</span>
            <span className="font-display font-bold text-3xl tracking-widest text-white">Poetica</span>
          </div>
          <p className="font-serif text-xl opacity-80 max-w-md leading-relaxed italic">
            "We read to know we are not alone." <br/>
            A digital refuge for the romantics, the cynics, and the dreamers, established in the shadow of the department.
          </p>
        </div>
        
        <div>
          <h4 className="font-display uppercase tracking-[0.2em] text-xs text-white mb-8">Department</h4>
          <ul className="space-y-4 font-serif text-lg opacity-70">
            <li><a href="#" className="hover:text-white transition-colors">The Manifesto</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Archives</a></li>
            <li><a href="#" className="hover:text-white transition-colors">The Salon</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Membership</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-display uppercase tracking-[0.2em] text-xs text-white mb-8">Correspondence</h4>
          <ul className="space-y-4 font-serif text-lg opacity-70">
            <li><a href="#" className="hover:text-white transition-colors">Instagram</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Twitter / X</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Newsletter</a></li>
            <li><a href="#" className="hover:text-white transition-colors">Submissions</a></li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-6 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center text-xs font-display tracking-[0.2em] opacity-40 uppercase">
        <p>© 2026 THE POETS DEPARTMENT</p>
        <div className="mt-6 md:mt-0 flex space-x-10">
          <a href="#" className="hover:text-white transition-colors">Privacy</a>
          <a href="#" className="hover:text-white transition-colors">Terms</a>
          <a href="#" className="hover:text-white transition-colors">Copyright</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
