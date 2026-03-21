import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Building2, Home, Plus, CheckCircle, Clock, XCircle, ChevronRight, Filter, Search, LayoutGrid, List, MapPin } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { collection, query, where, getDocs, orderBy, limit } from 'firebase/firestore';
import { db } from '../firebase';
import { ProjectListing, PropertyListing } from '../types';
import { Link } from 'react-router-dom';

const RealEstate: React.FC = () => {
  const { user } = useAuth();
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'projects' | 'properties'>('projects');
  const [projects, setProjects] = useState<ProjectListing[]>([]);
  const [properties, setProperties] = useState<PropertyListing[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchListings = async () => {
      setLoading(true);
      try {
        // Fetch published projects
        const projectsQuery = query(
          collection(db, 'project_listings'),
          where('status', '==', 'published'),
          orderBy('createdAt', 'desc'),
          limit(10)
        );
        const projectsSnap = await getDocs(projectsQuery);
        setProjects(projectsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as ProjectListing)));

        // Fetch published properties
        const propertiesQuery = query(
          collection(db, 'property_listings'),
          where('status', '==', 'published'),
          orderBy('createdAt', 'desc'),
          limit(10)
        );
        const propertiesSnap = await getDocs(propertiesQuery);
        setProperties(propertiesSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as PropertyListing)));
      } catch (error) {
        console.error("Error fetching listings:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchListings();
  }, []);

  return (
    <div className="min-h-screen bg-enterprise-light pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <p className="text-enterprise-gold font-black uppercase tracking-[0.3em] text-xs mb-4">Luxury Real Estate</p>
            <h1 className="text-5xl md:text-7xl font-black text-enterprise-blue mb-6 tracking-tighter uppercase leading-none" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Real <span className="text-enterprise-gold">Estate</span>
            </h1>
            <p className="text-slate-600 text-xl font-light leading-relaxed">
              Discover elite residential projects and exclusive private listings. 
              Curated for the discerning investor and homeowner.
            </p>
          </div>
          <div className="flex flex-wrap gap-4">
            <Link 
              to="/real-estate/publish"
              className="gold-button flex items-center gap-3 px-10 py-5"
            >
              <Plus className="w-6 h-6" />
              <span className="tracking-widest">PUBLISH LISTING</span>
            </Link>
            {user?.role === 'admin' && (
              <Link 
                to="/real-estate/admin"
                className="blue-outline-button flex items-center gap-3 px-10 py-5"
              >
                <CheckCircle className="w-6 h-6" />
                <span className="tracking-widest">ADMIN PANEL</span>
              </Link>
            )}
          </div>
        </div>

        {/* Tabs & Filters */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border border-slate-100 mb-16">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="flex bg-slate-50 p-2 rounded-2xl w-fit border border-slate-100">
              <button
                onClick={() => setActiveTab('projects')}
                className={`flex items-center gap-3 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all duration-300 ${
                  activeTab === 'projects' ? 'bg-enterprise-blue text-enterprise-gold shadow-lg' : 'text-slate-400 hover:text-enterprise-blue'
                }`}
              >
                <Building2 size={18} />
                Projects
              </button>
              <button
                onClick={() => setActiveTab('properties')}
                className={`flex items-center gap-3 px-8 py-3 rounded-xl font-black uppercase tracking-widest text-xs transition-all duration-300 ${
                  activeTab === 'properties' ? 'bg-enterprise-blue text-enterprise-gold shadow-lg' : 'text-slate-400 hover:text-enterprise-blue'
                }`}
              >
                <Home size={18} />
                Private Sales
              </button>
            </div>

            <div className="flex items-center gap-4 flex-1 md:justify-end">
              <div className="relative flex-grow max-w-md group">
                <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-enterprise-blue transition-colors" size={20} />
                <input 
                  type="text" 
                  placeholder="Search by city or project..."
                  className="w-full pl-14 pr-6 py-4 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-enterprise-blue/5 focus:bg-white transition-all text-lg font-medium"
                />
              </div>
              <button className="flex items-center gap-3 px-6 py-4 bg-slate-50 border border-slate-100 rounded-2xl text-slate-600 hover:bg-slate-100 transition-colors font-black uppercase tracking-widest text-xs">
                <Filter size={18} />
                Filters
              </button>
            </div>
          </div>
        </div>

        {/* Listings Grid */}
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} className="bg-white rounded-[3rem] overflow-hidden shadow-xl border border-slate-100 animate-pulse h-[500px]" />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {activeTab === 'projects' ? (
              projects.length > 0 ? (
                projects.map(project => (
                  <ListingCard key={project.id} type="project" data={project} />
                ))
              ) : (
                <div className="col-span-full py-32 text-center bg-white rounded-[4rem] shadow-2xl border border-slate-100">
                  <Building2 className="mx-auto text-slate-200 mb-8" size={80} />
                  <h3 className="text-3xl font-black text-enterprise-blue mb-4 uppercase tracking-tight">No projects found</h3>
                  <p className="text-slate-500 text-lg font-light max-w-md mx-auto">Be the first to publish a new real estate project in our elite collection.</p>
                </div>
              )
            ) : (
              properties.length > 0 ? (
                properties.map(property => (
                  <ListingCard key={property.id} type="property" data={property} />
                ))
              ) : (
                <div className="col-span-full py-32 text-center bg-white rounded-[4rem] shadow-2xl border border-slate-100">
                  <Home className="mx-auto text-slate-200 mb-8" size={80} />
                  <h3 className="text-3xl font-black text-enterprise-blue mb-4 uppercase tracking-tight">No apartments found</h3>
                  <p className="text-slate-500 text-lg font-light max-w-md mx-auto">Publish your luxury apartment for sale today!</p>
                </div>
              )
            )}
          </div>
        )}
      </div>
    </div>
  );
};

const ListingCard: React.FC<{ type: 'project' | 'property', data: any }> = ({ type, data }) => {
  const imageUrl = data.mediaUrls && data.mediaUrls.length > 0 
    ? data.mediaUrls[0] 
    : `https://picsum.photos/seed/${data.id}/1200/800`;

  return (
    <motion.div 
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -15 }}
      className="bg-white rounded-[3rem] overflow-hidden shadow-xl border border-slate-100 hover:shadow-[0_40px_80px_-20px_rgba(0,33,71,0.15)] transition-all duration-500 group"
    >
      <div className="relative h-72 overflow-hidden">
        <img 
          src={imageUrl} 
          alt={type === 'project' ? data.projectName : `Apartment in ${data.city}`}
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-enterprise-blue/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity duration-500"></div>
        
        <div className="absolute top-6 left-6 flex flex-col gap-3">
          <span className="bg-white/90 backdrop-blur-md text-enterprise-blue text-xs font-black px-4 py-2 rounded-xl uppercase tracking-widest shadow-lg">
            {type === 'project' ? 'Elite Project' : 'Private Sale'}
          </span>
          {type === 'project' && (
            <span className="bg-enterprise-gold text-enterprise-blue text-xs font-black px-4 py-2 rounded-xl uppercase tracking-widest shadow-lg">
              {data.projectStage?.replace('_', ' ')}
            </span>
          )}
        </div>
        
        <div className="absolute bottom-6 right-6 bg-white/95 backdrop-blur-md text-enterprise-blue font-black px-6 py-3 rounded-2xl shadow-xl text-xl tracking-tighter">
          {type === 'project' ? 'From ₪2.5M' : `₪${data.price?.toLocaleString()}`}
        </div>
      </div>
      
      <div className="p-10">
        <div className="flex items-center gap-2 text-slate-400 text-xs font-black uppercase tracking-[0.2em] mb-4">
          <MapPin size={14} className="text-enterprise-gold" />
          <span>{data.city}, {data.address || 'Israel'}</span>
        </div>
        
        <h3 className="text-2xl font-black text-enterprise-blue mb-6 line-clamp-1 group-hover:text-enterprise-gold transition-colors duration-300 tracking-tight">
          {type === 'project' ? data.projectName : `${data.rooms} Rooms Luxury Residence`}
        </h3>
        
        <div className="grid grid-cols-3 gap-4 text-slate-600 text-sm mb-10 pb-10 border-b border-slate-100">
          {type === 'project' ? (
            <>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Buildings</span>
                <span className="font-black text-enterprise-blue text-lg">{data.buildingCount || 1}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Units</span>
                <span className="font-black text-enterprise-blue text-lg">{data.totalUnits || 0}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Delivery</span>
                <span className="font-black text-enterprise-blue text-lg">{data.occupancyDate || 'TBD'}</span>
              </div>
            </>
          ) : (
            <>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Rooms</span>
                <span className="font-black text-enterprise-blue text-lg">{data.rooms}</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Area</span>
                <span className="font-black text-enterprise-blue text-lg">{data.area}m²</span>
              </div>
              <div className="flex flex-col">
                <span className="text-xs text-slate-400 uppercase font-black tracking-widest mb-1">Floor</span>
                <span className="font-black text-enterprise-blue text-lg">{data.floor}/{data.totalFloors}</span>
              </div>
            </>
          )}
        </div>

        <Link 
          to={`/real-estate/${type}/${data.id}`}
          className="gold-button flex items-center justify-center gap-3 w-full !py-5 !text-sm"
        >
          View Exclusive Details
          <ChevronRight size={18} />
        </Link>
      </div>
    </motion.div>
  );
};

export default RealEstate;
