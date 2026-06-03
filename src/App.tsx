import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Hero from './components/Hero';
import WhyUs from './components/WhyUs';
import SpecialtiesSection from './components/SpecialtiesSection';
import StorySection from './components/StorySection';
import MenuSection from './components/MenuSection';
import GallerySection from './components/GallerySection';
import MapContactSection from './components/MapContactSection';
import CartDrawer from './components/CartDrawer';
import DishDetailModal from './components/DishDetailModal';
import MenuChatWidget from './components/MenuChatWidget';
import FloatingActionsFAB from './components/FloatingActionsFAB';
import AtmosphereVideo from './components/AtmosphereVideo';
import ThemeControlBar from './components/ThemeControlBar';
import WorkspaceHub from './components/WorkspaceHub';
import ReservationSection from './components/ReservationSection';
import ReviewsSection from './components/ReviewsSection';
import { MenuItem, CartItem } from './types';
import { ArrowUp, Instagram, Facebook, Globe, Star, MapPin, Sparkles, Phone, ArrowUpCircle } from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { useLanguage } from './context/LanguageContext';

export default function App() {
  const { t, language } = useLanguage();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [activeTab, setActiveTab ] = useState('home'); // Simple, clean state-based tab routing
  const [showScrollTop, setShowScrollTop] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [selectedDish, setSelectedDish] = useState<MenuItem | null>(null);

  // Scroll details for progress bar and Back-To-Top button inclusion
  useEffect(() => {
    const handleScroll = () => {
      setShowScrollTop(window.scrollY > 450);

      const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (totalHeight > 0) {
        setScrollProgress((window.scrollY / totalHeight) * 100);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleScrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Safe Add to Cart logic
  const handleAddToCart = (item: MenuItem, selectedOption?: string) => {
    setCartItems((prevItems) => {
      const existingIdx = prevItems.findIndex(
        (i) => i.menuItem.id === item.id && i.selectedOption === selectedOption
      );

      if (existingIdx !== -1) {
        const updated = [...prevItems];
        updated[existingIdx].quantity += 1;
        return updated;
      } else {
        return [
          ...prevItems,
          {
            id: `${item.id}-${selectedOption || 'default'}`,
            menuItem: item,
            quantity: 1,
            selectedOption,
          },
        ];
      }
    });

    setIsCartOpen(true);
  };

  const handleUpdateQuantity = (id: string, amount: number) => {
    setCartItems((prevItems) =>
      prevItems
        .map((item) => {
          if (item.id === id) {
            return { ...item, quantity: item.quantity + amount };
          }
          return item;
        })
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleUpdateNotes = (id: string, notes: string) => {
    setCartItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, notes } : item))
    );
  };

  const handleClearCart = () => {
    setCartItems([]);
  };

  const totalCartItemsCount = cartItems.reduce((acc, curr) => acc + curr.quantity, 0);

  return (
    <div className="relative min-h-screen bg-brand-dark flex flex-col justify-between selection:bg-brand-gold selection:text-brand-dark transition-colors duration-500">
      
      {/* 0. DYNAMIC READING PROGRESS BAR */}
      <div 
        className="fixed top-0 left-0 h-[3px] bg-brand-gold z-[120] transition-all duration-75"
        style={{ width: `${scrollProgress}%` }}
      />

      {/* 1. MAIN NAVIGATION HEADER */}
      <Header
        onOpenCart={() => setIsCartOpen(true)}
        cartCount={totalCartItemsCount}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* 2. ATMOSPHERE CONTROL CENTER (5 DESIGN ENVIRONMENTS ROTATING OR LOCKED) */}
      <ThemeControlBar />

      {/* 3. DYNAMIC PAGES VIEW GRID */}
      <main className="flex-1 w-full relative">
        <AnimatePresence mode="wait">
          
          {/* TAB: HOME / ACCUEIL */}
          {activeTab === 'home' && (
            <motion.div
              key="home-page"
              initial={{ opacity: 0, filter: 'blur(8px)', y: 15 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, filter: 'blur(8px)', y: -15 }}
              transition={{ duration: 0.4 }}
              className="space-y-0"
            >
              <Hero onScrollToElement={(id) => setActiveTab(id)} />
              <WhyUs />
              <SpecialtiesSection onAddToCart={handleAddToCart} onViewDish={setSelectedDish} />
              <ReviewsSection />
              <MapContactSection />
            </motion.div>
          )}

          {/* TAB: LE MENU CATALOG */}
          {activeTab === 'menu' && (
            <motion.div
              key="menu-page"
              initial={{ opacity: 0, filter: 'blur(8px)', scale: 0.98 }}
              animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              exit={{ opacity: 0, filter: 'blur(8px)', scale: 0.98 }}
              transition={{ duration: 0.4 }}
              className="space-y-0"
            >
              <MenuSection onAddToCart={handleAddToCart} onViewDish={setSelectedDish} />
              <GallerySection />
            </motion.div>
          )}

          {/* TAB: WORKSPACE SERVICE CENTRE */}
          {activeTab === 'workspace' && (
            <motion.div
              key="workspace-page"
              initial={{ opacity: 0, filter: 'blur(8px)', y: 20 }}
              animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
              exit={{ opacity: 0, filter: 'blur(8px)', y: -20 }}
              transition={{ duration: 0.4 }}
            >
              <WorkspaceHub />
            </motion.div>
          )}

          {/* TAB: TABLE RESERVATION GATEWAY */}
          {activeTab === 'reservation' && (
            <motion.div
              key="reservation-page"
              initial={{ opacity: 0, filter: 'blur(8px)', scale: 1.02 }}
              animate={{ opacity: 1, filter: 'blur(0px)', scale: 1 }}
              exit={{ opacity: 0, filter: 'blur(8px)', scale: 1.02 }}
              transition={{ duration: 0.4 }}
            >
              <ReservationSection />
            </motion.div>
          )}

          {/* TAB: HISTORY AND KITCHEN SECRETS */}
          {activeTab === 'history' && (
            <motion.div
              key="history-page"
              initial={{ opacity: 0, filter: 'blur(8px)', x: -20 }}
              animate={{ opacity: 1, filter: 'blur(0px)', x: 0 }}
              exit={{ opacity: 0, filter: 'blur(8px)', x: 20 }}
              transition={{ duration: 0.4 }}
              className="space-y-0"
            >
              <StorySection />
              <AtmosphereVideo />
            </motion.div>
          )}

        </AnimatePresence>
      </main>

      {/* 4. EXQUISITE CRAFT FOOTER */}
      <footer className="footer-theme bg-brand-dark border-t border-brand-gold/15 py-16 text-brand-beige relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-12 font-sans text-xs">
            
            {/* Column 1: Brand core */}
            <div className="space-y-4">
              <span className="font-serif text-xl font-bold tracking-widest text-brand-gold italic">
                THE FAMILY
              </span>
              <p className="text-[#F5E6C8]/60 leading-relaxed mt-3">
                {language === 'fr' 
                  ? "L’authenticité et la noblesse des saveurs thaïes traditionnelles, préparées avec dévotion au cœur du quartier historique de Phra Nakhon."
                  : "The true authenticity of traditional noble Thai flavors, prepared with devotion in the heart of Bangkok's historical Phra Nakhon."}
              </p>
              <div className="flex gap-3 pt-2">
                <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-all">
                  <Instagram size={14} />
                </a>
                <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-all">
                  <Facebook size={14} />
                </a>
                <a href="https://tiktok.com" target="_blank" rel="noopener noreferrer" className="p-2 bg-brand-gold/5 border border-brand-gold/20 text-brand-gold hover:bg-brand-gold hover:text-brand-dark rounded-full transition-all">
                  <Globe size={14} />
                </a>
              </div>
            </div>

            {/* Column 2: Details */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Nous Trouver' : 'Find Us'}
              </h4>
              <div className="space-y-3 block text-brand-beige/70">
                <p className="flex items-start gap-2 leading-relaxed">
                  <MapPin size={15} className="text-brand-gold shrink-0 mt-0.5" />
                  <span>1/6 Prachathipatai Road, Phra Nakhon, Bangkok, {language === 'fr' ? 'Thaïlande' : 'Thailand'}</span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone size={15} className="text-brand-gold" />
                  <a href="tel:+66958960395" className="hover:underline text-brand-gold font-mono font-bold">+66 95 896 0395</a>
                </p>
              </div>
            </div>

            {/* Column 3: Navigation shortcuts */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Navigation' : 'Explore'}
              </h4>
              <ul className="space-y-2 font-mono uppercase tracking-wider text-[10px] text-[#F5E6C8]/60">
                <li><button onClick={() => setActiveTab('home')} className="hover:text-brand-gold transition-colors cursor-pointer">{language === 'fr' ? 'Acceuil' : 'Home'}</button></li>
                <li><button onClick={() => setActiveTab('menu')} className="hover:text-brand-gold transition-colors cursor-pointer">{language === 'fr' ? 'Notre Carte complète' : 'Browse Dishes'}</button></li>
                <li><button onClick={() => setActiveTab('workspace')} className="hover:text-brand-gold transition-colors cursor-pointer">Workspace Hub</button></li>
                <li><button onClick={() => setActiveTab('reservation')} className="hover:text-brand-gold transition-colors font-bold text-brand-gold cursor-pointer">{language === 'fr' ? 'Réserver une table' : 'Book a Table'}</button></li>
              </ul>
            </div>

            {/* Column 4: Rated excellence */}
            <div className="space-y-4">
              <h4 className="font-serif font-bold text-sm tracking-wider uppercase text-brand-gold">
                {language === 'fr' ? 'Certification' : 'Excellence'}
              </h4>
              <div className="bg-brand-charcoal/80 border border-brand-gold/15 p-4 rounded-xl flex items-center gap-3">
                <Star size={24} className="fill-brand-gold text-brand-gold shrink-0" />
                <div>
                  <div className="flex items-center gap-1.5 font-bold">
                    <span className="text-sm">4.8 / 5.0</span>
                    <span className="text-[10px] text-zinc-500 font-normal">Trip Rating</span>
                  </div>
                  <p className="text-[9px] text-[#F5E6C8]/45 uppercase mt-0.5 tracking-wider font-mono">
                    {language === 'fr' ? 'Élu meilleur curry traditionnel de Bangkok.' : 'Selected best traditional Massaman Curry.'}
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Legal copyrights */}
          <div className="border-t border-brand-gold/15 mt-12 pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center text-[10px] font-mono text-[#F5E6C8]/40 uppercase tracking-widest">
            <p>© {new Date().getFullYear()} THE FAMILY BANGKOK. {language === 'fr' ? 'Tous droits réservés.' : 'All rights reserved.'}</p>
            <div className="flex gap-4">
              <a href="#" className="hover:text-brand-gold">{language === 'fr' ? 'Confidentialité' : 'Privacy'}</a>
              <span>•</span>
              <a href="#" className="hover:text-brand-gold">{language === 'fr' ? 'Conditions' : 'Terms'}</a>
            </div>
          </div>
        </div>
      </footer>

      {/* 5. SHOPPING CART DRAWER PANEL */}
      <AnimatePresence>
        {isCartOpen && (
          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQuantity={handleUpdateQuantity}
            onRemoveItem={handleRemoveItem}
            onUpdateNotes={handleUpdateNotes}
            onClearCart={handleClearCart}
          />
        )}
      </AnimatePresence>

      {/* 6. COMPANIONS AND FLOATING TRIGGERS (FAB & SMART AI HELPR) */}
      <FloatingActionsFAB />
      <MenuChatWidget />

      {/* 7. DISH Composition MODAL OVERLAY */}
      <AnimatePresence>
        {selectedDish && (
          <DishDetailModal
            isOpen={!!selectedDish}
            onClose={() => setSelectedDish(null)}
            dish={selectedDish}
            onAddToCart={handleAddToCart}
          />
        )}
      </AnimatePresence>

      {/* 8. BACK TO TOP DIGITAL TRIGGER */}
      <AnimatePresence>
        {showScrollTop && (
          <motion.button
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.8 }}
            onClick={handleScrollToTop}
            className="fixed bottom-6 right-6 z-[100] cursor-pointer bg-brand-gold text-brand-dark p-2.5 rounded-full shadow-2xl border border-brand-gold/30 hover:scale-105 transition-all outline-none"
            title={language === 'fr' ? 'Retour en haut' : 'Back to top'}
          >
            <ArrowUpCircle size={22} className="stroke-[2.5px]" />
          </motion.button>
        )}
      </AnimatePresence>

    </div>
  );
}
