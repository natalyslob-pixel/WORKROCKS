import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Building2, MapPin, Calendar, CheckCircle2, Phone, Mail, Globe, MessageSquare, ChevronLeft, Share2, Heart, Info, Layout, Layers, Home } from 'lucide-react';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { ProjectListing, ApartmentType } from '../types';

const ProjectDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [project, setProject] = useState<ProjectListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', message: '' });
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);

  useEffect(() => {
    const fetchProject = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'project_listings', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProject({ id: docSnap.id, ...docSnap.data() } as ProjectListing);
        }
      } catch (error) {
        console.error("Error fetching project:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProject();
  }, [id]);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!project || !id) return;
    setSubmittingLead(true);
    try {
      await addDoc(collection(db, 'leads'), {
        ownerUserId: project.userId,
        sourceId: id,
        sourceType: 'project',
        sourceTitle: project.projectName,
        fullName: leadForm.fullName,
        phone: leadForm.phone,
        email: leadForm.email,
        message: leadForm.message,
        status: 'new',
        createdAt: serverTimestamp()
      });
      setLeadSuccess(true);
      setLeadForm({ fullName: '', phone: '', email: '', message: '' });
    } catch (error) {
      console.error("Error submitting lead:", error);
    } finally {
      setSubmittingLead(false);
    }
  };

  if (loading) return <div className="min-h-screen pt-24 flex items-center justify-center">Loading...</div>;
  if (!project) return <div className="min-h-screen pt-24 flex items-center justify-center text-red-500">Project not found.</div>;

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <Link to="/real-estate" className="inline-flex items-center gap-2 text-gray-500 hover:text-blue-900 mb-6 transition-colors">
          <ChevronLeft size={20} />
          Back to Listings
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Header & Gallery */}
            <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="relative h-[400px] bg-gray-200">
                {project.mediaUrls && project.mediaUrls.length > 0 ? (
                  <img 
                    src={project.mediaUrls[0]} 
                    alt={project.projectName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Building2 size={64} />
                  </div>
                )}
                <div className="absolute top-4 right-4 flex gap-2">
                  <button className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all text-gray-600">
                    <Share2 size={20} />
                  </button>
                  <button className="p-3 bg-white/90 backdrop-blur-sm rounded-full shadow-lg hover:bg-white transition-all text-red-500">
                    <Heart size={20} />
                  </button>
                </div>
              </div>
              
              <div className="p-8">
                <div className="flex flex-wrap items-center gap-3 mb-4">
                  <span className="bg-blue-50 text-blue-900 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    {project.projectStage}
                  </span>
                  <span className="flex items-center gap-1 text-gray-500 text-sm">
                    <MapPin size={14} />
                    {project.city}, {project.address}
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-blue-900 mb-2">{project.projectName}</h1>
                <p className="text-xl text-gray-500 font-medium mb-6">By {project.companyName}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-gray-100">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Buildings</span>
                    <span className="text-lg font-bold text-blue-900">{project.buildingCount}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Floors</span>
                    <span className="text-lg font-bold text-blue-900">{project.floorCount}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Units</span>
                    <span className="text-lg font-bold text-blue-900">{project.totalUnits}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Occupancy</span>
                    <span className="text-lg font-bold text-blue-900">{project.occupancyDate}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Info className="text-blue-600" size={24} />
                About the Project
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {project.description}
              </p>
            </div>

            {/* Apartment Types */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">
                <Layout className="text-blue-600" size={24} />
                Available Apartment Types
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {project.apartmentTypes?.map((type: ApartmentType, idx: number) => (
                  <div key={idx} className="p-6 bg-gray-50 rounded-2xl border border-gray-100 hover:border-blue-200 transition-all">
                    <div className="flex justify-between items-start mb-4">
                      <h3 className="text-lg font-bold text-blue-900">{type.typeName}</h3>
                      <span className="text-blue-600 font-bold">₪{type.price?.toLocaleString()}</span>
                    </div>
                    <div className="space-y-2 text-sm text-gray-600">
                      <div className="flex justify-between">
                        <span>Rooms:</span>
                        <span className="font-bold">{type.rooms}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Area:</span>
                        <span className="font-bold">{type.area} m²</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Balcony:</span>
                        <span className="font-bold">{type.balconyArea} m²</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Sidebar - Contact & Lead Form */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-blue-900 mb-6">Interested in this project?</h3>
              
              {leadSuccess ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="mx-auto text-emerald-500 mb-4" size={48} />
                  <h4 className="text-lg font-bold text-gray-900 mb-2">Inquiry Sent!</h4>
                  <p className="text-gray-500 text-sm">The project representative will contact you soon.</p>
                  <button 
                    onClick={() => setLeadSuccess(false)}
                    className="mt-6 text-blue-600 font-bold hover:underline"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleLeadSubmit} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Full Name</label>
                    <input 
                      type="text" 
                      required
                      value={leadForm.fullName}
                      onChange={(e) => setLeadForm({...leadForm, fullName: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Phone Number</label>
                    <input 
                      type="tel" 
                      required
                      value={leadForm.phone}
                      onChange={(e) => setLeadForm({...leadForm, phone: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Email Address</label>
                    <input 
                      type="email" 
                      required
                      value={leadForm.email}
                      onChange={(e) => setLeadForm({...leadForm, email: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-400 uppercase mb-1 ml-1">Message (Optional)</label>
                    <textarea 
                      rows={3}
                      value={leadForm.message}
                      onChange={(e) => setLeadForm({...leadForm, message: e.target.value})}
                      className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20 resize-none"
                    />
                  </div>
                  <button 
                    type="submit"
                    disabled={submittingLead}
                    className="w-full bg-blue-900 text-white py-4 rounded-xl font-bold hover:bg-blue-800 transition-all shadow-lg shadow-blue-900/20 disabled:opacity-50"
                  >
                    {submittingLead ? 'Sending...' : 'Request Information'}
                  </button>
                </form>
              )}

              <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <Phone size={18} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-bold uppercase">Call Us</div>
                    <div className="font-bold text-blue-900">{project.contactPhone}</div>
                  </div>
                </div>
                {project.website && (
                  <a href={project.website} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 text-gray-600 hover:text-blue-900 transition-colors">
                    <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                      <Globe size={18} />
                    </div>
                    <div>
                      <div className="text-xs text-gray-400 font-bold uppercase">Website</div>
                      <div className="font-bold">Visit Project Site</div>
                    </div>
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectDetail;
