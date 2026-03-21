import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShoppingBag, 
  Truck, 
  ShieldCheck, 
  CheckCircle2, 
  Clock, 
  AlertCircle, 
  ChevronRight, 
  Package, 
  CreditCard,
  MessageSquare,
  Search,
  Filter,
  Info
} from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Order, Product } from '../types';
import { useLanguage } from '../context/LanguageContext';

const MyOrders: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'buying' | 'selling'>('buying');
  const [orders, setOrders] = useState<(Order & { product?: Product })[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      if (!auth.currentUser) return;
      setLoading(true);
      try {
        const field = activeTab === 'buying' ? 'buyerId' : 'sellerId';
        const q = query(
          collection(db, 'orders'),
          where(field, '==', auth.currentUser.uid),
          orderBy('createdAt', 'desc')
        );
        const snapshot = await getDocs(q);
        const ordersData = await Promise.all(snapshot.docs.map(async (orderDoc) => {
          const data = orderDoc.data() as Order;
          // Fetch product info
          const productDoc = await getDoc(doc(db, 'products', data.productId));
          return { 
            id: orderDoc.id, 
            ...data, 
            product: productDoc.exists() ? { id: productDoc.id, ...(productDoc.data() as any) } as Product : undefined 
          };
        }));
        setOrders(ordersData);
      } catch (error) {
        console.error("Error fetching orders:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, [activeTab]);

  const handleStatusUpdate = async (orderId: string, newStatus: Order['status'], updates: Partial<Order>) => {
    setUpdating(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: newStatus,
        ...updates,
        updatedAt: serverTimestamp()
      });
      
      // Update local state
      setOrders(prev => prev.map(order => 
        order.id === orderId ? { ...order, status: newStatus, ...updates } : order
      ));
    } catch (error) {
      console.error("Error updating order status:", error);
      alert("Failed to update order. Please try again.");
    } finally {
      setUpdating(null);
    }
  };

  const getStatusColor = (status: Order['status']) => {
    switch (status) {
      case 'created': return 'bg-blue-50 text-blue-600 border-blue-100';
      case 'paid': return 'bg-indigo-50 text-indigo-600 border-indigo-100';
      case 'pending_delivery': return 'bg-amber-50 text-amber-600 border-amber-100';
      case 'delivered': return 'bg-emerald-50 text-emerald-600 border-emerald-100';
      case 'confirmed': return 'bg-emerald-100 text-emerald-700 border-emerald-200';
      case 'completed': return 'bg-gray-100 text-gray-600 border-gray-200';
      case 'dispute': return 'bg-red-50 text-red-600 border-red-100';
      default: return 'bg-gray-50 text-gray-500 border-gray-100';
    }
  };

  const getStatusLabel = (status: Order['status']) => {
    return status.replace(/_/g, ' ').toUpperCase();
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">My Orders</h1>
            <p className="text-gray-600">Manage your marketplace purchases and sales.</p>
          </div>
          
          <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
            <button
              onClick={() => setActiveTab('buying')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'buying' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:text-indigo-600'
              }`}
            >
              Buying
            </button>
            <button
              onClick={() => setActiveTab('selling')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'selling' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:text-indigo-600'
              }`}
            >
              Selling
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white h-48 rounded-3xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : orders.length > 0 ? (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-col md:flex-row gap-6">
                    {/* Product Image */}
                    <div className="w-full md:w-32 h-32 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                      <img
                        src={order.product?.images?.[0] || 'https://picsum.photos/seed/product/200/200'}
                        alt={order.product?.name}
                        className="w-full h-full object-cover"
                        referrerPolicy="no-referrer"
                      />
                    </div>

                    {/* Order Details */}
                    <div className="flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                        <div>
                          <h3 className="text-xl font-black text-gray-900 mb-1">{order.product?.name || 'Unknown Product'}</h3>
                          <div className="flex items-center text-sm text-gray-500 font-medium">
                            <span className="mr-4">Order ID: <span className="text-gray-900 font-bold">#{order.id?.slice(-8)}</span></span>
                            <span>Date: <span className="text-gray-900 font-bold">{order.createdAt?.toDate().toLocaleDateString()}</span></span>
                          </div>
                        </div>
                        <div className={`px-4 py-1.5 rounded-full text-[10px] font-black border ${getStatusColor(order.status)}`}>
                          {getStatusLabel(order.status)}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-6 py-6 border-y border-gray-50">
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Amount</span>
                          <span className="text-lg font-black text-indigo-600">₪{order.amount.toLocaleString()}</span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Escrow Status</span>
                          <div className="flex items-center text-sm font-bold text-emerald-600">
                            <ShieldCheck className="w-4 h-4 mr-1" />
                            {order.paymentStatus.replace(/_/g, ' ').toUpperCase()}
                          </div>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">
                            {activeTab === 'buying' ? 'Seller' : 'Buyer'}
                          </span>
                          <span className="text-sm font-bold text-gray-900">
                            {activeTab === 'buying' ? order.product?.manufacturer || 'Manufacturer' : 'Customer'}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Expected Delivery</span>
                          <div className="flex items-center text-sm font-bold text-gray-900">
                            <Truck className="w-4 h-4 mr-1 text-gray-400" />
                            3-5 Business Days
                          </div>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                          <button className="flex items-center text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors">
                            <MessageSquare className="w-4 h-4 mr-1.5" />
                            Contact {activeTab === 'buying' ? 'Seller' : 'Buyer'}
                          </button>
                          <button className="flex items-center text-sm font-bold text-gray-500 hover:text-indigo-600 transition-colors">
                            <Info className="w-4 h-4 mr-1.5" />
                            Order Details
                          </button>
                        </div>

                        <div className="flex items-center gap-3">
                          {activeTab === 'buying' && order.status === 'pending_delivery' && (
                            <button
                              onClick={() => handleStatusUpdate(order.id!, 'delivered', { customerConfirmed: true })}
                              disabled={updating === order.id}
                              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
                            >
                              {updating === order.id ? 'Updating...' : 'Confirm Delivery'}
                            </button>
                          )}

                          {activeTab === 'selling' && order.status === 'paid' && (
                            <button
                              onClick={() => handleStatusUpdate(order.id!, 'pending_delivery', { shippingConfirmed: true })}
                              disabled={updating === order.id}
                              className="px-6 py-2.5 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100 disabled:opacity-50"
                            >
                              {updating === order.id ? 'Updating...' : 'Confirm Shipping'}
                            </button>
                          )}

                          {order.status === 'delivered' && activeTab === 'buying' && (
                            <button
                              onClick={() => handleStatusUpdate(order.id!, 'confirmed', { customerConfirmed: true })}
                              disabled={updating === order.id}
                              className="px-6 py-2.5 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-all shadow-lg shadow-indigo-100 disabled:opacity-50"
                            >
                              {updating === order.id ? 'Updating...' : 'Confirm & Release Funds'}
                            </button>
                          )}
                          
                          {order.status === 'confirmed' && (
                            <div className="flex items-center text-emerald-600 font-bold text-sm">
                              <CheckCircle2 className="w-5 h-5 mr-2" />
                              Order Finalized
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                
                {/* Escrow Timeline */}
                <div className="px-8 py-4 bg-gray-50 border-t border-gray-100 flex items-center gap-8 overflow-x-auto whitespace-nowrap scrollbar-hide">
                  <div className="flex items-center text-[10px] font-black uppercase tracking-widest text-indigo-600">
                    <div className="w-2 h-2 bg-indigo-600 rounded-full mr-2" />
                    Payment Held
                  </div>
                  <ChevronRight className="w-3 h-3 text-gray-300" />
                  <div className={`flex items-center text-[10px] font-black uppercase tracking-widest ${order.shippingConfirmed ? 'text-indigo-600' : 'text-gray-300'}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${order.shippingConfirmed ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                    Shipped
                  </div>
                  <ChevronRight className="w-3 h-3 text-gray-300" />
                  <div className={`flex items-center text-[10px] font-black uppercase tracking-widest ${order.customerConfirmed ? 'text-indigo-600' : 'text-gray-300'}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${order.customerConfirmed ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                    Delivered
                  </div>
                  <ChevronRight className="w-3 h-3 text-gray-300" />
                  <div className={`flex items-center text-[10px] font-black uppercase tracking-widest ${order.status === 'completed' ? 'text-indigo-600' : 'text-gray-300'}`}>
                    <div className={`w-2 h-2 rounded-full mr-2 ${order.status === 'completed' ? 'bg-indigo-600' : 'bg-gray-300'}`} />
                    Funds Released
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-white rounded-[3rem] shadow-sm border border-gray-100">
            <Package className="w-20 h-20 text-gray-100 mx-auto mb-6" />
            <h3 className="text-2xl font-black text-gray-900 mb-2">No orders yet</h3>
            <p className="text-gray-500 mb-8">You haven't made any purchases or sales in the marketplace yet.</p>
            <Link
              to="/marketplace"
              className="inline-flex items-center px-8 py-4 bg-indigo-600 text-white rounded-2xl font-bold hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100"
            >
              Explore Marketplace
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to fetch product info (needed because getDoc is used inside map)
const getDoc = async (ref: any) => {
  const { getDoc } = await import('firebase/firestore');
  return getDoc(ref);
};

export default MyOrders;
