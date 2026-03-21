import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { Home, MapPin, Calendar, CheckCircle2, Phone, Mail, MessageSquare, ChevronLeft, Share2, Heart, Info, Layout, Layers, Maximize, Square, User, Clock } from 'lucide-react';
import { doc, getDoc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { PropertyListing } from '../types';

const PropertyDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [property, setProperty] = useState<PropertyListing | null>(null);
  const [loading, setLoading] = useState(true);
  const [leadForm, setLeadForm] = useState({ fullName: '', phone: '', email: '', message: '' });
  const [submittingLead, setSubmittingLead] = useState(false);
  const [leadSuccess, setLeadSuccess] = useState(false);

  useEffect(() => {
    const fetchProperty = async () => {
      if (!id) return;
      try {
        const docRef = doc(db, 'property_listings', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProperty({ id: docSnap.id, ...docSnap.data() } as PropertyListing);
        }
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchProperty();
  }, [id]);

  const handleLeadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!property || !id) return;
    setSubmittingLead(true);
    try {
      await addDoc(collection(db, 'leads'), {
        ownerUserId: property.userId,
        sourceId: id,
        sourceType: 'property',
        sourceTitle: `${property.rooms} Rooms in ${property.city}`,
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
  if (!property) return <div className="min-h-screen pt-24 flex items-center justify-center text-red-500">Property not found.</div>;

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
                {property.mediaUrls && property.mediaUrls.length > 0 ? (
                  <img 
                    src={property.mediaUrls[0]} 
                    alt={property.city}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-gray-400">
                    <Home size={64} />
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
                  <span className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider">
                    Property for Sale
                  </span>
                  <span className="flex items-center gap-1 text-gray-500 text-sm">
                    <MapPin size={14} />
                    {property.city}, {property.address}
                  </span>
                </div>
                <h1 className="text-4xl font-bold text-blue-900 mb-2">{property.rooms} Rooms Apartment</h1>
                <p className="text-2xl font-bold text-blue-600 mb-6">₪{property.price?.toLocaleString()}</p>
                
                <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-gray-100">
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Rooms</span>
                    <span className="text-lg font-bold text-blue-900">{property.rooms}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Area</span>
                    <span className="text-lg font-bold text-blue-900">{property.area} m²</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Floor</span>
                    <span className="text-lg font-bold text-blue-900">{property.floor} of {property.totalFloors}</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    <span className="text-xs text-gray-400 uppercase font-bold">Year Built</span>
                    <span className="text-lg font-bold text-blue-900">{property.yearBuilt}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Description */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-blue-900 mb-4 flex items-center gap-2">
                <Info className="text-blue-600" size={24} />
                Description
              </h2>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {property.description}
              </p>
            </div>

            {/* Amenities */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-gray-100">
              <h2 className="text-2xl font-bold text-blue-900 mb-6 flex items-center gap-2">
                <Layout className="text-blue-600" size={24} />
                Amenities & Features
              </h2>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                {property.hasElevator && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Elevator</span>
                  </div>
                )}
                {property.hasParking && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Parking</span>
                  </div>
                )}
                {property.hasBalcony && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Balcony</span>
                  </div>
                )}
                {property.hasMamad && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Mamad (Safe Room)</span>
                  </div>
                )}
                {property.hasStorage && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Storage</span>
                  </div>
                )}
                {property.isRenovated && (
                  <div className="flex items-center gap-2 text-gray-600 bg-gray-50 p-3 rounded-xl">
                    <CheckCircle2 className="text-emerald-500" size={18} />
                    <span>Renovated</span>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Sidebar - Contact & Lead Form */}
          <div className="space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-lg border border-gray-100 sticky top-24">
              <h3 className="text-xl font-bold text-blue-900 mb-6">Interested in this property?</h3>
              
              {leadSuccess ? (
                <div className="text-center py-8">
                  <CheckCircle2 className="mx-auto text-emerald-500 mb-4" size={48} />
                  <h4 className="text-lg font-bold text-gray-900 mb-2">Inquiry Sent!</h4>
                  <p className="text-gray-500 text-sm">The seller will contact you soon.</p>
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
                    {submittingLead ? 'Sending...' : 'Contact Seller'}
                  </button>
                </form>
              )}

              <div className="mt-8 pt-8 border-t border-gray-100 space-y-4">
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <Phone size={18} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-bold uppercase">Call Seller</div>
                    <div className="font-bold text-blue-900">{property.contactPhone}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3 text-gray-600">
                  <div className="w-10 h-10 bg-gray-50 rounded-full flex items-center justify-center">
                    <Clock size={18} />
                  </div>
                  <div>
                    <div className="text-xs text-gray-400 font-bold uppercase">Listed On</div>
                    <div className="font-bold">{property.createdAt?.toDate().toLocaleDateString()}</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default PropertyDetail;
