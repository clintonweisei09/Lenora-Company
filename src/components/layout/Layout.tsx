import { type ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Navbar } from './Navbar';
import { Footer } from './Footer';
import { BackToTop } from './BackToTop';
import { WhatsAppButton } from './WhatsAppButton';
import { ScrollToTopOnNav } from './ScrollToTopOnNav';

export function Layout({ children }: { children: ReactNode }) {
  const location = useLocation();

  return (
    <div className="flex min-h-[100dvh] flex-col overflow-x-clip">
      <ScrollToTopOnNav />
      <Navbar />
      <motion.main
        key={location.pathname}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.25, ease: 'easeOut' }}
        className="flex-1 min-w-0"
      >
        {children}
      </motion.main>
      <Footer />
      <BackToTop />
      <WhatsAppButton />
    </div>
  );
}
