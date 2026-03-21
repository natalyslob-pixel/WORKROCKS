import React, { useState } from 'react';
import { motion } from 'motion/react';
import { Home, MapPin, Ruler, Building, Info, CheckCircle, Upload, Plus, Trash2, Save, Send, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const PropertyForm: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    country: 'Israel',
    city: '',
    rooms: 3,
    builtArea: 0,
    balconySize: 0,
    hasMamad: false,
    floor: 0,
    totalFloors: 0,
    yearBuilt: 2020,
    hasElevator: false,
    hasAC: false,
    description: '',
    price: 0,
    phone: '',
  });

  const [mediaFiles, setMediaFiles] = useState<any[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : 
               type === 'number' ? parseFloat(value) : value
    }));
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        isPrimary: mediaFiles.length === 0,
        type: 'image'
      }));
      setMediaFiles(prev => [...prev, ...newFiles].slice(0, 3)); // Limit to 3
    }
  };

  const removeMedia = (index: number) => {
    setMediaFiles(prev => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      // 1. Upload images
      let mediaUrls: string[] = [];
      if (mediaFiles.length > 0) {
        const formDataUpload = new FormData();
        mediaFiles.forEach(m => formDataUpload.append('files', m.file));
        
        const uploadRes = await fetch('/api/real-estate/upload', {
          method: 'POST',
          body: formDataUpload
        });
        
        if (uploadRes.ok) {
          const { urls } = await uploadRes.json();
          mediaUrls = urls;
        }
      }

      // 2. Submit property listing
      const response = await fetch('/api/real-estate/property', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          property: formData,
          mediaFiles: mediaUrls.map((url, idx) => ({
            url,
            mediaType: 'image',
            isPrimary: mediaFiles[idx].isPrimary
          }))
        })
      });

      if (response.ok) {
        setSuccess(true);
        setTimeout(() => navigate('/real-estate'), 3000);
      }
    } catch (error) {
      console.error("Error submitting property:", error);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <motion.div 
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-12 rounded-3xl shadow-xl text-center max-w-2xl mx-auto"
      >
        <div className="w-20 h-20 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle size={48} />
        </div>
        <h2 className="text-3xl font-bold text-blue-900 mb-4">Listing Submitted!</h2>
        <p className="text-gray-600 mb-8">
          Your apartment listing has been submitted for approval. 
          Our admin team will review it and notify you within 24 hours.
        </p>
        <button 
          onClick={() => navigate('/real-estate')}
          className="bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition-all"
        >
          Back to Real Estate
        </button>
      </motion.div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-8">
      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center">
            <MapPin size={20} />
          </div>
          <h3 className="text-xl font-bold text-blue-900">Location Details</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Country</label>
            <input 
              type="text" 
              name="country"
              value={formData.country}
              disabled
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl text-gray-500 cursor-not-allowed"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">City *</label>
            <input 
              type="text" 
              name="city"
              required
              placeholder="e.g. Tel Aviv"
              value={formData.city}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
            <Ruler size={20} />
          </div>
          <h3 className="text-xl font-bold text-blue-900">Apartment Specifications</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Rooms</label>
            <input 
              type="number" 
              name="rooms"
              step="0.5"
              value={formData.rooms}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Built Area (m²)</label>
            <input 
              type="number" 
              name="builtArea"
              value={formData.builtArea}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Balcony Size (m²)</label>
            <input 
              type="number" 
              name="balconySize"
              value={formData.balconySize}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Floor</label>
            <input 
              type="number" 
              name="floor"
              value={formData.floor}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Total Floors</label>
            <input 
              type="number" 
              name="totalFloors"
              value={formData.totalFloors}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Year Built</label>
            <input 
              type="number" 
              name="yearBuilt"
              value={formData.yearBuilt}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-6 p-4 bg-gray-50 rounded-2xl">
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="checkbox" 
              name="hasMamad"
              checked={formData.hasMamad}
              onChange={handleInputChange}
              className="w-5 h-5 rounded border-gray-300 text-blue-900 focus:ring-blue-900/20"
            />
            <span className="text-sm font-bold text-gray-700 group-hover:text-blue-900 transition-colors">Mamad (Safe Room)</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="checkbox" 
              name="hasElevator"
              checked={formData.hasElevator}
              onChange={handleInputChange}
              className="w-5 h-5 rounded border-gray-300 text-blue-900 focus:ring-blue-900/20"
            />
            <span className="text-sm font-bold text-gray-700 group-hover:text-blue-900 transition-colors">Elevator</span>
          </label>
          <label className="flex items-center gap-3 cursor-pointer group">
            <input 
              type="checkbox" 
              name="hasAC"
              checked={formData.hasAC}
              onChange={handleInputChange}
              className="w-5 h-5 rounded border-gray-300 text-blue-900 focus:ring-blue-900/20"
            />
            <span className="text-sm font-bold text-gray-700 group-hover:text-blue-900 transition-colors">Air Conditioning</span>
          </label>
        </div>
      </div>

      <div className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100">
        <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
          <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
            <Upload size={20} />
          </div>
          <h3 className="text-xl font-bold text-blue-900">Media & Description</h3>
        </div>

        <div className="space-y-6 mb-8">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Description</label>
            <textarea 
              name="description"
              rows={4}
              placeholder="Tell us more about your apartment..."
              value={formData.description}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all resize-none"
            />
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <label className="text-sm font-bold text-gray-700">Apartment Images (Max 3)</label>
              <span className="text-xs text-gray-400">{mediaFiles.length}/3</span>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {mediaFiles.map((media, index) => (
                <div key={index} className="relative aspect-square rounded-2xl overflow-hidden border border-gray-200 group">
                  <img src={media.preview} alt="Preview" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  <button 
                    type="button"
                    onClick={() => removeMedia(index)}
                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-lg opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <Trash2 size={14} />
                  </button>
                  {media.isPrimary && (
                    <div className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-900 text-white text-[10px] font-bold rounded uppercase">
                      Primary
                    </div>
                  )}
                </div>
              ))}
              
              {mediaFiles.length < 3 && (
                <label className="aspect-square rounded-2xl border-2 border-dashed border-gray-200 flex flex-col items-center justify-center gap-2 cursor-pointer hover:border-blue-900/20 hover:bg-blue-50 transition-all group">
                  <Plus className="text-gray-400 group-hover:text-blue-900" size={24} />
                  <span className="text-xs font-bold text-gray-400 group-hover:text-blue-900">Add Image</span>
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple 
                    onChange={handleMediaUpload}
                    className="hidden" 
                  />
                </label>
              )}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Price (₪) *</label>
            <input 
              type="number" 
              name="price"
              required
              value={formData.price}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-bold text-gray-700">Contact Phone *</label>
            <input 
              type="tel" 
              name="phone"
              required
              placeholder="05X-XXXXXXX"
              value={formData.phone}
              onChange={handleInputChange}
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-4">
        <button 
          type="button"
          onClick={() => navigate('/real-estate')}
          className="px-8 py-3 text-gray-500 font-bold hover:text-blue-900 transition-colors"
        >
          Cancel
        </button>
        <button 
          type="submit"
          disabled={loading}
          className="flex items-center gap-2 bg-blue-900 text-white px-10 py-4 rounded-2xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
          ) : (
            <Send size={20} />
          )}
          Publish Apartment
        </button>
      </div>
    </form>
  );
};

export default PropertyForm;
