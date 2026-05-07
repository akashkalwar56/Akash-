import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, limit, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, useCartStore } from '../store/useCartStore';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../constants';
import { Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, ChevronRight, Zap } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'react-hot-toast';

export default function Home() {
  const { language } = useAppStore();
  const t = translations[language];
  const [featured, setFeatured] = useState<Product[]>([]);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    async function fetchFeatured() {
      const q = query(collection(db, 'products'), limit(4));
      const snap = await getDocs(q);
      setFeatured(snap.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
    }
    fetchFeatured();
  }, []);

  return (
    <div className="pt-16 bg-slate-50 min-h-screen">
      <main className="max-w-7xl mx-auto p-4 md:p-6 flex flex-col gap-8">
        {/* PROMO BANNER */}
        <div className="h-[400px] md:h-72 bg-gradient-to-r from-orange-500 via-red-500 to-red-600 rounded-[2rem] p-8 md:p-12 flex relative overflow-hidden shrink-0 shadow-lg">
          <div className="z-10 flex flex-col justify-center max-w-xl">
            <span className="bg-white/20 backdrop-blur-md text-white text-[10px] font-bold px-3 py-1 rounded-full w-fit mb-4 uppercase tracking-widest">
              Dashain Special Offer
            </span>
            <h1 className="text-white text-4xl md:text-5xl font-black mb-3 italic">
              {language === 'en' ? 'Upto 50% OFF' : '५०% सम्म छुट'}
            </h1>
            <p className="text-white/90 text-sm md:text-base font-medium max-w-sm">
              {t.home.heroSubtitle}. Exclusive deals for eSewa & Khalti users across Nepal.
            </p>
            <Link 
              to="/products"
              className="mt-8 bg-white text-red-600 px-8 py-3 rounded-full font-bold text-sm shadow-xl hover:scale-105 transition-transform w-fit italic"
            >
              Shop Now ➔
            </Link>
          </div>
          <div className="absolute right-[-5%] bottom-[-10%] w-64 md:w-96 flex flex-col justify-center opacity-10 pointer-events-none">
             <div className="w-full aspect-square border-[20px] border-white rounded-full"></div>
          </div>
        </div>

        {/* CATEGORIES GRID */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 md:gap-6">
          {[
            { name: 'Electronics', icon: '📱', color: 'bg-orange-50 text-orange-600', iconBg: 'bg-orange-100' },
            { name: 'Fashion', icon: '👗', color: 'bg-slate-50 text-slate-800', iconBg: 'bg-slate-100' },
            { name: 'Food', icon: '🥘', color: 'bg-green-50 text-green-600', iconBg: 'bg-green-100' },
            { name: 'Hotels', icon: '🏨', color: 'bg-blue-50 text-blue-600', iconBg: 'bg-blue-100' }
          ].map((cat) => (
            <Link 
              key={cat.name} 
              to={`/products/${cat.name}`}
              className={`flex items-center gap-4 px-6 py-4 rounded-3xl group transition-all hover:shadow-md bg-white border border-slate-100`}
            >
              <span className={`p-3 ${cat.iconBg} rounded-2xl text-2xl group-hover:scale-110 transition-transform`}>{cat.icon}</span>
              <span className="font-black text-slate-800">{cat.name}</span>
            </Link>
          ))}
        </div>

        {/* FEATURED PRODUCTS */}
        <div className="flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <span className="w-2.5 h-8 bg-green-500 rounded-full"></span>
              {t.home.featured}
            </h2>
            <Link to="/products" className="text-sm font-bold text-orange-500 uppercase tracking-widest hover:underline">View All</Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
            {featured.map((p) => (
              <ProductCard key={p.id} product={p} language={language} addItem={addItem} />
            ))}
            {featured.length === 0 && Array(4).fill(0).map((_, i) => (
              <div key={i} className="animate-pulse bg-white border border-slate-100 h-96 rounded-[2.5rem]" />
            ))}
          </div>
        </div>
      </main>
    </div>
  );
}

const ProductCard = ({ product, language, addItem }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 30 }}
    whileInView={{ opacity: 1, y: 0 }}
    viewport={{ once: true }}
    className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group duration-500"
  >
    <div className="aspect-square bg-slate-50 rounded-2xl mb-4 relative overflow-hidden flex items-center justify-center group-hover:scale-[0.98] transition-transform">
      <img 
        src={product.image} 
        alt={product.name} 
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
      />
      <span className="absolute top-3 left-3 bg-green-500 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
        Authentic Nepal
      </span>
      <button className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md shadow-sm rounded-full text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-500">
        <Heart className="w-5 h-5" />
      </button>
    </div>
    
    <div className="px-2">
      <h4 className="font-bold text-slate-900 text-base mb-1 line-clamp-1 group-hover:text-red-600 transition-colors">
        {language === 'en' ? product.name : product.nameNe}
      </h4>
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <span className="text-orange-600 font-black text-xl">रू {product.price}</span>
        </div>
        <div className="flex items-center gap-1 text-[10px] font-bold text-slate-400">
          <Star className="w-3 h-3 fill-orange-500 text-orange-500" /> 4.9
        </div>
      </div>
      <button 
        onClick={() => { addItem(product); toast.success('Added to Bag!'); }}
        className="w-full bg-slate-950 text-white py-3.5 rounded-2xl text-xs font-bold hover:bg-red-600 transition-colors flex items-center justify-center gap-2 shadow-lg shadow-slate-200"
      >
        <ShoppingCart className="w-4 h-4" />
        Add to Cart
      </button>
    </div>
  </motion.div>
);
