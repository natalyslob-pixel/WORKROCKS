import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  ShieldCheck, 
  Truck, 
  Star, 
  ChevronLeft, 
  ChevronRight,
  ShoppingBag, 
  Share2, 
  Heart, 
  CheckCircle2, 
  AlertCircle,
  Info,
  ArrowRight
} from 'lucide-react';
import { doc, getDoc, addDoc, collection, serverTimestamp } from 'firebase/firestore';
import { db, auth } from '../firebase';
import { Product, Order } from '../types';
import { useLanguage } from '../context/LanguageContext';

const ProductDetail: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [buying, setBuying] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) return;
      setLoading(true);
      try {
        const docRef = doc(db, 'products', id);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProduct({ id: docSnap.id, ...docSnap.data() } as Product);
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  const handleBuyNow = async () => {
    if (!auth.currentUser) {
      navigate('/login', { state: { from: `/marketplace/product/${id}` } });
      return;
    }

    if (!product) return;

    setBuying(true);
    try {
      const orderData: Omit<Order, 'id'> = {
        buyerId: auth.currentUser.uid,
        sellerId: product.userId,
        productId: product.id!,
        amount: product.price,
        status: 'created',
        paymentStatus: 'held_in_escrow',
        customerConfirmed: false,
        shippingConfirmed: false,
        sellerConfirmed: false,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp()
      };

      const orderRef = await addDoc(collection(db, 'orders'), orderData);
      setShowSuccess(true);
      setTimeout(() => {
        navigate('/my-orders');
      }, 3000);
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Failed to process order. Please try again.");
    } finally {
      setBuying(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen pt-20 flex items-center justify-center">
        <div className="w-12 h-12 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen pt-20 flex flex-col items-center justify-center px-4">
        <AlertCircle className="w-16 h-16 text-gray-300 mb-4" />
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Product not found</h2>
        <p className="text-gray-500 mb-6">The product you're looking for doesn't exist or has been removed.</p>
        <Link to="/marketplace" className="text-indigo-600 font-bold flex items-center hover:underline">
          <ChevronLeft className="w-5 h-5 mr-1" />
          Back to Marketplace
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Breadcrumbs */}
        <nav className="flex items-center text-sm font-medium text-gray-500 mb-8 overflow-x-auto whitespace-nowrap pb-2">
          <Link to="/" className="hover:text-indigo-600 transition-colors">Home</Link>
          <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
          <Link to="/marketplace" className="hover:text-indigo-600 transition-colors">Marketplace</Link>
          <ChevronRight className="w-4 h-4 mx-2 flex-shrink-0" />
          <span className="text-gray-900 truncate">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 bg-white p-6 md:p-10 rounded-[2.5rem] shadow-sm border border-gray-100">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="aspect-square rounded-3xl overflow-hidden bg-gray-100 border border-gray-100 relative group">
              <img
                src={product.images?.[activeImage] || 'https://picsum.photos/seed/product/800/800'}
                alt={product.name}
                className="w-full h-full object-cover"
                referrerPolicy="no-referrer"
              />
              <div className="absolute top-4 right-4 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                <button className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl text-gray-700 hover:text-indigo-600 shadow-sm">
                  <Heart className="w-5 h-5" />
                </button>
                <button className="p-3 bg-white/90 backdrop-blur-sm rounded-2xl text-gray-700 hover:text-indigo-600 shadow-sm">
                  <Share2 className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            {product.images && product.images.length > 1 && (
              <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                {product.images.map((img, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveImage(idx)}
                    className={`w-20 h-20 rounded-xl overflow-hidden flex-shrink-0 border-2 transition-all ${
                      activeImage === idx ? 'border-indigo-600 shadow-md' : 'border-transparent hover:border-gray-200'
                    }`}
                  >
                    <img src={img} alt="" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Info */}
          <div className="flex flex-col">
            <div className="mb-6">
              <div className="flex items-center justify-between mb-4">
                <span className="px-4 py-1.5 bg-indigo-50 text-indigo-600 rounded-full text-xs font-bold uppercase tracking-wider">
                  {product.category}
                </span>
                <div className="flex items-center text-yellow-400">
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <Star className="w-4 h-4 fill-current" />
                  <span className="text-sm font-bold text-gray-900 ml-2">4.9 (124 reviews)</span>
                </div>
              </div>
              
              <h1 className="text-3xl md:text-4xl font-black text-gray-900 mb-4 leading-tight">{product.name}</h1>
              
              <div className="flex items-baseline gap-3 mb-6">
                <span className="text-4xl font-black text-indigo-600">₪{product.price.toLocaleString()}</span>
                <span className="text-gray-400 line-through text-lg">₪{(product.price * 1.2).toLocaleString()}</span>
                <span className="text-emerald-600 font-bold text-sm bg-emerald-50 px-2 py-1 rounded-lg">Save 20%</span>
              </div>

              <div className="p-6 bg-gray-50 rounded-3xl border border-gray-100 mb-8">
                <div className="flex items-start gap-4 mb-4">
                  <div className="p-2 bg-indigo-100 text-indigo-600 rounded-xl">
                    <ShieldCheck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Workrocks Escrow Protection</h4>
                    <p className="text-sm text-gray-600">Your payment is held securely and only released after you confirm delivery.</p>
                  </div>
                </div>
                <div className="flex items-start gap-4">
                  <div className="p-2 bg-emerald-100 text-emerald-600 rounded-xl">
                    <Truck className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">Direct from {product.manufacturer || 'Manufacturer'}</h4>
                    <p className="text-sm text-gray-600">Shipped directly from the importer to your doorstep.</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-4 mb-10">
              <button
                onClick={handleBuyNow}
                disabled={buying || showSuccess}
                className={`w-full py-5 rounded-2xl font-black text-lg shadow-xl transition-all flex items-center justify-center gap-3 ${
                  showSuccess 
                    ? 'bg-emerald-600 text-white cursor-default'
                    : 'bg-indigo-600 text-white hover:bg-indigo-700 active:scale-[0.98] shadow-indigo-200'
                }`}
              >
                {buying ? (
                  <div className="w-6 h-6 border-3 border-white border-t-transparent rounded-full animate-spin" />
                ) : showSuccess ? (
                  <>
                    <CheckCircle2 className="w-6 h-6" />
                    Order Placed Successfully!
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-6 h-6" />
                    Buy Now & Pay with Escrow
                  </>
                )}
              </button>
              
              <p className="text-center text-xs text-gray-400 font-medium">
                By clicking Buy Now, you agree to Workrocks Marketplace Terms of Service.
              </p>
            </div>

            <div className="border-t border-gray-100 pt-8">
              <h3 className="font-bold text-gray-900 mb-4 flex items-center">
                <Info className="w-5 h-5 mr-2 text-indigo-600" />
                Product Description
              </h3>
              <p className="text-gray-600 leading-relaxed whitespace-pre-line">
                {product.description || "No description provided for this product."}
              </p>
              
              <div className="grid grid-cols-2 gap-4 mt-8">
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Manufacturer</span>
                  <span className="font-bold text-gray-900">{product.manufacturer || 'N/A'}</span>
                </div>
                <div className="p-4 bg-gray-50 rounded-2xl">
                  <span className="text-[10px] uppercase font-bold text-gray-400 block mb-1">Importer</span>
                  <span className="font-bold text-gray-900">{product.importer || 'N/A'}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Success Modal */}
        <AnimatePresence>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
            >
              <motion.div
                initial={{ scale: 0.9, opacity: 0, y: 20 }}
                animate={{ scale: 1, opacity: 1, y: 0 }}
                className="bg-white rounded-[3rem] p-10 max-w-md w-full text-center shadow-2xl"
              >
                <div className="w-24 h-24 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-8">
                  <CheckCircle2 className="w-12 h-12" />
                </div>
                <h2 className="text-3xl font-black text-gray-900 mb-4">Payment Secured!</h2>
                <p className="text-gray-600 mb-8 leading-relaxed">
                  Your payment of <span className="font-bold text-indigo-600">₪{product.price.toLocaleString()}</span> is now held in escrow. 
                  The seller has been notified and will ship your item soon.
                </p>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 rounded-2xl text-sm">
                    <span className="text-gray-500">Order Status</span>
                    <span className="font-bold text-indigo-600 uppercase tracking-wider">Held in Escrow</span>
                  </div>
                  <Link
                    to="/my-orders"
                    className="w-full py-4 bg-gray-900 text-white rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-black transition-colors"
                  >
                    View My Orders
                    <ArrowRight className="w-5 h-5" />
                  </Link>
                </div>
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

export default ProductDetail;
