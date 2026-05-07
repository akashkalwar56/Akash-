import React, { useEffect, useState } from 'react';
import { useAuthStore } from '../store/useAuthStore';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../constants';
import { collection, query, where, getDocs, orderBy } from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import { motion } from 'motion/react';
import { MapPin, Mail, ShoppingBag, Clock, CheckCircle, ChevronRight, User } from 'lucide-react';

export default function Profile() {
  const { user } = useAuthStore();
  const { language } = useAppStore();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      const fetchOrders = async () => {
        try {
          const q = query(
            collection(db, 'orders'),
            where('userId', '==', user.uid),
            orderBy('createdAt', 'desc')
          );
          const snap = await getDocs(q);
          setOrders(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        } catch (e: any) {
          handleFirestoreError(e, OperationType.GET, 'orders');
        } finally {
          setLoading(false);
        }
      };
      fetchOrders();
    }
  }, [user]);

  if (!user) return null;

  return (
    <div className="pt-24 pb-20 px-4 min-h-screen bg-slate-50">
      <div className="max-w-5xl mx-auto space-y-8">
        {/* Profile Hero */}
        <div className="bg-white p-10 rounded-[3rem] border border-slate-100 shadow-sm flex flex-col md:flex-row items-center gap-8 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-500/5 rounded-full -mr-16 -mt-16"></div>
          <div className="w-32 h-32 bg-orange-100 rounded-[2.5rem] flex items-center justify-center text-4xl text-orange-600 font-black shrink-0 shadow-inner">
             {user.email?.[0].toUpperCase() || <User className="w-12 h-12" />}
          </div>
          <div className="flex-1 text-center md:text-left">
            <div className="flex flex-col md:flex-row md:items-center gap-3 mb-2">
              <h1 className="text-3xl font-black text-slate-900 tracking-tight">{user.email?.split('@')[0]}</h1>
              <span className="bg-red-600 text-white text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest w-fit mx-auto md:mx-0">
                Member Since 2024
              </span>
            </div>
            <div className="flex flex-col md:flex-row gap-4 text-slate-400 text-sm font-medium">
              <span className="flex items-center gap-2 justify-center md:justify-start">
                <Mail className="w-4 h-4" /> {user.email}
              </span>
              <span className="flex items-center gap-2 justify-center md:justify-start">
                <MapPin className="w-4 h-4" /> Kathmandu, Nepal
              </span>
            </div>
          </div>
          <button className="bg-slate-900 text-white px-8 py-3 rounded-2xl font-black text-xs uppercase tracking-widest hover:bg-orange-600 hover:shadow-orange-100 transition-all shadow-xl shadow-slate-200">
            Edit Details
          </button>
        </div>

        {/* Order History */}
        <div className="space-y-6">
          <div className="flex items-center gap-4 px-4">
            <div className="w-2.5 h-8 bg-orange-500 rounded-full"></div>
            <h2 className="text-2xl font-black text-slate-900 tracking-tight">Order Activity</h2>
          </div>

          <div className="grid grid-cols-1 gap-6">
            {loading ? (
              Array(3).fill(0).map((_, i) => (
                <div key={i} className="animate-pulse bg-white border border-slate-100 h-32 rounded-[2rem]" />
              ))
            ) : orders.length > 0 ? (
              orders.map((order, idx) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.1 }}
                  key={order.id} 
                  className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm flex flex-col md:flex-row justify-between items-center group hover:shadow-xl transition-all duration-500"
                >
                  <div className="flex items-center gap-6 mb-6 md:mb-0">
                    <div className="w-16 h-16 bg-slate-50 rounded-2xl flex items-center justify-center text-slate-300">
                      <ShoppingBag className="w-8 h-8" />
                    </div>
                    <div>
                      <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest mb-1">Order ID: #{order.id.slice(0, 8)}</p>
                      <p className="text-xl font-black text-slate-900">रू {order.total}</p>
                    </div>
                  </div>

                  <div className="flex gap-4 items-center">
                    <div className="text-right mr-4 hidden md:block">
                      <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">Timestamp</p>
                      <p className="text-xs font-bold text-slate-600">{new Date(order.createdAt).toLocaleDateString()}</p>
                    </div>
                    <span className={`px-4 py-2 rounded-full text-[10px] font-black uppercase tracking-widest flex items-center gap-2 ${
                      order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700 font-black'
                    }`}>
                      {order.status === 'delivered' ? <CheckCircle className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                      {order.status}
                    </span>
                    <button className="p-3 text-slate-300 hover:text-orange-500 hover:bg-orange-50 rounded-2xl transition-all">
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </div>
                </motion.div>
              ))
            ) : (
              <div className="bg-white p-16 rounded-[3rem] text-center border border-slate-100 shadow-sm">
                 <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <ShoppingBag className="w-10 h-10 text-slate-200" />
                 </div>
                 <h3 className="text-xl font-black text-slate-900 mb-2">No history found</h3>
                 <p className="text-slate-400 font-medium max-w-xs mx-auto text-sm">Your order history will appear here once you make your first purchase.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
