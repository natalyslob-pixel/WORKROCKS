import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { MessageSquare, Phone, Mail, Clock, CheckCircle, XCircle, Filter, Search, ChevronRight, User, Building2, Home, MoreVertical, Download } from 'lucide-react';
import { collection, query, where, getDocs, orderBy, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';
import { useAuth } from '../context/AuthContext';
import { Lead } from '../types';

const LeadManagement: React.FC = () => {
  const { user } = useAuth();
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    if (user?.uid) {
      fetchLeads();
    }
  }, [user?.uid]);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const leadsQuery = query(
        collection(db, 'leads'),
        where('ownerUserId', '==', user?.uid),
        orderBy('createdAt', 'desc')
      );
      const leadsSnap = await getDocs(leadsQuery);
      setLeads(leadsSnap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Lead)));
    } catch (error) {
      console.error("Error fetching leads:", error);
    } finally {
      setLoading(false);
    }
  };

  const updateLeadStatus = async (leadId: string, status: string) => {
    try {
      const leadRef = doc(db, 'leads', leadId);
      await updateDoc(leadRef, {
        status,
        updatedAt: serverTimestamp()
      });
      setLeads(prev => prev.map(l => l.id === leadId ? { ...l, status: status as any } : l));
    } catch (error) {
      console.error("Error updating lead status:", error);
    }
  };

  const filteredLeads = leads.filter(lead => {
    const matchesFilter = filter === 'all' || lead.status === filter;
    const matchesSearch = lead.fullName.toLowerCase().includes(searchQuery.toLowerCase()) || 
                         lead.sourceTitle.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'in_progress': return 'bg-purple-50 text-purple-600 border-purple-100';
      case 'contacted': return 'bg-orange-50 text-orange-600 border-orange-100';
      case 'meeting_set': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'closed': return 'bg-gray-50 text-gray-600 border-gray-100';
      case 'not_relevant': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-600 border-gray-100';
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-24 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-bold text-blue-900 mb-2">Lead Management</h1>
            <p className="text-gray-600">Track and manage inquiries for your real estate listings.</p>
          </div>
          <button className="flex items-center gap-2 bg-white text-blue-900 border border-blue-900/20 px-6 py-3 rounded-xl font-semibold hover:bg-gray-50 transition-colors shadow-sm">
            <Download size={20} />
            Export Leads
          </button>
        </div>

        {/* Stats Summary */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-xs font-bold text-gray-400 uppercase mb-1">Total Leads</div>
            <div className="text-2xl font-bold text-blue-900">{leads.length}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-xs font-bold text-blue-600 uppercase mb-1">New</div>
            <div className="text-2xl font-bold text-blue-600">{leads.filter(l => l.status === 'new').length}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-xs font-bold text-emerald-600 uppercase mb-1">Meetings</div>
            <div className="text-2xl font-bold text-emerald-600">{leads.filter(l => l.status === 'meeting_set').length}</div>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <div className="text-xs font-bold text-purple-600 uppercase mb-1">In Progress</div>
            <div className="text-2xl font-bold text-purple-600">{leads.filter(l => l.status === 'in_progress').length}</div>
          </div>
        </div>

        {/* Filters & Search */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-gray-100 mb-8 flex flex-col md:flex-row gap-4 items-center justify-between">
          <div className="flex bg-gray-100 p-1 rounded-xl w-full md:w-fit overflow-x-auto">
            {['all', 'new', 'in_progress', 'meeting_set', 'closed'].map(s => (
              <button
                key={s}
                onClick={() => setFilter(s)}
                className={`px-4 py-2 rounded-lg text-sm font-bold whitespace-nowrap transition-all ${
                  filter === s ? 'bg-white text-blue-900 shadow-sm' : 'text-gray-500 hover:text-gray-700'
                }`}
              >
                {s.replace('_', ' ').toUpperCase()}
              </button>
            ))}
          </div>
          <div className="relative w-full md:max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" 
              placeholder="Search by name or project..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-900/20"
            />
          </div>
        </div>

        {/* Leads Table */}
        <div className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-100">
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Inquirer</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Source</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Contact</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider">Date</th>
                  <th className="px-6 py-4 text-xs font-bold text-gray-400 uppercase tracking-wider text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  [1, 2, 3].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-32" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-40" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-20" /></td>
                      <td className="px-6 py-4"><div className="h-4 bg-gray-100 rounded w-24" /></td>
                      <td className="px-6 py-4"><div className="h-8 bg-gray-100 rounded w-24 ml-auto" /></td>
                    </tr>
                  ))
                ) : filteredLeads.length > 0 ? (
                  filteredLeads.map(lead => (
                    <tr key={lead.id} className="hover:bg-gray-50 transition-colors group">
                      <td className="px-6 py-4">
                        <div className="font-bold text-blue-900">{lead.fullName}</div>
                        <div className="text-xs text-gray-400">ID: {lead.id?.slice(0, 8)}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-2 text-sm font-medium text-gray-600">
                          {lead.sourceType === 'project' ? <Building2 size={14} /> : <Home size={14} />}
                          {lead.sourceTitle}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col gap-1">
                          <div className="flex items-center gap-2 text-sm text-gray-600">
                            <Phone size={12} />
                            {lead.phone}
                          </div>
                          {lead.email && (
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                              <Mail size={12} />
                              {lead.email}
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border ${getStatusColor(lead.status)}`}>
                          {lead.status.replace('_', ' ').toUpperCase()}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-gray-500 text-sm">
                        {lead.createdAt?.toDate().toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <select 
                            value={lead.status}
                            onChange={(e) => updateLeadStatus(lead.id!, e.target.value)}
                            className="text-xs font-bold bg-gray-50 border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-blue-900/20"
                          >
                            <option value="new">New</option>
                            <option value="in_progress">In Progress</option>
                            <option value="contacted">Contacted</option>
                            <option value="meeting_set">Meeting Set</option>
                            <option value="closed">Closed</option>
                            <option value="not_relevant">Not Relevant</option>
                          </select>
                          <button className="p-2 text-gray-400 hover:text-blue-900 hover:bg-blue-50 rounded-lg transition-all">
                            <MoreVertical size={18} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="px-6 py-20 text-center">
                      <div className="max-w-xs mx-auto">
                        <MessageSquare className="mx-auto text-gray-200 mb-4" size={48} />
                        <h3 className="text-lg font-bold text-gray-900 mb-1">No leads found</h3>
                        <p className="text-gray-500 text-sm">When someone inquires about your listings, they will appear here.</p>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadManagement;
