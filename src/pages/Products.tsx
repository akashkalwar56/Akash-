import React, { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Product, useCartStore } from '../store/useCartStore';
import { useAppStore } from '../store/useAppStore';
import { translations } from '../constants';
import { useParams, Link } from 'react-router-dom';
import { ShoppingCart, Heart, Star, Filter, Plus } from 'lucide-react';
import { motion } from 'motion/react';
import { toast } from 'react-hot-toast';

export default function Products() {
  const { category: currentCategory } = useParams();
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { language } = useAppStore();
  const addItem = useCartStore((state) => state.addItem);

  const categories = [
    { name: 'Fashion', icon: '👗' },
    { name: 'Electronics', icon: '📱' },
    { name: 'Food', icon: '🥘' },
    { name: 'Hotels', icon: '🏨' }
  ];

  useEffect(() => {
    async function fetchProducts() {
      setLoading(true);
      const q = currentCategory 
        ? query(collection(db, 'products'), where('category', '==', currentCategory))
        : collection(db, 'products');
      
      const snapshot = await getDocs(q);
      setProducts(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product)));
      setLoading(false);
    }
    fetchProducts();
  }, [currentCategory]);

  return (
    <div className="pt-16 bg-slate-50 min-h-screen">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row min-h-[calc(100vh-64px)] overflow-hidden">
        {/* SIDEBAR CATEGORIES */}
        <aside className="w-full md:w-64 bg-white border-r border-slate-200 p-6 flex flex-col gap-2 shrink-0">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-widest px-4 mb-4">Categories</h3>
          <Link 
            to="/products"
            className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${!currentCategory ? 'bg-orange-50 text-orange-600 font-bold' : 'hover:bg-slate-50 font-medium text-slate-600'}`}
          >
            <span className={`p-1.5 rounded-lg ${!currentCategory ? 'bg-orange-100' : 'bg-slate-100'}`}>🛍️</span> All Products
          </Link>
          {categories.map((cat) => (
            <Link 
              key={cat.name} 
              to={`/products/${cat.name}`}
              className={`flex items-center gap-3 px-4 py-3 rounded-2xl transition-all ${currentCategory === cat.name ? 'bg-orange-50 text-orange-600 font-bold' : 'hover:bg-slate-50 font-medium text-slate-600'}`}
            >
              <span className={`p-1.5 rounded-lg ${currentCategory === cat.name ? 'bg-orange-100' : 'bg-slate-100'}`}>{cat.icon}</span> {cat.name}
            </Link>
          ))}

          <div className="mt-8 p-6 bg-green-50 rounded-3xl border border-green-100">
            <p className="text-green-800 text-[10px] font-black uppercase tracking-tight mb-1">Nepal Express</p>
            <p className="text-green-600 text-[11px] mb-4 font-medium leading-tight">Fast delivery to 77 districts in Nepal.</p>
            <div className="h-1 bg-green-200/50 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 w-2/3"></div>
            </div>
          </div>
        </aside>

        {/* MAIN PRODUCT GRID */}
        <main className="flex-1 p-6 md:p-8 flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <h1 className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-3">
              <span className="w-2.5 h-10 bg-orange-500 rounded-full"></span>
              {currentCategory || 'Marketplace'}
            </h1>
            <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest bg-white px-4 py-2 rounded-full border border-slate-100 shadow-sm">
              {products.length} Items Found
            </span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {[1, 2, 3, 4, 5, 6].map(i => (
                <div key={i} className="animate-pulse bg-white border border-slate-100 h-96 rounded-[2.5rem]" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
              {products.map((product) => (
                <ProductCard key={product.id} product={product} language={language} addItem={addItem} />
              ))}
              {products.length === 0 && (
                <div className="col-span-full py-32 text-center flex flex-col items-center gap-4">
                  <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-3xl">🏜️</div>
                  <p className="text-slate-500 font-bold uppercase text-xs tracking-widest">No products found in this category.</p>
                </div>
              )}
            </div>
          )}
        </main>
      </div>
    </div>
  );
}

const ProductCard = ({ product, language, addItem }: any) => (
  <motion.div 
    initial={{ opacity: 0, y: 20 }}
    animate={{ opacity: 1, y: 0 }}
    className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100 hover:shadow-xl transition-all group duration-500 flex flex-col"
  >
    <div className="aspect-square bg-slate-50 rounded-2xl mb-4 relative overflow-hidden flex items-center justify-center group-hover:scale-[0.98] transition-transform shrink-0">
      <img 
        src={product.image} 
        alt={product.name} 
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
      />
      <span className="absolute top-3 left-3 bg-red-600 text-white text-[10px] font-bold px-3 py-1 rounded-full shadow-sm">
        Premium
      </span>
      <button className="absolute top-3 right-3 p-2 bg-white/90 backdrop-blur-md shadow-sm rounded-full text-slate-400 opacity-0 group-hover:opacity-100 transition-opacity hover:text-red-600 transition-colors">
        <Heart className="w-5 h-5" />
      </button>
    </div>
    
    <div className="px-2 flex-1 flex flex-col justify-between">
      <div>
        <h4 className="font-bold text-slate-900 text-base mb-1 line-clamp-1 group-hover:text-red-800 transition-colors">
          {language === 'en' ? product.name : product.nameNe}
        </h4>
        <div className="flex items-center gap-2 mb-4">
           <span className="text-orange-600 font-black text-xl">रू {product.price}</span>
           <span className="text-slate-300 text-xs line-through">रू {Math.round(product.price * 1.2)}</span>
        </div>
      </div>
      <button 
        onClick={() => { addItem(product); toast.success('Added to Bag!'); }}
        className="w-full bg-slate-900 text-white py-3.5 rounded-2xl text-xs font-bold hover:bg-orange-600 transition-colors flex items-center justify-center gap-2 shadow-sm"
      >
        <Plus className="w-3 h-3" />
        Add to Cart
      </button>
    </div>
  </motion.div>
);
