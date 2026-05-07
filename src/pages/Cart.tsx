import { useCartStore } from '../store/useCartStore';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { Trash2, Plus, Minus, CreditCard, Truck, ShieldCheck, MapPin } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { useState } from 'react';
import { toast } from 'react-hot-toast';
import { addDoc, collection } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';

export default function Cart() {
  const { items, removeItem, updateQuantity, total, clearCart } = useCartStore();
  const { user } = useAuthStore();
  const { language } = useAppStore();
  const navigate = useNavigate();
  
  const [checkingOut, setCheckingOut] = useState(false);
  const [address, setAddress] = useState('');
  const [paymentMethod, setPaymentMethod] = useState('COD');

  const handleCheckout = async () => {
    if (!user) {
      toast.error('Please login to checkout');
      navigate('/login');
      return;
    }
    if (!address) {
      toast.error('Please provide delivery address');
      return;
    }

    try {
      const order = {
        userId: user.uid,
        items: items.map(i => ({ id: i.id, name: i.name, quantity: i.quantity, price: i.price })),
        total: total(),
        address,
        paymentMethod,
        status: 'pending',
        createdAt: new Date().toISOString()
      };
      
      await addDoc(collection(db, 'orders'), order);
      clearCart();
      toast.success('Order placed successfully!');
      navigate('/');
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'orders');
    }
  };

  if (items.length === 0) {
    return (
      <div className="pt-32 pb-20 px-4 text-center min-h-screen bg-slate-50">
        <div className="w-24 h-24 bg-white shadow-xl shadow-slate-200 border border-slate-100 rounded-[2rem] flex items-center justify-center mx-auto mb-8 text-slate-300">
          <Trash2 className="w-10 h-10" />
        </div>
        <h2 className="text-4xl font-black mb-4 text-slate-900">Your Bag is Empty</h2>
        <p className="text-slate-400 font-medium mb-12 max-w-sm mx-auto tracking-tight">Looks like you haven't added anything yet. Discover amazing deals from across Nepal!</p>
        <Link to="/products" className="bg-slate-900 text-white px-10 py-4 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 hover:shadow-orange-100 transition-all shadow-xl shadow-slate-200 inline-block">
          Explore Marketplace ➔
        </Link>
      </div>
    );
  }

  return (
    <div className="pt-24 pb-20 px-4 max-w-7xl mx-auto min-h-screen">
      <div className="flex items-center gap-4 mb-12">
        <div className="w-3 h-10 bg-red-600 rounded-full"></div>
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Shopping Bag</h1>
      </div>
      
      <div className="flex flex-col lg:flex-row gap-12">
        {/* Items List */}
        <div className="flex-1 space-y-6">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div 
                key={item.id}
                layout
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col sm:flex-row items-center gap-6 p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm group hover:shadow-xl transition-all duration-500"
              >
                <div className="w-32 h-32 bg-slate-50 rounded-2xl overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 text-center sm:text-left">
                  <h3 className="font-black text-slate-900 text-xl group-hover:text-red-600 transition-colors">{language === 'en' ? item.name : item.nameNe}</h3>
                  <p className="text-orange-600 font-black text-2xl mt-1">रू {item.price}</p>
                </div>
                <div className="flex items-center gap-6 bg-slate-50 px-6 py-3 rounded-2xl border border-slate-100">
                  <button 
                    onClick={() => updateQuantity(item.id, Math.max(1, item.quantity - 1))}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Minus className="w-5 h-5 flex-shrink-0" />
                  </button>
                  <span className="font-black text-slate-900 min-w-[20px] text-center">{item.quantity}</span>
                  <button 
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="p-1 text-slate-400 hover:text-red-600 transition-colors"
                  >
                    <Plus className="w-5 h-5 flex-shrink-0" />
                  </button>
                </div>
                <button 
                  onClick={() => removeItem(item.id)}
                  className="p-4 text-slate-300 hover:bg-red-50 hover:text-red-600 rounded-2xl transition-all"
                >
                  <Trash2 className="w-6 h-6" />
                </button>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Summary Side */}
        <aside className="w-full lg:w-96">
          <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-lg shadow-slate-100/50 sticky top-24 overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500"></div>
            <h3 className="text-2xl font-black text-slate-900 mb-10 tracking-tight">Checkout Details</h3>
            
            <div className="space-y-5 mb-10 pb-10 border-b border-slate-50">
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-widest">Subtotal</span>
                <span className="font-black text-slate-900">रू {total()}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span className="text-[10px] font-black uppercase tracking-widest">Nepal Delivery</span>
                <span className="text-green-600 font-black italic text-xs">FREE</span>
              </div>
              <div className="pt-4 flex justify-between items-end">
                <span className="text-slate-900 font-black text-sm uppercase tracking-tight">Total Due</span>
                <span className="text-4xl font-black text-slate-900">रू {total()}</span>
              </div>
            </div>

            {!checkingOut ? (
              <button 
                onClick={() => setCheckingOut(true)}
                className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-orange-600 transition-all uppercase tracking-widest text-xs"
              >
                Start Checkout Flow
              </button>
            ) : (
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest ml-1">Delivery Destination</label>
                  <div className="relative group">
                    <MapPin className="absolute left-4 top-4 text-slate-300 w-5 h-5 group-focus-within:text-orange-500 transition-colors" />
                    <textarea 
                      placeholder="Road Name, Ward #, City, District..." 
                      className="w-full pl-12 pr-6 py-4 bg-slate-50 rounded-[1.5rem] border border-slate-100 focus:ring-2 focus:ring-orange-500 outline-none h-32 font-medium transition-all"
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-400 mb-3 tracking-widest ml-1">Payment Method</label>
                  <div className="grid grid-cols-2 gap-4">
                    <button 
                      onClick={() => setPaymentMethod('COD')}
                      className={`p-5 rounded-[1.5rem] border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === 'COD' ? 'border-orange-500 bg-orange-50 text-orange-900' : 'border-slate-50 hover:border-slate-200 text-slate-400 bg-slate-50'}`}
                    >
                      <Truck className={`w-6 h-6 ${paymentMethod === 'COD' ? 'text-orange-600' : 'text-slate-300'}`} />
                      <span className="text-[9px] font-black uppercase tracking-widest">On Delivery</span>
                    </button>
                    <button 
                      onClick={() => setPaymentMethod('Online')}
                      className={`p-5 rounded-[1.5rem] border-2 flex flex-col items-center gap-3 transition-all ${paymentMethod === 'Online' ? 'border-red-500 bg-red-50 text-red-900' : 'border-slate-50 hover:border-slate-200 text-slate-400 bg-slate-50'}`}
                    >
                      <CreditCard className={`w-6 h-6 ${paymentMethod === 'Online' ? 'text-red-600' : 'text-slate-300'}`} />
                      <span className="text-[9px] font-black uppercase tracking-widest">eSewa/Khalti</span>
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <button 
                    onClick={handleCheckout}
                    className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-green-600 transition-all uppercase tracking-widest text-xs"
                  >
                    Confirm Order (रू {total()})
                  </button>
                  <button 
                    onClick={() => setCheckingOut(false)}
                    className="w-full py-2 text-slate-400 text-[10px] font-black hover:text-slate-900 uppercase tracking-widest transition-colors"
                  >
                    Modify Cart Items
                  </button>
                </div>
              </motion.div>
            )}

            <div className="mt-12 flex items-center justify-between px-2">
               <div className="flex flex-col items-center gap-1">
                  <ShieldCheck className="w-5 h-5 text-green-500" />
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-tighter">Safe</p>
               </div>
               <div className="flex flex-col items-center gap-1">
                  <Truck className="w-5 h-5 text-orange-500" />
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-tighter">Fast</p>
               </div>
               <div className="flex flex-col items-center gap-1">
                  <MapPin className="w-5 h-5 text-blue-500" />
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-tighter">Local</p>
               </div>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
