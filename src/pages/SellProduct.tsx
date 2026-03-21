import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { 
  Plus, 
  Upload, 
  X, 
  ChevronLeft, 
  ShoppingBag, 
  ShieldCheck, 
  Truck, 
  Info,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

const SellProduct: React.FC = () => {
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: '',
    category: 'Electronics',
    manufacturer: '',
    importer: '',
    images: [] as string[]
  });

  const categories = ['Electronics', 'Home', 'Fashion', 'Industrial', 'Construction', 'Other'];

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      // In a real app, upload to storage. For now, use placeholder URLs.
      const newImages = Array.from(files).map((_, i) => `https://picsum.photos/seed/product-${Date.now()}-${i}/800/800`);
      setFormData(prev => ({ ...prev, images: [...prev.images, ...newImages] }));
    }
  };

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      navigate('/login');
      return;
    }

    setLoading(true);
    try {
      const productData: Omit<Product, 'id'> = {
        userId: auth.currentUser.uid,
        name: formData.name,
        description: formData.description,
        price: parseFloat(formData.price),
        category: formData.category,
        manufacturer: formData.manufacturer,
        importer: formData.importer,
        images: formData.images,
        status: 'pending',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      await addDoc(collection(db, 'products'), productData);
      setSuccess(true);
      setTimeout(() => {
        navigate('/marketplace');
      }, 3000);
    } catch (error) {
      console.error("Error listing product:", error);
      alert("Failed to list product. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center px-4 bg-gray-50">
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white p-12 rounded-[3rem] shadow-2xl max-w-md w-full text-center"
        >
          <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8">
            <CheckCircle2 className="w-12 h-12" />
          </div>
          <h2 className="text-3xl font-black text-gray-900 mb-4">Product Submitted!</h2>
          <p className="text-gray-600 mb-8 leading-relaxed">
            Your product has been submitted for review. An administrator will approve it shortly.
          </p>
          <Link
            to="/marketplace"
            className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-colors"
          >
            Back to Marketplace
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/marketplace" className="inline-flex items-center text-gray-500 hover:text-indigo-600 font-medium mb-8 transition-colors">
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to Marketplace
        </Link>

        <div className="bg-white rounded-[2.5rem] shadow-sm border border-gray-100 overflow-hidden">
          <div className="p-8 md:p-12 border-b border-gray-100 bg-indigo-50/50">
            <div className="flex items-center gap-4 mb-4">
              <div className="p-3 bg-indigo-600 text-white rounded-2xl shadow-lg shadow-indigo-200">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h1 className="text-3xl font-black text-gray-900">List Your Product</h1>
            </div>
            <p className="text-gray-600 max-w-2xl">
              Reach thousands of customers. All products are reviewed by our team to ensure quality and reliability.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="p-8 md:p-12 space-y-10">
            {/* Basic Info */}
            <section className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Info className="w-5 h-5 text-indigo-600" />
                Basic Information
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Product Name</label>
                  <input
                    required
                    type="text"
                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    placeholder="e.g. Professional Concrete Mixer"
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Category</label>
                  <select
                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  >
                    {categories.map(cat => (
                      <option key={cat} value={cat}>{cat}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700 ml-1">Description</label>
                <textarea
                  required
                  rows={4}
                  className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium resize-none"
                  placeholder="Describe your product features, specifications, and condition..."
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
            </section>

            {/* Pricing & Manufacturer */}
            <section className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-indigo-600" />
                Pricing & Supply
              </h2>
              
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Price (₪)</label>
                  <input
                    required
                    type="number"
                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    placeholder="0.00"
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                  />
                </div>
                
                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Manufacturer</label>
                  <input
                    required
                    type="text"
                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    placeholder="Company Name"
                    value={formData.manufacturer}
                    onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-bold text-gray-700 ml-1">Importer</label>
                  <input
                    type="text"
                    className="w-full px-5 py-4 bg-gray-50 border-none rounded-2xl focus:ring-2 focus:ring-indigo-500 transition-all font-medium"
                    placeholder="Importer Name (Optional)"
                    value={formData.importer}
                    onChange={(e) => setFormData({ ...formData, importer: e.target.value })}
                  />
                </div>
              </div>
            </section>

            {/* Images */}
            <section className="space-y-6">
              <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                <Upload className="w-5 h-5 text-indigo-600" />
                Product Images
              </h2>
              
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                {formData.images.map((img, idx) => (
                  <div key={idx} className="aspect-square relative rounded-2xl overflow-hidden group shadow-sm">
                    <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                    <button
                      type="button"
                      onClick={() => removeImage(idx)}
                      className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                
                {formData.images.length < 8 && (
                  <label className="aspect-square flex flex-col items-center justify-center border-2 border-dashed border-gray-200 rounded-2xl hover:border-indigo-500 hover:bg-indigo-50 transition-all cursor-pointer group">
                    <Plus className="w-8 h-8 text-gray-300 group-hover:text-indigo-600 mb-2" />
                    <span className="text-xs font-bold text-gray-400 group-hover:text-indigo-600 uppercase tracking-wider">Add Image</span>
                    <input type="file" multiple accept="image/*" className="hidden" onChange={handleImageUpload} />
                  </label>
                )}
              </div>
            </section>

            {/* Escrow Notice */}
            <div className="p-6 bg-amber-50 rounded-3xl border border-amber-100 flex gap-4">
              <AlertCircle className="w-6 h-6 text-amber-600 flex-shrink-0" />
              <div>
                <h4 className="font-bold text-amber-900 mb-1">Escrow Policy Reminder</h4>
                <p className="text-sm text-amber-800 leading-relaxed">
                  All marketplace transactions use our Escrow system. Funds will be held by Workrocks and released to you 
                  within 15 business days after the customer confirms delivery.
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100 flex flex-col md:flex-row gap-4 items-center justify-between">
              <div className="flex items-center text-gray-500 text-sm font-medium">
                <Truck className="w-4 h-4 mr-2" />
                Shipping is handled by the seller
              </div>
              
              <button
                type="submit"
                disabled={loading}
                className="w-full md:w-auto px-12 py-5 bg-indigo-600 text-white rounded-2xl font-black text-lg shadow-xl shadow-indigo-200 hover:bg-indigo-700 active:scale-[0.98] transition-all disabled:opacity-50"
              >
                {loading ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin mx-auto" />
                ) : (
                  'Submit Listing for Review'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SellProduct;
