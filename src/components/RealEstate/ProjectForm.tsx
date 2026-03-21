import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Building2, MapPin, Ruler, Building, Info, CheckCircle, Upload, Plus, Trash2, Save, Send, X, ChevronRight, ChevronLeft, LayoutGrid, FileText, Phone, Globe, MessageSquare } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

const ProjectForm: React.FC = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const [projectData, setProjectData] = useState({
    country: 'Israel',
    city: '',
    projectName: '',
    companyName: '',
    address: '',
    shortDescription: '',
    buildingsCount: 1,
    buildingHeight: 0,
    apartmentsCount: 0,
    occupancyDate: '',
    projectStage: 'launch',
    specFileUrl: '',
    videoUrl: '',
    contactPerson: '',
    phone: '',
    email: user?.email || '',
    website: '',
    whatsapp: '',
  });

  const [apartmentTypes, setApartmentTypes] = useState<any[]>([]);
  const [mediaFiles, setMediaFiles] = useState<any[]>([]);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target;
    setProjectData(prev => ({
      ...prev,
      [name]: type === 'number' ? parseFloat(value) : value
    }));
  };

  const addApartmentType = () => {
    setApartmentTypes(prev => [...prev, {
      apartmentTypeName: '',
      unitsCount: 0,
      area: 0,
      balconyArea: 0,
      storage: false,
      parking: 1,
      startingPrice: 0,
      notes: '',
      plans: []
    }]);
  };

  const removeApartmentType = (index: number) => {
    setApartmentTypes(prev => prev.filter((_, i) => i !== index));
  };

  const updateApartmentType = (index: number, field: string, value: any) => {
    setApartmentTypes(prev => {
      const updated = [...prev];
      updated[index] = { ...updated[index], [field]: value };
      return updated;
    });
  };

  const handleMediaUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const newFiles = Array.from(e.target.files).map(file => ({
        file,
        preview: URL.createObjectURL(file),
        isPrimary: mediaFiles.length === 0,
        type: 'image'
      }));
      setMediaFiles(prev => [...prev, ...newFiles]);
    }
  };

  const handleSubmit = async (isDraft: boolean = false) => {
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

      // 2. Submit project listing
      const response = await fetch('/api/real-estate/project', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          project: { ...projectData, status: isDraft ? 'draft' : 'pending' },
          apartmentTypes,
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
      console.error("Error submitting project:", error);
    } finally {
      setLoading(false);
    }
  };

  const nextStep = () => setStep(prev => Math.min(prev + 1, 4));
  const prevStep = () => setStep(prev => Math.max(prev - 1, 1));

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
        <h2 className="text-3xl font-bold text-blue-900 mb-4">Project Submitted!</h2>
        <p className="text-gray-600 mb-8">
          Your project listing has been submitted for review. 
          You can track its status in your dashboard.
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
    <div className="space-y-8">
      {/* Progress Bar */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 flex items-center justify-between gap-4">
        {[1, 2, 3, 4].map(i => (
          <div key={i} className="flex-grow flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm transition-all ${
              step >= i ? 'bg-blue-900 text-white' : 'bg-gray-100 text-gray-400'
            }`}>
              {step > i ? <CheckCircle size={16} /> : i}
            </div>
            <div className={`h-1 flex-grow rounded-full transition-all ${
              step > i ? 'bg-blue-900' : 'bg-gray-100'
            }`} />
          </div>
        ))}
        <div className="text-sm font-bold text-blue-900 whitespace-nowrap">
          Step {step} of 4
        </div>
      </div>

      <AnimatePresence mode="wait">
        {step === 1 && (
          <motion.div 
            key="step1"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 bg-blue-50 text-blue-900 rounded-xl flex items-center justify-center">
                <Building2 size={20} />
              </div>
              <h3 className="text-xl font-bold text-blue-900">Basic Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Project Name *</label>
                <input 
                  type="text" 
                  name="projectName"
                  required
                  value={projectData.projectName}
                  onChange={handleInputChange}
                  placeholder="e.g. Skyline Towers"
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Company / Contractor *</label>
                <input 
                  type="text" 
                  name="companyName"
                  required
                  value={projectData.companyName}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">City *</label>
                <input 
                  type="text" 
                  name="city"
                  required
                  value={projectData.city}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Address / Area *</label>
                <input 
                  type="text" 
                  name="address"
                  required
                  value={projectData.address}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="col-span-full space-y-2">
                <label className="text-sm font-bold text-gray-700">Short Description</label>
                <textarea 
                  name="shortDescription"
                  rows={3}
                  value={projectData.shortDescription}
                  onChange={handleInputChange}
                  placeholder="A brief overview of the project..."
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all resize-none"
                />
              </div>
            </div>
          </motion.div>
        )}

        {step === 2 && (
          <motion.div 
            key="step2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center">
                <LayoutGrid size={20} />
              </div>
              <h3 className="text-xl font-bold text-blue-900">Project Data & Stage</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Buildings Count</label>
                <input 
                  type="number" 
                  name="buildingsCount"
                  value={projectData.buildingsCount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Building Height (Floors)</label>
                <input 
                  type="number" 
                  name="buildingHeight"
                  value={projectData.buildingHeight}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Total Apartments</label>
                <input 
                  type="number" 
                  name="apartmentsCount"
                  value={projectData.apartmentsCount}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Occupancy Date</label>
                <input 
                  type="text" 
                  name="occupancyDate"
                  placeholder="e.g. Q4 2027"
                  value={projectData.occupancyDate}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Project Stage</label>
                <select 
                  name="projectStage"
                  value={projectData.projectStage}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                >
                  <option value="launch">Launch</option>
                  <option value="permit_received">Permit Received</option>
                  <option value="under_construction">Under Construction</option>
                  <option value="occupancy_within_year">Occupancy within a year</option>
                  <option value="last_apartments">Last Apartments</option>
                  <option value="special_offers">Special Offers</option>
                </select>
              </div>
            </div>
          </motion.div>
        )}

        {step === 3 && (
          <motion.div 
            key="step3"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center justify-between mb-8 pb-4 border-b border-gray-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-purple-50 text-purple-600 rounded-xl flex items-center justify-center">
                  <LayoutGrid size={20} />
                </div>
                <h3 className="text-xl font-bold text-blue-900">Apartment Types</h3>
              </div>
              <button 
                onClick={addApartmentType}
                className="flex items-center gap-2 text-blue-900 font-bold hover:text-blue-800 transition-colors"
              >
                <Plus size={20} />
                Add Type
              </button>
            </div>

            <div className="space-y-6">
              {apartmentTypes.map((type, index) => (
                <div key={index} className="p-6 bg-gray-50 rounded-2xl border border-gray-200 relative group">
                  <button 
                    onClick={() => removeApartmentType(index)}
                    className="absolute top-4 right-4 p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <Trash2 size={18} />
                  </button>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">Type Name</label>
                      <input 
                        type="text" 
                        placeholder="e.g. 4 Rooms"
                        value={type.apartmentTypeName}
                        onChange={(e) => updateApartmentType(index, 'apartmentTypeName', e.target.value)}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">Area (m²)</label>
                      <input 
                        type="number" 
                        value={type.area}
                        onChange={(e) => updateApartmentType(index, 'area', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-xs font-bold text-gray-500 uppercase">Starting Price</label>
                      <input 
                        type="number" 
                        value={type.startingPrice}
                        onChange={(e) => updateApartmentType(index, 'startingPrice', parseFloat(e.target.value))}
                        className="w-full px-3 py-2 bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                      />
                    </div>
                  </div>
                </div>
              ))}

              {apartmentTypes.length === 0 && (
                <div className="text-center py-12 border-2 border-dashed border-gray-200 rounded-3xl">
                  <p className="text-gray-500 mb-4">No apartment types added yet.</p>
                  <button 
                    onClick={addApartmentType}
                    className="bg-blue-900 text-white px-6 py-2 rounded-xl font-bold hover:bg-blue-800 transition-all"
                  >
                    Add First Type
                  </button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {step === 4 && (
          <motion.div 
            key="step4"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100"
          >
            <div className="flex items-center gap-3 mb-8 pb-4 border-b border-gray-100">
              <div className="w-10 h-10 bg-orange-50 text-orange-600 rounded-xl flex items-center justify-center">
                <Phone size={20} />
              </div>
              <h3 className="text-xl font-bold text-blue-900">Contact Information</h3>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Contact Person *</label>
                <input 
                  type="text" 
                  name="contactPerson"
                  required
                  value={projectData.contactPerson}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Phone *</label>
                <input 
                  type="tel" 
                  name="phone"
                  required
                  value={projectData.phone}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Email *</label>
                <input 
                  type="email" 
                  name="email"
                  required
                  value={projectData.email}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-bold text-gray-700">Website</label>
                <input 
                  type="url" 
                  name="website"
                  value={projectData.website}
                  onChange={handleInputChange}
                  className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 transition-all"
                />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-center justify-between">
        <button 
          onClick={prevStep}
          disabled={step === 1}
          className="flex items-center gap-2 px-6 py-3 text-gray-500 font-bold hover:text-blue-900 transition-colors disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <ChevronLeft size={20} />
          Previous
        </button>

        <div className="flex items-center gap-4">
          <button 
            onClick={() => handleSubmit(true)}
            disabled={loading}
            className="flex items-center gap-2 px-6 py-3 text-blue-900 font-bold hover:bg-blue-50 rounded-xl transition-all"
          >
            <Save size={20} />
            Save Draft
          </button>
          
          {step < 4 ? (
            <button 
              onClick={nextStep}
              className="flex items-center gap-2 bg-blue-900 text-white px-8 py-3 rounded-xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20"
            >
              Next Step
              <ChevronRight size={20} />
            </button>
          ) : (
            <button 
              onClick={() => handleSubmit(false)}
              disabled={loading}
              className="flex items-center gap-2 bg-blue-900 text-white px-10 py-3 rounded-xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
            >
              {loading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <Send size={20} />
              )}
              Publish Project
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProjectForm;
