import React, { useState, useEffect } from 'react';
import { 
  LayoutDashboard, 
  Package, 
  ShoppingCart, 
  Users, 
  Image as ImageIcon, 
  Plus, 
  Edit, 
  Trash2, 
  CheckCircle, 
  Clock, 
  XCircle,
  Search,
  Upload,
  Wallet,
  ShoppingBag,
  Settings
} from 'lucide-react';
import { db, storage, auth, handleFirestoreError, OperationType } from '../lib/firebase';
import { 
  collection, 
  getDocs, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc, 
  setDoc,
  query, 
  orderBy,
  onSnapshot
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { toast } from 'react-hot-toast';
import { motion, AnimatePresence } from 'motion/react';
import { Product } from '../store/useCartStore';

type AdminTab = 'dashboard' | 'products' | 'orders' | 'users' | 'banners';

export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [products, setProducts] = useState<Product[]>([]);
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Stats
  const [stats, setStats] = useState({
    totalSales: 0,
    totalOrders: 0,
    totalProducts: 0,
    totalUsers: 0
  });

  useEffect(() => {
    setLoading(true);
    const unsubProducts = onSnapshot(collection(db, 'products'), (snapshot) => {
      const prodList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
      setProducts(prodList);
      setStats(prev => ({ ...prev, totalProducts: prodList.length }));
    });

    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      const orderList = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(orderList);
      const sales = orderList.reduce((acc, order: any) => acc + (order.total || 0), 0);
      setStats(prev => ({ ...prev, totalOrders: orderList.length, totalSales: sales }));
    });

    setLoading(false);
    return () => { unsubProducts(); unsubOrders(); };
  }, []);

  const SidebarItem = ({ id, icon: Icon, label }: { id: AdminTab, icon: any, label: string }) => (
    <button
      onClick={() => setActiveTab(id)}
      className={`w-full flex items-center gap-3 px-6 py-4 transition-all rounded-2xl font-bold ${
        activeTab === id 
        ? 'bg-slate-900 text-white shadow-xl shadow-slate-200' 
        : 'text-slate-500 hover:text-slate-900 hover:bg-white'
      }`}
    >
      <Icon className="w-5 h-5" />
      <span>{label}</span>
    </button>
  );

  return (
    <div className="pt-16 min-h-screen bg-slate-50">
      <div className="max-w-7xl mx-auto px-4 md:px-8 py-8 flex flex-col md:flex-row gap-8">
        {/* Sidebar */}
        <aside className="w-full md:w-64 flex flex-col gap-2 shrink-0">
          <div className="mb-8 px-4">
             <h2 className="text-2xl font-black text-slate-900 tracking-tight">Admin Portal</h2>
             <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">v2.1.0-stable</p>
          </div>
          <SidebarItem id="dashboard" icon={LayoutDashboard} label="Dashboard" />
          <SidebarItem id="products" icon={Package} label="Products" />
          <SidebarItem id="orders" icon={ShoppingCart} label="Orders" />
          <SidebarItem id="users" icon={Users} label="Users" />
          <SidebarItem id="banners" icon={ImageIcon} label="Banners" />

          <div className="mt-8 p-6 bg-red-50 rounded-3xl border border-red-100">
            <p className="text-red-800 text-[10px] font-black uppercase tracking-tight mb-1">System Health</p>
            <p className="text-red-600 text-[11px] mb-3 font-medium">Firestore connected: db.npmart-v1</p>
            <div className="h-1 bg-red-200/50 rounded-full overflow-hidden">
              <div className="h-full bg-red-500 w-full animate-pulse"></div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 min-h-[600px]">
          <AnimatePresence mode="wait">
            {activeTab === 'dashboard' && <DashboardOverview stats={stats} orders={orders} products={products} />}
            {activeTab === 'products' && <ProductManagement products={products} />}
            {activeTab === 'orders' && <OrderManagement orders={orders} />}
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}

const DashboardOverview = ({ stats, orders, products }: { stats: any, orders: any[], products: Product[] }) => {
  const seedData = async () => {
    try {
      // Set current user as admin if not already
      if (auth.currentUser) {
        await setDoc(doc(db, 'users', auth.currentUser.uid), {
          uid: auth.currentUser.uid,
          email: auth.currentUser.email,
          role: 'admin',
          updatedAt: new Date().toISOString()
        }, { merge: true });
        toast.success('Your account is now an Admin');
      }

      if (products.length > 0) {
        toast.error('Inventory already exists');
        return;
      }
      
      const sampleProducts = [
        { name: 'Traditional Dhaka Topi', nameNe: 'ढाका टोपी', price: 850, category: 'Fashion', description: 'Handmade traditional Nepali Dhaka Topi from Palpa.', descriptionNe: 'पाल्पाको हस्तनिर्मित परम्परागत नेपाली ढाका टोपी।', image: 'https://images.unsplash.com/photo-1590422268011-53697960fc0e?auto=format&fit=crop&q=80&w=800', stock: 50 },
        { name: 'iPhone 15 Pro Max', nameNe: 'आइफोन १५ प्रो म्याक्स', price: 215000, category: 'Electronics', description: 'Latest Apple smartphone with Titanium design.', descriptionNe: 'टाइटेनियम डिजाइनको साथ पछिल्लो एप्पल स्मार्टफोन।', image: 'https://images.unsplash.com/photo-1696446701796-da61225697cc?auto=format&fit=crop&q=80&w=800', stock: 15 },
        { name: 'Organic Himalayan Coffee', nameNe: 'अर्गानिक हिमालयन कफी', price: 1450, category: 'Food', description: 'Single origin organic coffee beans from Gulmi.', descriptionNe: 'गुल्मीको अर्गानिक कफी गेडाहरू।', image: 'https://images.unsplash.com/photo-1559056199-641a0ac8b55e?auto=format&fit=crop&q=80&w=800', stock: 120 },
        { name: 'Hyatt Regency Stay', nameNe: 'हायात रिजेन्सी स्टे', price: 22000, category: 'Hotels', description: 'One night stay with breakfast in Kathmandu.', descriptionNe: 'काठमाडौंमा एक रातको बसाई र बिहानको खाजा।', image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&q=80&w=800', stock: 10 },
        { name: 'Hand-woven Pashmina', nameNe: 'हाते बुनेको पश्मिना', price: 12500, category: 'Fashion', description: 'Pure Chyangra Pashmina shawl.', descriptionNe: 'शुद्ध च्याङ्ग्रा पश्मिना सल।', image: 'https://images.unsplash.com/photo-1606760227091-3dd870d97f1d?auto=format&fit=crop&q=80&w=800', stock: 25 },
        { name: 'Sony WH-1000XM5', nameNe: 'सोनी हेडफोन', price: 45000, category: 'Electronics', description: 'Industry leading noise canceling headphones.', descriptionNe: 'उत्कृष्ट नोइज क्यान्सिलिंग हेडफोन।', image: 'https://images.unsplash.com/photo-1644794106191-99591d80d223?auto=format&fit=crop&q=80&w=800', stock: 10 },
        { name: 'Sukuti Special Pack', nameNe: 'सुकुटी प्याक', price: 1800, category: 'Food', description: 'Spiced buffalo dried meat - traditional taste.', descriptionNe: 'परम्परागत स्वादको मसालेदार सुकुटी।', image: 'https://images.unsplash.com/photo-1599481238640-4c1288750d7a?auto=format&fit=crop&q=80&w=800', stock: 60 },
        { name: 'Khukuri Brass Cross', nameNe: 'खुकुरी', price: 6500, category: 'Gifts', description: 'Traditional Nepali Khukuri for decoration.', descriptionNe: 'सजावटको लागि परम्परागत नेपाली खुकुरी।', image: 'https://images.unsplash.com/photo-1626245914569-8230aa77c68a?auto=format&fit=crop&q=80&w=800', stock: 15 },
        { name: 'MacBook Air M2', nameNe: 'म्याकबुक एयर', price: 175000, category: 'Electronics', description: 'Thin and light laptop with M2 chip.', descriptionNe: 'M2 चिप भएको पातलो र हल्का ल्यापटप।', image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&q=80&w=800', stock: 8 },
        { name: 'Singing Bowl (Large)', nameNe: 'सिङ्गिङ बोल', price: 4500, category: 'Gifts', description: 'Handcrafted meditation singing bowl.', descriptionNe: 'हस्तनिर्मित ध्यान गर्ने सिङ्गिङ बोल।', image: 'https://images.unsplash.com/photo-1590422268011-53697960fc0e?auto=format&fit=crop&q=80&w=800', stock: 30 }
      ];

      for (const p of sampleProducts) {
        await addDoc(collection(db, 'products'), p);
      }
      toast.success('Inventory seeded!');
    } catch (e: any) {
      console.error(e);
      handleFirestoreError(e, OperationType.WRITE, 'products');
    }
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      className="space-y-8"
    >
      <div className="flex bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">System Performance</h2>
          <p className="text-slate-400 font-medium text-sm">Real-time metrics for your marketplace</p>
        </div>
        <button 
          onClick={seedData}
          className="text-[10px] font-black uppercase tracking-widest bg-green-100 text-green-700 px-6 py-3 rounded-xl hover:bg-green-200 transition-colors border border-green-200"
        >
          Seed Data
        </button>
      </div>
    
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {[
        { label: 'Total Revenue', value: `रू ${stats.totalSales}`, icon: Wallet, color: 'bg-green-50 text-green-700' },
        { label: 'Total Orders', value: stats.totalOrders, icon: ShoppingCart, color: 'bg-blue-50 text-blue-700' },
        { label: 'Total Products', value: stats.totalProducts, icon: Package, color: 'bg-orange-50 text-orange-700' },
        { label: 'Active Users', value: stats.totalUsers, icon: Users, color: 'bg-purple-50 text-purple-700' }
      ].map((s) => (
        <div key={s.label} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm">
          <div className={`w-10 h-10 ${s.color} rounded-xl flex items-center justify-center mb-4`}>
             <s.icon className="w-5 h-5" />
          </div>
          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none mb-2">{s.label}</p>
          <p className="text-2xl font-black text-slate-900">{s.value}</p>
        </div>
      ))}
    </div>

    <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
      <h3 className="text-xl font-black mb-6 flex items-center gap-2 tracking-tight">
        <span className="w-2 h-6 bg-orange-500 rounded-full"></span>
        Recent Transactions
      </h3>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="text-slate-400 text-[10px] uppercase tracking-widest border-b border-slate-50">
              <th className="pb-4 font-black">Order ID</th>
              <th className="pb-4 font-black">Customer</th>
              <th className="pb-4 font-black">Amount</th>
              <th className="pb-4 font-black">Status</th>
            </tr>
          </thead>
          <tbody className="text-sm">
            {orders.slice(0, 5).map((order) => (
              <tr key={order.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors group">
                <td className="py-5 font-mono text-xs text-slate-500">#{order.id.slice(0, 10)}</td>
                <td className="py-5 font-bold text-slate-700">{order.userId.slice(0, 12)}...</td>
                <td className="py-5 font-black text-slate-900">रू {order.total}</td>
                <td className="py-5">
                  <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                    order.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {order.status}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  </motion.div>
  );
};

const ProductManagement = ({ products }: { products: Product[] }) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '',
    nameNe: '',
    price: 0,
    category: 'Fashion',
    description: '',
    descriptionNe: '',
    image: '',
    stock: 0
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await addDoc(collection(db, 'products'), newProduct);
      toast.success('Product added!');
      setShowAddModal(false);
    } catch (e: any) {
      handleFirestoreError(e, OperationType.WRITE, 'products');
    }
  };

  const handleDelete = async (id: string) => {
    if (window.confirm('Delete this product?')) {
      await deleteDoc(doc(db, 'products', id));
      toast.success('Deleted');
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="flex bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tight">Inventory Control</h2>
          <p className="text-slate-400 font-medium text-sm">Managing {products.length} live products</p>
        </div>
        <button 
          onClick={() => setShowAddModal(true)}
          className="bg-orange-500 text-white px-8 py-3 rounded-2xl font-bold flex items-center gap-2 hover:bg-orange-600 transition-all shadow-lg shadow-orange-100"
        >
          <Plus className="w-5 h-5" /> Add Product
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {products.map((p) => (
          <div key={p.id} className="bg-white flex items-center gap-4 p-5 border border-slate-100 rounded-3xl group hover:shadow-xl hover:border-orange-200 transition-all duration-300">
            <div className="w-20 h-20 bg-slate-50 rounded-2xl overflow-hidden shrink-0 group-hover:scale-105 transition-transform">
               <img src={p.image || 'https://via.placeholder.com/150'} alt={p.name} className="w-full h-full object-cover" />
            </div>
            <div className="flex-1">
              <h4 className="font-black text-slate-900 group-hover:text-red-600 transition-colors">{p.name}</h4>
              <p className="text-xs font-bold text-slate-400 uppercase tracking-widest mt-1">{p.category} • रू {p.price}</p>
            </div>
            <div className="flex flex-col gap-2">
              <button className="p-3 text-slate-300 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-all"><Edit className="w-5 h-5" /></button>
              <button onClick={() => handleDelete(p.id)} className="p-3 text-slate-300 hover:text-red-500 hover:bg-red-50 rounded-xl transition-all"><Trash2 className="w-5 h-5" /></button>
            </div>
          </div>
        ))}
      </div>

      {showAddModal && (
        <div className="fixed inset-0 z-[60] bg-slate-900/40 backdrop-blur-md flex items-center justify-center p-4">
          <motion.div 
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[3rem] p-10 max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl relative"
          >
            <div className="flex justify-between items-center mb-8">
              <h3 className="text-3xl font-black tracking-tight">New Creation</h3>
              <button onClick={() => setShowAddModal(false)} className="p-2 hover:bg-slate-50 rounded-full transition-colors"><XCircle className="text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreate} className="space-y-6">
               <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Name (En)</label>
                  <input placeholder="Ex: Pashmina Scarf" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium" onChange={v => setNewProduct({...newProduct, name: v.target.value})} required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Name (Ne)</label>
                  <input placeholder="Ex: पश्मिना पछ्यौरा" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium" onChange={v => setNewProduct({...newProduct, nameNe: v.target.value})} required />
                </div>
               </div>
               <div className="grid grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Price (रू)</label>
                  <input type="number" placeholder="0.00" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium" onChange={v => setNewProduct({...newProduct, price: Number(v.target.value)})} required />
                </div>
                <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Stock Level</label>
                  <input type="number" placeholder="0" className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium" onChange={v => setNewProduct({...newProduct, stock: Number(v.target.value)})} required />
                </div>
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Category</label>
                  <select className="w-full p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-bold" onChange={v => setNewProduct({...newProduct, category: v.target.value})} value={newProduct.category}>
                    {['Fashion', 'Electronics', 'Food', 'Hotels'].map(c => <option key={c} value={c}>{c}</option>)}
                  </select>
               </div>
               <div className="space-y-2">
                  <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">Image Reference</label>
                  <div className="relative">
                    <ImageIcon className="absolute left-4 top-4 text-slate-300 w-5 h-5 shadow-sm" />
                    <input placeholder="https://..." className="w-full pl-12 pr-6 p-4 bg-slate-50 border border-slate-100 rounded-2xl outline-none focus:ring-2 focus:ring-orange-500 font-medium" onChange={v => setNewProduct({...newProduct, image: v.target.value})} required />
                  </div>
               </div>
               <button type="submit" className="w-full bg-slate-900 text-white py-5 rounded-2xl font-black shadow-xl shadow-slate-200 hover:bg-orange-600 transition-all uppercase tracking-widest text-xs">
                 Initialize Product
               </button>
            </form>
          </motion.div>
        </div>
      )}
    </motion.div>
  );
};

const OrderManagement = ({ orders }: { orders: any[] }) => {
  const updateStatus = async (id: string, status: string) => {
    try {
      await updateDoc(doc(db, 'orders', id), { status });
      toast.success('Status updated');
    } catch (e: any) {
      handleFirestoreError(e, OperationType.UPDATE, `orders/${id}`);
    }
  };

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8">
      <div className="bg-white p-8 rounded-[2rem] border border-slate-100 shadow-sm">
        <h2 className="text-3xl font-black text-slate-900 tracking-tight mb-8">Fullfillment Hub</h2>
        <div className="grid grid-cols-1 gap-6">
          {orders.map((o) => (
            <div key={o.id} className="p-8 bg-slate-50 border border-slate-100 rounded-[2rem] hover:bg-white hover:shadow-xl transition-all duration-500 group">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                <div>
                  <div className="flex items-center gap-3 mb-2">
                     <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID: #{o.id.slice(0, 10)}</span>
                     <span className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${
                        o.status === 'delivered' ? 'bg-green-100 text-green-700' : 'bg-orange-100 text-orange-700'
                      }`}>
                        {o.status}
                      </span>
                  </div>
                  <p className="text-2xl font-black text-slate-900">रू {o.total}</p>
                </div>
                <div className="flex gap-3">
                  <button onClick={() => updateStatus(o.id, 'shipped')} className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-white border border-slate-200 text-slate-600 rounded-xl hover:border-blue-600 hover:text-blue-600 transition-all">Shipped</button>
                  <button onClick={() => updateStatus(o.id, 'delivered')} className="text-[10px] font-black uppercase tracking-widest px-6 py-3 bg-slate-900 text-white rounded-xl hover:bg-green-600 transition-all shadow-lg shadow-slate-100">Deliver</button>
                </div>
              </div>
              <div className="mt-6 pt-6 border-t border-slate-100 flex gap-6 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                <span>Method: {o.paymentMethod || 'COD'}</span>
                <span>items: {o.items?.length || 0} units</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </motion.div>
  );
};
