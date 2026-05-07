import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, Navigate } from 'react-router-dom';
import { ShoppingCart, User, Menu, X, Search, Globe, ChevronDown, LayoutDashboard, LogOut, MapPin, Mail } from 'lucide-react';
import { useAppStore } from './store/useAppStore';
import { useCartStore } from './store/useCartStore';
import { useAuthStore } from './store/useAuthStore';
import { useAuthObserver } from './hooks/useAuthObserver';
import { translations, Language } from './constants';
import { Toaster } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { auth } from './lib/firebase';
import { signOut } from 'firebase/auth';

// Pages
import Login from './pages/Login';
import AdminDashboard from './pages/AdminDashboard';
import Products from './pages/Products';
import Cart from './pages/Cart';
import Home from './pages/Home';
import Profile from './pages/Profile';

const ProtectedRoute = ({ children, adminOnly = false }: { children: React.ReactNode, adminOnly?: boolean }) => {
  const { user, loading } = useAuthStore();
  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-slate-50">
      <div className="w-12 h-12 border-4 border-slate-200 border-t-orange-600 rounded-full animate-spin"></div>
      <p className="mt-4 font-black uppercase tracking-widest text-[10px] text-slate-400">Authenticating...</p>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  if (adminOnly && user.role !== 'admin') return <Navigate to="/" />;
  return <>{children}</>;
};

const Navbar = () => {
  const { language, setLanguage } = useAppStore();
  const { user } = useAuthStore();
  const cartItems = useCartStore((state) => state.items);
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <nav className="fixed top-0 left-0 right-0 h-16 bg-white/80 backdrop-blur-xl border-b border-slate-100 flex items-center px-4 md:px-8 gap-6 shadow-sm z-50 shrink-0">
      <div className="flex items-center gap-2">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="w-10 h-10 bg-red-600 rounded-xl flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
            <span className="text-white font-black text-xl">NP</span>
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900 hidden sm:inline">Mart</span>
        </Link>
      </div>

      {/* Search Bar - Desktop */}
      <div className="hidden md:flex flex-1 max-w-xl relative group">
        <input 
          type="text" 
          placeholder="Search items, clothes, food..." 
          className="w-full h-10 bg-slate-50 rounded-full px-5 py-2 border border-slate-100 focus:ring-2 focus:ring-orange-500 text-sm outline-none transition-all"
        />
        <button className="absolute right-1 top-1 h-8 w-8 bg-slate-900 rounded-full flex items-center justify-center text-white hover:bg-orange-600 transition-colors">
          <Search className="w-3.5 h-3.5" />
        </button>
      </div>

      <div className="flex items-center gap-3 md:gap-8 ml-auto">
        <button 
          onClick={() => setLanguage(language === 'en' ? 'ne' : 'en')}
          className="flex items-center gap-2 text-[10px] font-black border-2 border-slate-50 px-4 py-2 rounded-2xl hover:border-orange-500 transition-colors uppercase tracking-widest"
        >
          <span className={language === 'en' ? 'text-red-600 underline underline-offset-4' : 'text-slate-400'}>EN</span>
          <span className={language === 'ne' ? 'text-red-600 underline underline-offset-4' : 'text-slate-400'}>नेपाली</span>
        </button>
        
        <div className="flex items-center gap-6 text-slate-400">
          <Link to="/cart" className="flex flex-col items-center cursor-pointer hover:text-red-600 relative group transition-colors">
            <div className="relative">
              <ShoppingCart className="w-6 h-6" />
              {cartItems.length > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-[9px] rounded-full h-4 min-w-[16px] px-1 flex items-center justify-center font-black shadow-lg shadow-red-200">
                  {cartItems.reduce((acc, i) => acc + i.quantity, 0)}
                </span>
              )}
            </div>
            <span className="hidden md:inline text-[9px] font-black uppercase tracking-widest mt-1">Cart</span>
          </Link>

          {user?.role === 'admin' && (
            <Link to="/admin" className="flex flex-col items-center cursor-pointer hover:text-orange-600 transition-colors">
              <LayoutDashboard className="w-6 h-6" />
              <span className="hidden md:inline text-[9px] font-black uppercase tracking-widest mt-1 text-orange-500">Admin</span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-6 border-l border-slate-100 pl-6">
              <Link to="/profile" className="flex flex-col items-center cursor-pointer hover:text-red-600 transition-colors">
                <User className="w-6 h-6" />
                <span className="hidden md:inline text-[9px] font-black uppercase tracking-widest mt-1">Profile</span>
              </Link>
              <button 
                onClick={() => signOut(auth)}
                className="text-slate-300 hover:text-slate-900 transition-colors"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          ) : (
            <Link to="/login" className="flex flex-col items-center cursor-pointer hover:text-red-600 transition-colors">
              <User className="w-6 h-6" />
              <span className="hidden md:inline text-[9px] font-black uppercase tracking-widest mt-1">Login</span>
            </Link>
          )}
        </div>

        <button className="md:hidden p-2 text-slate-900" onClick={() => setIsMenuOpen(!isMenuOpen)}>
          {isMenuOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 top-16 bg-white/95 backdrop-blur-2xl z-[60] md:hidden p-8"
          >
            <div className="flex flex-col gap-8">
               <div className="relative">
                  <input type="text" placeholder="Search products..." className="w-full h-14 bg-slate-100 rounded-3xl px-6 outline-none focus:ring-2 focus:ring-orange-500 font-medium" />
                  <Search className="absolute right-5 top-5 text-slate-400 w-4 h-4" />
               </div>
              <Link to="/" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-slate-900 tracking-tight">Marketplace</Link>
              <Link to="/cart" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-slate-900 tracking-tight flex items-center gap-4">
                Cart 
                <span className="text-sm bg-red-600 text-white px-3 py-1 rounded-full">{cartItems.length}</span>
              </Link>
              {user?.role === 'admin' && <Link to="/admin" onClick={() => setIsMenuOpen(false)} className="text-3xl font-black text-orange-600 tracking-tight">Admin Console</Link>}
              <div className="pt-8 border-t border-slate-100 flex flex-col gap-6">
                {user ? (
                  <>
                    <Link to="/profile" onClick={() => setIsMenuOpen(false)} className="text-xl font-bold text-slate-900">Your Profile</Link>
                    <button onClick={() => { signOut(auth); setIsMenuOpen(false); }} className="text-left text-red-600 font-black text-xl uppercase tracking-widest">Logout Account</button>
                  </>
                ) : (
                  <Link to="/login" onClick={() => setIsMenuOpen(false)} className="text-2xl font-black text-slate-900 uppercase tracking-widest">Login / Join</Link>
                )}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </nav>
  );
};

export default function App() {
  useAuthObserver();

  return (
    <Router>
      <div className="min-h-screen bg-slate-50 font-sans text-slate-900 overflow-x-hidden selection:bg-orange-100 selection:text-orange-900">
        <Navbar />
        <main>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/products" element={<Products />} />
            <Route path="/products/:category" element={<Products />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/admin" element={
              <ProtectedRoute adminOnly>
                <AdminDashboard />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
        <footer className="bg-slate-950 pt-24 pb-12 px-4 mt-32 relative overflow-hidden">
          <div className="absolute top-0 right-0 w-96 h-96 bg-red-600/10 rounded-full -mr-32 -mt-32 blur-3xl"></div>
          <div className="absolute bottom-0 left-0 w-64 h-64 bg-orange-600/10 rounded-full -ml-32 -mb-32 blur-3xl"></div>
          
          <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-16 relative z-10 border-b border-white/5 pb-20 mb-12">
            <div className="space-y-6">
              <h3 className="text-2xl font-black flex items-center gap-2">
                <div className="w-8 h-8 bg-red-600 rounded-lg flex items-center justify-center shrink-0">
                  <span className="text-white text-sm font-black">NP</span>
                </div>
                <span className="text-white uppercase tracking-tighter">Mart</span>
              </h3>
              <p className="text-slate-400 text-sm font-medium leading-relaxed max-w-xs">
                Designing the future of Nepalese commerce. Fast, reliable, and authentic marketplace for every Nepali home.
              </p>
              <div className="flex gap-4">
                {['fb', 'tw', 'ig'].map(s => <div key={s} className="w-10 h-10 bg-white/5 rounded-xl border border-white/5 flex items-center justify-center text-slate-500 font-black uppercase text-[10px] hover:bg-white/10 hover:text-white transition-all cursor-pointer">{s}</div>)}
              </div>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Marketplace</h4>
              <ul className="space-y-4 text-slate-400 text-sm font-bold">
                <li><Link to="/" className="hover:text-red-500 transition-colors">Dashain Bazaar</Link></li>
                <li><Link to="/products" className="hover:text-red-500 transition-colors">Mobile Hub</Link></li>
                <li><Link to="/products/Fashion" className="hover:text-red-500 transition-colors">Ethical Fashion</Link></li>
                <li><Link to="/products/Food" className="hover:text-red-500 transition-colors">Local Groceries</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">Resources</h4>
              <ul className="space-y-4 text-slate-400 text-sm font-bold">
                <li><Link to="/" className="hover:text-red-500 transition-colors">Help Center</Link></li>
                <li><Link to="/" className="hover:text-red-500 transition-colors">Track Shipment</Link></li>
                <li><Link to="/" className="hover:text-red-500 transition-colors">Refunds & Returns</Link></li>
                <li><Link to="/" className="hover:text-red-500 transition-colors">Become a Seller</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-10">HQ - Kathmandu</h4>
              <ul className="space-y-4 text-slate-400 text-sm font-bold">
                <li className="flex items-center gap-3"><MapPin className="w-5 h-5 text-red-600" /> New Baneshwor, KTM</li>
                <li className="flex items-center gap-3"><Mail className="w-5 h-5 text-orange-500" /> hi@npmart.com.np</li>
                <li className="flex items-center gap-3">
                   <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                   Live Status: Active
                </li>
              </ul>
            </div>
          </div>
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-8 text-[10px] font-black text-slate-600 uppercase tracking-[0.2em]">
            <p>© {new Date().getFullYear()} NPMART Nepal Ecosystem. All rights reserved.</p>
            <div className="flex gap-12">
              <span className="hover:text-slate-400 cursor-pointer">Security Protocol v4.0</span>
              <span className="hover:text-slate-400 cursor-pointer">Privacy Framework</span>
              <span className="hover:text-slate-400 cursor-pointer">Legal Documentation</span>
            </div>
          </div>
        </footer>
        <Toaster position="bottom-right" />
      </div>
    </Router>
  );
}


