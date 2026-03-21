import React from 'react';

export default function Footer() {
  return (
    <footer className="bg-enterprise-blue text-white py-24 px-6 border-t border-white/10 relative overflow-hidden">
      <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-enterprise-blue via-enterprise-gold to-enterprise-blue"></div>
      
      <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 relative z-10">
        <div className="col-span-1 md:col-span-2">
          <h3 className="text-4xl font-black mb-6 tracking-tighter uppercase" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            WORK<span className="text-enterprise-gold">ROCKS</span>
          </h3>
          <p className="text-blue-100/60 font-light text-lg leading-relaxed max-w-md">
            The ultimate enterprise ecosystem for luxury business, high-end housing, and professional networking. 
            Redefining excellence in the digital age.
          </p>
          <div className="mt-10 flex gap-6">
            {/* Social icons could go here */}
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-enterprise-gold hover:text-enterprise-blue transition-all cursor-pointer">
              <span className="font-black text-xs">FB</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-enterprise-gold hover:text-enterprise-blue transition-all cursor-pointer">
              <span className="font-black text-xs">IG</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center hover:bg-enterprise-gold hover:text-enterprise-blue transition-all cursor-pointer">
              <span className="font-black text-xs">LI</span>
            </div>
          </div>
        </div>
        
        <div>
          <h4 className="font-black mb-8 uppercase tracking-[0.2em] text-enterprise-gold text-xs">Navigation</h4>
          <ul className="space-y-4 text-blue-100/80 font-medium">
            <li><a href="/" className="hover:text-enterprise-gold transition-colors duration-300">Home</a></li>
            <li><a href="/marketplace" className="hover:text-enterprise-gold transition-colors duration-300">Marketplace</a></li>
            <li><a href="/real-estate" className="hover:text-enterprise-gold transition-colors duration-300">Real Estate</a></li>
            <li><a href="/about" className="hover:text-enterprise-gold transition-colors duration-300">About Us</a></li>
          </ul>
        </div>
        
        <div>
          <h4 className="font-black mb-8 uppercase tracking-[0.2em] text-enterprise-gold text-xs">Legal & Contact</h4>
          <ul className="space-y-4 text-blue-100/80 font-medium">
            <li><a href="#" className="hover:text-enterprise-gold transition-colors duration-300">Terms of Service</a></li>
            <li><a href="#" className="hover:text-enterprise-gold transition-colors duration-300">Privacy Policy</a></li>
            <li className="pt-4 text-white font-black">zaks.natali@gmail.com</li>
          </ul>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto mt-24 pt-12 border-t border-white/5 flex flex-col md:flex-row justify-between items-center gap-6 text-blue-100/40 text-xs font-black uppercase tracking-widest">
        <p>© 2026 WORKROCKS ENTERPRISE. ALL RIGHTS RESERVED.</p>
        <p>DESIGNED FOR EXCELLENCE</p>
      </div>
      
      {/* Decorative background element */}
      <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-enterprise-gold/5 rounded-full blur-[100px]"></div>
    </footer>
  );
}
