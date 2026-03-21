import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { CheckCircle, XCircle, Eye, Clock, Building2, Home, AlertCircle, Search, Filter, ChevronRight } from 'lucide-react';
import { collection, query, where, getDocs, updateDoc, doc, serverTimestamp, addDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';

const AdminApproval: React.FC = () => {
  const { user } = useAuth();
  const [pendingListings, setPendingListings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const [rejectionReason, setRejectionReason] = useState('');
  const [showRejectModal, setShowRejectModal] = useState<string | null>(null);

  useEffect(() => {
    fetchPending();
  }, []);

  const fetchPending = async () => {
    setLoading(true);
    try {
      const projectsQuery = query(collection(db, 'project_listings'), where('status', '==', 'pending'));
      const propertiesQuery = query(collection(db, 'property_listings'), where('status', '==', 'pending'));

      const [projectsSnap, propertiesSnap] = await Promise.all([
        getDocs(projectsQuery),
        getDocs(propertiesQuery)
      ]);

      const projects = projectsSnap.docs.map(doc => ({ id: doc.id, type: 'project', ...doc.data() }));
      const properties = propertiesSnap.docs.map(doc => ({ id: doc.id, type: 'property', ...doc.data() }));

      setPendingListings([...projects, ...properties]);
    } catch (error) {
      console.error("Error fetching pending listings:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleApproval = async (listingId: string, type: 'project' | 'property', status: 'published' | 'rejected') => {
    setProcessingId(listingId);
    try {
      const collectionName = type === 'project' ? 'project_listings' : 'property_listings';
      const listingRef = doc(db, collectionName, listingId);
      
      await updateDoc(listingRef, {
        status,
        updatedAt: serverTimestamp()
      });

      // Send notification to user
      const listingSnap = await getDocs(query(collection(db, collectionName), where('__name__', '==', listingId)));
      const listingData = listingSnap.docs[0]?.data();

      if (listingData?.userId) {
        await addDoc(collection(db, 'notifications'), {
          userId: listingData.userId,
          type: 'listing_status',
          title: `Listing ${status === 'published' ? 'Approved' : 'Rejected'}`,
          message: status === 'published' 
            ? `Your ${type} listing in ${listingData.city} has been approved and is now live.`
            : `Your ${type} listing in ${listingData.city} was rejected. Reason: ${rejectionReason || 'No reason provided.'}`,
          isRead: false,
          createdAt: serverTimestamp()
        });
      }

      setPendingListings(prev => prev.filter(l => l.id !== listingId));
      setShowRejectModal(null);
      setRejectionReason('');
    } catch (error) {
      console.error("Error updating listing status:", error);
    } finally {
      setProcessingId(null);
    }
  };

  if (user?.role !== 'admin') {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <AlertCircle className="mx-auto text-red-500 mb-4" size={64} />
          <h2 className="text-2xl font-bold text-gray-900">Access Denied</h2>
          <p className="text-gray-600">You do not have permission to access this page.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Listings Pending Approval</h1>
            <p className="text-gray-600">Review and approve real estate listings before they go live.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 flex items-center gap-2">
            <Clock className="text-orange-500" size={20} />
            <span className="font-bold text-blue-900">{pendingListings.length}</span>
            <span className="text-gray-500">Pending</span>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="relative flex-grow md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by publisher or city..."
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20"
            />
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-2 px-4 py-2 bg-gray-50 border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-100 transition-colors">
              <Filter size={18} />
              Filter
            </button>
          </div>
        </div>

        {/* Listings Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Publisher</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Type</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">City</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Price</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-32" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                      <td className="px-6 py-4"><div className="h-8 bg-gray-100 rounded w-24 ml-auto" /></td>
                    </tr>
                  ))
                ) : pendingListings.length > 0 ? (
                  pendingListings.map(listing => (
                    <tr key={listing.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-blue-900">{listing.companyName || listing.userId.slice(0, 8)}</div>
                        <div className="text-xs text-gray-400">ID: {listing.id.slice(0, 8)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                          listing.type === 'project' ? 'bg-blue-50 text-blue-900' : 'bg-emerald-50 text-emerald-600'
                        }`}>
                          {listing.type === 'project' ? <Building2 size={12} /> : <Home size={12} />}
                          {listing.type}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-600 font-medium">{listing.city}</td>
                      <td className="px-6 py-4 font-bold text-blue-900">
                        {listing.price ? `₪${listing.price.toLocaleString()}` : 'TBD'}
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">
                        {listing.createdAt?.toDate().toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button className="p-2 text-gray-400 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all" title="View Details">
                            <Eye size={18} />
                          </button>
                          <button 
                            onClick={() => handleApproval(listing.id, listing.type, 'published')}
                            disabled={processingId === listing.id}
                            className="p-2 text-emerald-500 hover:bg-emerald-50 rounded-lg transition-all disabled:opacity-50" 
                            title="Approve"
                          >
                            <CheckCircle size={18} />
                          </button>
                          <button 
                            onClick={() => setShowRejectModal(listing.id)}
                            disabled={processingId === listing.id}
                            className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-all disabled:opacity-50" 
                            title="Reject"
                          >
                            <XCircle size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="max-w-xs mx-auto">
                        <CheckCircle className="mx-auto text-emerald-200 mb-4" size={48} />
                        <h3 className="text-lg font-bold text-gray-900 mb-1">All Caught Up!</h3>
                        <p className="text-gray-500 text-sm">There are no listings waiting for approval at the moment.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Rejection Modal */}
      {showRejectModal && (
        <div className="fixed inset-0 bg-blue-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-3xl shadow-2xl max-w-md w-full p-8"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-2xl font-bold text-blue-900">Reject Listing</h3>
              <button onClick={() => setShowRejectModal(null)} className="text-gray-400 hover:text-gray-600">
                <XCircle size={24} />
              </button>
            </div>
            
            <p className="text-gray-600 mb-6">Please provide a reason for rejecting this listing. This will be sent to the user.</p>
            
            <textarea 
              value={rejectionReason}
              onChange={(e) => setRejectionReason(e.target.value)}
              placeholder="e.g. Missing required images, incorrect price..."
              className="w-full px-4 py-3 bg-gray-50 border border-gray-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-red-500/20 mb-6 h-32 resize-none"
            />
            
            <div className="flex gap-3">
              <button 
                onClick={() => setShowRejectModal(null)}
                className="flex-grow py-3 text-gray-500 font-bold hover:bg-gray-50 rounded-xl transition-all"
              >
                Cancel
              </button>
              <button 
                onClick={() => {
                  const listing = pendingListings.find(l => l.id === showRejectModal);
                  if (listing) handleApproval(listing.id, listing.type, 'rejected');
                }}
                disabled={!rejectionReason || processingId === showRejectModal}
                className="flex-grow py-3 bg-red-500 text-white font-bold rounded-xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/20 disabled:opacity-50"
              >
                Confirm Rejection
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default AdminApproval;
