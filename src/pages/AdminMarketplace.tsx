import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  ShieldCheck, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  AlertCircle, 
  ShoppingBag, 
  Truck, 
  CreditCard,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  ChevronRight
} from 'lucide-react';
import { collection, query, where, getDocs, doc, updateDoc, serverTimestamp, orderBy } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product, Order } from '../types';
import { useLanguage } from '../context/LanguageContext';

const AdminMarketplace: React.FC = () => {
  const { t } = useLanguage();
  const [activeTab, setActiveTab] = useState<'approvals' | 'escrow'>('approvals');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<(Order & { product?: Product })[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState<string | null>(null);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (activeTab === 'approvals') {
          const q = query(
            collection(db, 'products'),
            where('status', '==', 'pending'),
            orderBy('createdAt', 'desc')
          );
          const snapshot = await getDocs(q);
          setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
        } else {
          const q = query(
            collection(db, 'orders'),
            where('status', 'in', ['confirmed', 'escrow_release_pending']),
            orderBy('createdAt', 'desc')
          );
          const snapshot = await getDocs(q);
          const ordersData = await Promise.all(snapshot.docs.map(async (orderDoc) => {
            const data = orderDoc.data() as Order;
            const productDoc = await getDoc(doc(db, 'products', data.productId));
            return { 
              id: orderDoc.id, 
              ...data, 
              product: productDoc.exists() ? { id: productDoc.id, ...(productDoc.data() as any) } as Product : undefined 
            };
          }));
          setOrders(ordersData);
        }
      } catch (error) {
        console.error("Error fetching admin data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [activeTab]);

  const handleProductApproval = async (productId: string, status: 'active' | 'rejected') => {
    setUpdating(productId);
    try {
      const productRef = doc(db, 'products', productId);
      await updateDoc(productRef, {
        status,
        updatedAt: serverTimestamp()
      });
      setProducts(prev => prev.filter(p => p.id !== productId));
    } catch (error) {
      console.error("Error approving product:", error);
      alert("Failed to update product status.");
    } finally {
      setUpdating(null);
    }
  };

  const handleEscrowRelease = async (orderId: string) => {
    setUpdating(orderId);
    try {
      const orderRef = doc(db, 'orders', orderId);
      await updateDoc(orderRef, {
        status: 'completed',
        paymentStatus: 'released',
        updatedAt: serverTimestamp()
      });
      setOrders(prev => prev.filter(o => o.id !== orderId));
    } catch (error) {
      console.error("Error releasing escrow:", error);
      alert("Failed to release funds.");
    } finally {
      setUpdating(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-3xl font-black text-gray-900 mb-2">Marketplace Admin</h1>
            <p className="text-gray-600">Review products and manage escrow fund releases.</p>
          </div>
          
          <div className="flex bg-white p-1.5 rounded-2xl shadow-sm border border-gray-100">
            <button
              onClick={() => setActiveTab('approvals')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'approvals' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:text-indigo-600'
              }`}
            >
              Product Approvals
            </button>
            <button
              onClick={() => setActiveTab('escrow')}
              className={`px-6 py-2.5 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'escrow' ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200' : 'text-gray-500 hover:text-indigo-600'
              }`}
            >
              Escrow Management
            </button>
          </div>
        </div>

        {loading ? (
          <div className="space-y-6">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-white h-48 rounded-3xl animate-pulse shadow-sm" />
            ))}
          </div>
        ) : activeTab === 'approvals' ? (
          <div className="grid grid-cols-1 gap-6">
            {products.length > 0 ? products.map((product) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6 md:p-8 flex flex-col md:flex-row gap-8">
                  <div className="w-full md:w-48 h-48 rounded-2xl overflow-hidden bg-gray-100 flex-shrink-0">
                    <img src={product.images?.[0]} alt={product.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </div>
                  
                  <div className="flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
                      <div>
                        <h3 className="text-2xl font-black text-gray-900 mb-1">{product.name}</h3>
                        <p className="text-sm text-gray-500 font-medium">Listed by: <span className="text-gray-900 font-bold">{product.userId}</span></p>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-indigo-600 block">₪{product.price.toLocaleString()}</span>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{product.category}</span>
                      </div>
                    </div>
                    
                    <p className="text-gray-600 text-sm mb-6 line-clamp-2">{product.description}</p>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Manufacturer</span>
                        <span className="text-sm font-bold text-gray-900">{product.manufacturer || 'N/A'}</span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Importer</span>
                        <span className="text-sm font-bold text-gray-900">{product.importer || 'N/A'}</span>
                      </div>
                      <div className="p-3 bg-gray-50 rounded-xl">
                        <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Date</span>
                        <span className="text-sm font-bold text-gray-900">{product.createdAt?.toDate().toLocaleDateString()}</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-end gap-3">
                      <button
                        onClick={() => handleProductApproval(product.id!, 'rejected')}
                        disabled={updating === product.id}
                        className="px-6 py-3 bg-red-50 text-red-600 rounded-xl text-sm font-bold hover:bg-red-100 transition-all"
                      >
                        Reject
                      </button>
                      <button
                        onClick={() => handleProductApproval(product.id!, 'active')}
                        disabled={updating === product.id}
                        className="px-8 py-3 bg-emerald-600 text-white rounded-xl text-sm font-bold hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-100"
                      >
                        Approve & Publish
                      </button>
                    </div>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-20 bg-white rounded-[3rem] shadow-sm border border-gray-100">
                <CheckCircle2 className="w-20 h-20 text-emerald-100 mx-auto mb-6" />
                <h3 className="text-2xl font-black text-gray-900 mb-2">All caught up!</h3>
                <p className="text-gray-500">There are no products waiting for approval.</p>
              </div>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6">
            {orders.length > 0 ? orders.map((order) => (
              <motion.div
                key={order.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl shadow-sm border border-gray-100 overflow-hidden"
              >
                <div className="p-6 md:p-8">
                  <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-gray-100">
                        <img src={order.product?.images?.[0]} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-gray-900">{order.product?.name}</h3>
                        <p className="text-xs text-gray-500 font-bold">Order #{order.id?.slice(-8)}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <span className="text-xl font-black text-indigo-600 block">₪{order.amount.toLocaleString()}</span>
                      <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest flex items-center justify-end">
                        <ShieldCheck className="w-3 h-3 mr-1" />
                        {order.paymentStatus.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 py-6 border-y border-gray-50">
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Buyer ID</span>
                      <span className="text-sm font-bold text-gray-900">{order.buyerId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Seller ID</span>
                      <span className="text-sm font-bold text-gray-900">{order.sellerId}</span>
                    </div>
                    <div>
                      <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Delivery Confirmed</span>
                      <div className="flex items-center text-sm font-bold text-emerald-600">
                        <CheckCircle2 className="w-4 h-4 mr-1" />
                        Confirmed by Buyer
                      </div>
                    </div>
                  </div>
                  
                  <div className="mt-6 flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-amber-600 bg-amber-50 px-4 py-2 rounded-xl text-xs font-bold">
                      <Clock className="w-4 h-4" />
                      Release Window: 15 Business Days
                    </div>
                    
                    <button
                      onClick={() => handleEscrowRelease(order.id!)}
                      disabled={updating === order.id}
                      className="w-full md:w-auto px-10 py-4 bg-indigo-600 text-white rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 hover:bg-indigo-700 transition-all"
                    >
                      {updating === order.id ? 'Processing...' : 'Release Funds to Seller'}
                    </button>
                  </div>
                </div>
              </motion.div>
            )) : (
              <div className="text-center py-20 bg-white rounded-[3rem] shadow-sm border border-gray-100">
                <CreditCard className="w-20 h-20 text-gray-100 mx-auto mb-6" />
                <h3 className="text-2xl font-black text-gray-900 mb-2">No funds to release</h3>
                <p className="text-gray-500">There are no confirmed orders waiting for fund release.</p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// Helper function to fetch product info
const getDoc = async (ref: any) => {
  const { getDoc } = await import('firebase/firestore');
  return getDoc(ref);
};

export default AdminMarketplace;
