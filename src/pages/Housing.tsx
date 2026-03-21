import React from 'react';
import { motion } from 'motion/react';
import { Building2, MapPin, ChevronRight, ArrowRight, Star } from 'lucide-react';
import { Link } from 'react-router-dom';

const projects = [
  {
    id: '1',
    title: 'The Platinum Towers',
    location: 'Tel Aviv, Central District',
    description: 'Ultra-luxury residential towers featuring panoramic Mediterranean views and world-class amenities.',
    image: 'https://picsum.photos/seed/tower/1200/800',
    status: 'Under Construction',
    price: 'From ₪4.2M'
  },
  {
    id: '2',
    title: 'Emerald Gardens',
    location: 'Herzliya Pituach',
    description: 'Exclusive gated community with private villas, botanical gardens, and 24/7 concierge service.',
    image: 'https://picsum.photos/seed/garden/1200/800',
    status: 'Pre-Sale',
    price: 'From ₪8.5M'
  },
  {
    id: '3',
    title: 'Skyline Heights',
    location: 'Ramat Gan',
    description: 'Modern urban living at its finest. High-tech apartments with smart home integration and rooftop infinity pool.',
    image: 'https://picsum.photos/seed/skyline/1200/800',
    status: 'Completed',
    price: 'From ₪2.8M'
  }
];

export default function Housing() {
  return (
    <div className="min-h-screen bg-enterprise-light pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-6">
        {/* Header */}
        <div className="max-w-3xl mb-20">
          <p className="text-enterprise-gold font-black uppercase tracking-[0.3em] text-xs mb-4">Elite Living</p>
          <h1 className="text-5xl md:text-8xl font-black text-enterprise-blue mb-8 tracking-tighter uppercase leading-[0.9]" style={{ fontFamily: 'Montserrat, sans-serif' }}>
            Housing <span className="text-enterprise-gold">Projects</span>
          </h1>
          <p className="text-slate-600 text-xl font-light leading-relaxed">
            Explore our portfolio of premium residential developments. 
            From high-rise luxury to serene gated communities, we define the future of living.
          </p>
        </div>

        {/* Featured Project */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="relative rounded-[4rem] overflow-hidden shadow-2xl mb-24 group"
        >
          <div className="absolute inset-0">
            <img 
              src="https://picsum.photos/seed/luxury/1920/1080" 
              alt="Featured Project" 
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-1000"
              referrerPolicy="no-referrer"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-enterprise-blue via-enterprise-blue/40 to-transparent"></div>
          </div>
          
          <div className="relative z-10 p-12 md:p-24 max-w-2xl">
            <div className="flex items-center gap-3 text-enterprise-gold mb-6">
              <Star className="w-6 h-6 fill-current" />
              <span className="font-black uppercase tracking-widest text-sm">Project of the Year</span>
            </div>
            <h2 className="text-4xl md:text-6xl font-black text-white mb-6 uppercase tracking-tighter leading-none">The Grand <br />Residency</h2>
            <p className="text-white/80 text-lg mb-10 font-light leading-relaxed">
              A masterpiece of modern architecture located in the heart of the city. 
              Experience unparalleled luxury with private elevators, personal spas, and 360-degree views.
            </p>
            <button className="gold-button px-10 py-5 flex items-center gap-3">
              <span className="tracking-widest">EXPLORE MASTERPIECE</span>
              <ArrowRight className="w-6 h-6" />
            </button>
          </div>
        </motion.div>

        {/* Projects Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          {projects.map((project, index) => (
            <motion.div
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-[3rem] overflow-hidden shadow-xl border border-slate-100 group hover:shadow-[0_40px_80px_-20px_rgba(0,33,71,0.15)] transition-all duration-500"
            >
              <div className="relative h-64 overflow-hidden">
                <img 
                  src={project.image} 
                  alt={project.title} 
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute top-6 left-6 bg-enterprise-blue/90 backdrop-blur-md text-enterprise-gold text-[10px] font-black px-4 py-2 rounded-xl uppercase tracking-widest">
                  {project.status}
                </div>
              </div>
              
              <div className="p-10">
                <div className="flex items-center gap-2 text-slate-400 text-[10px] font-black uppercase tracking-widest mb-4">
                  <MapPin size={14} className="text-enterprise-gold" />
                  <span>{project.location}</span>
                </div>
                <h3 className="text-2xl font-black text-enterprise-blue mb-4 uppercase tracking-tight group-hover:text-enterprise-gold transition-colors">
                  {project.title}
                </h3>
                <p className="text-slate-500 text-sm font-light leading-relaxed mb-8 line-clamp-2">
                  {project.description}
                </p>
                <div className="flex items-center justify-between pt-8 border-t border-slate-100">
                  <span className="text-enterprise-blue font-black text-lg tracking-tighter">{project.price}</span>
                  <Link 
                    to={`/housing/${project.id}`}
                    className="w-12 h-12 bg-slate-50 text-enterprise-blue rounded-2xl flex items-center justify-center hover:bg-enterprise-gold hover:text-enterprise-blue transition-all duration-300"
                  >
                    <ChevronRight size={20} />
                  </Link>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* CTA Section */}
        <motion.div 
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="mt-32 bg-enterprise-blue rounded-[4rem] p-12 md:p-24 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 left-0 w-full h-full opacity-10 pointer-events-none">
            <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full bg-enterprise-gold blur-[120px]"></div>
          </div>
          
          <div className="relative z-10 max-w-3xl mx-auto">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 uppercase tracking-tighter leading-none">Ready to find your <br />dream home?</h2>
            <p className="text-white/70 text-xl font-light mb-12 leading-relaxed">
              Our expert agents are ready to guide you through our exclusive portfolio of luxury housing projects.
            </p>
            <div className="flex flex-wrap justify-center gap-6">
              <button className="gold-button px-12 py-6 text-lg">
                <span className="tracking-[0.2em]">CONSULT AN AGENT</span>
              </button>
              <button className="white-button !px-12 !py-6 !rounded-[2rem] !text-lg !tracking-[0.2em]">
                VIEW ALL PROJECTS
              </button>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
