import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Search, 
  Filter, 
  ShoppingBag, 
  ChevronRight, 
  Star, 
  ShieldCheck, 
  Truck, 
  ArrowUpDown,
  Plus
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db } from '../firebase';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

const Marketplace: React.FC = () => {
  const { t } = useLanguage();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [sortBy, setSortBy] = useState('newest');

  const categories = ['All', 'Electronics', 'Home', 'Fashion', 'Industrial', 'Construction', 'Other'];

  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const q = query(
          collection(db, 'products'),
          where('status', '==', 'active'),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const productsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
        setProducts(productsData);
      } catch (error) {
        console.error("Error fetching products:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, []);

  const filteredProducts = products.filter(product => {
    const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                         product.description?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'All' || product.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-screen bg-enterprise-light pt-32 pb-24">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-8">
          <div className="max-w-2xl">
            <p className="text-enterprise-gold font-black uppercase tracking-[0.3em] text-xs mb-4">Premium Catalog</p>
            <h1 className="text-5xl md:text-7xl font-black text-enterprise-blue mb-6 tracking-tighter uppercase leading-none" style={{ fontFamily: 'Montserrat, sans-serif' }}>
              Market<span className="text-enterprise-gold">place</span>
            </h1>
            <p className="text-slate-600 text-xl font-light leading-relaxed">
              Direct access to elite manufacturers and global importers. 
              Secured by Workrocks Enterprise Escrow protection.
            </p>
          </div>
          <Link 
            to="/marketplace/sell"
            className="gold-button flex items-center gap-3 px-10 py-5"
          >
            <Plus className="w-6 h-6" />
            <span className="tracking-widest">SELL A PRODUCT</span>
          </Link>
        </div>

        {/* Search and Filters */}
        <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl mb-16 border border-slate-100">
          <div className="flex flex-col lg:flex-row gap-6">
            <div className="relative flex-1 group">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-enterprise-blue transition-colors w-6 h-6" />
              <input
                type="text"
                placeholder="Search premium products, manufacturers..."
                className="w-full pl-14 pr-6 py-5 bg-slate-50 border-none rounded-2xl focus:ring-4 focus:ring-enterprise-blue/5 focus:bg-white transition-all text-lg font-medium"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
            
            <div className="flex flex-wrap gap-4">
              <div className="flex items-center space-x-3 bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 focus-within:border-enterprise-blue transition-all">
                <Filter className="w-5 h-5 text-slate-500" />
                <select 
                  className="bg-transparent border-none focus:ring-0 text-sm font-black uppercase tracking-widest text-slate-700 cursor-pointer"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>

              <div className="flex items-center space-x-3 bg-slate-50 px-6 py-4 rounded-2xl border border-slate-100 focus-within:border-enterprise-blue transition-all">
                <ArrowUpDown className="w-5 h-5 text-slate-500" />
                <select 
                  className="bg-transparent border-none focus:ring-0 text-sm font-black uppercase tracking-widest text-slate-700 cursor-pointer"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                >
                  <option value="newest">Newest First</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                </select>
              </div>
            </div>
          </div>
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white rounded-[2.5rem] h-[450px] animate-pulse shadow-xl" />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
            {filteredProducts.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                whileHover={{ y: -15 }}
                className="bg-white rounded-[2.5rem] shadow-xl overflow-hidden border border-slate-100 group transition-all duration-500 hover:shadow-[0_40px_80px_-20px_rgba(0,33,71,0.15)]"
              >
                <Link to={`/marketplace/product/${product.id}`}>
                  <div className="aspect-square relative overflow-hidden bg-slate-100">
                    <img
                      src={product.images?.[0] || 'https://picsum.photos/seed/product/600/600'}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute top-5 right-5">
                      <span className="bg-white/90 backdrop-blur-md px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest text-enterprise-blue shadow-lg">
                        {product.category}
                      </span>
                    </div>
                    <div className="absolute inset-0 bg-gradient-to-t from-enterprise-blue/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
                  </div>
                  
                  <div className="p-8">
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-black text-slate-400 uppercase tracking-[0.2em]">
                        {product.manufacturer || 'Enterprise Partner'}
                      </span>
                      <div className="flex items-center text-enterprise-gold">
                        <Star className="w-4 h-4 fill-current" />
                        <span className="text-xs font-black text-slate-700 ml-1.5">4.9</span>
                      </div>
                    </div>
                    
                    <h3 className="text-xl font-black text-enterprise-blue mb-4 line-clamp-2 leading-tight group-hover:text-enterprise-gold transition-colors duration-300">
                      {product.name}
                    </h3>
                    
                    <div className="flex items-center justify-between mt-8">
                      <div className="flex flex-col">
                        <span className="text-3xl font-black text-enterprise-blue tracking-tighter">₪{product.price.toLocaleString()}</span>
                        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Premium Grade</span>
                      </div>
                      <div className="w-14 h-14 bg-slate-50 text-enterprise-blue rounded-2xl flex items-center justify-center group-hover:bg-enterprise-gold group-hover:text-enterprise-blue transition-all duration-500 shadow-inner">
                        <ShoppingBag className="w-6 h-6" />
                      </div>
                    </div>
                  </div>
                </Link>
                
                <div className="px-8 py-5 bg-slate-50/50 border-t border-slate-100 flex items-center justify-between text-xs font-black text-slate-500 uppercase tracking-[0.15em]">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-emerald-600" />
                    <span>Escrow Verified</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-enterprise-blue" />
                    <span>Global Logistics</span>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-32 bg-white rounded-[4rem] shadow-2xl border border-slate-100">
            <div className="w-24 h-24 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-8">
              <ShoppingBag className="w-12 h-12 text-slate-200" />
            </div>
            <h3 className="text-3xl font-black text-enterprise-blue mb-4 uppercase tracking-tight">No products found</h3>
            <p className="text-slate-500 text-lg font-light max-w-md mx-auto">Try adjusting your search or filters to discover our elite collection.</p>
          </div>
        )}

        {/* Features Section */}
        <div className="mt-32 grid grid-cols-1 md:grid-cols-3 gap-12">
          <motion.div 
            whileHover={{ y: -10 }}
            className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-enterprise-blue/5 rounded-bl-[5rem] -mr-8 -mt-8 transition-all group-hover:scale-150"></div>
            <div className="w-16 h-16 bg-enterprise-blue text-enterprise-gold rounded-2xl flex items-center justify-center mb-10 shadow-2xl shadow-enterprise-blue/20">
              <ShieldCheck className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-enterprise-blue mb-6 uppercase tracking-tight">Enterprise Escrow</h3>
            <p className="text-slate-600 leading-relaxed text-lg font-light">Capital is secured within the Workrocks ecosystem and only released upon successful delivery verification.</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -10 }}
            className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-enterprise-gold/5 rounded-bl-[5rem] -mr-8 -mt-8 transition-all group-hover:scale-150"></div>
            <div className="w-16 h-16 bg-enterprise-gold text-enterprise-blue rounded-2xl flex items-center justify-center mb-10 shadow-2xl shadow-enterprise-gold/20">
              <Star className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-enterprise-blue mb-6 uppercase tracking-tight">Elite Partners</h3>
            <p className="text-slate-600 leading-relaxed text-lg font-light">We exclusively partner with verified manufacturers and top-tier importers to guarantee product excellence.</p>
          </motion.div>
          
          <motion.div 
            whileHover={{ y: -10 }}
            className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-xl relative overflow-hidden group"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600/5 rounded-bl-[5rem] -mr-8 -mt-8 transition-all group-hover:scale-150"></div>
            <div className="w-16 h-16 bg-emerald-600 text-white rounded-2xl flex items-center justify-center mb-10 shadow-2xl shadow-emerald-600/20">
              <Truck className="w-8 h-8" />
            </div>
            <h3 className="text-2xl font-black text-enterprise-blue mb-6 uppercase tracking-tight">Direct Logistics</h3>
            <p className="text-slate-600 leading-relaxed text-lg font-light">Optimized supply chain management ensures direct shipping from source to destination, reducing overhead.</p>
          </motion.div>
        </div>
      </div>
    </div>
  );
};

export default Marketplace;
