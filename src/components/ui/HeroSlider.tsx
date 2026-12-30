import { useEffect, useState, useCallback, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Building2, HardHat, Route, Home } from 'lucide-react';

interface Slide {
  image: string;
  title: string;
  subtitle: string;
  category: string;
  icon: typeof Building2;
  link: string;
  linkLabel: string;
  secondaryLabel: string;
  secondaryLink: string;
}

const SLIDES: Slide[] = [
  {
    image: 'https://images.pexels.com/photos/38210393/pexels-photo-38210393.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Lenora Company',
    subtitle: 'Building & Road Contractor — delivering modern houses, highways, cabro paving, and civil infrastructure built to last.',
    category: 'Building & Road Contractor',
    icon: Building2,
    link: '/projects',
    linkLabel: 'View Our Projects',
    secondaryLabel: 'Our Services',
    secondaryLink: '/services',
  },
  {
    image: 'https://images.pexels.com/photos/4390530/pexels-photo-4390530.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Roads & Civil Infrastructure',
    subtitle: 'From asphalt paving to drainage and earthworks, our civil engineering division builds the roads and infrastructure that connect communities.',
    category: 'Road Construction',
    icon: Route,
    link: '/services',
    linkLabel: 'Explore Services',
    secondaryLabel: 'See Projects',
    secondaryLink: '/projects',
  },
  {
    image: 'https://images.pexels.com/photos/4509089/pexels-photo-4509089.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Cabro Paving & Walkways',
    subtitle: 'Our paving crews lay precision cabro driveways, walkways, and compounds — durable, attractive, and built to withstand the elements.',
    category: 'Cabro Installation',
    icon: HardHat,
    link: '/gallery',
    linkLabel: 'View Gallery',
    secondaryLabel: 'Our Services',
    secondaryLink: '/services',
  },
  {
    image: 'https://images.pexels.com/photos/8134821/pexels-photo-8134821.jpeg?auto=compress&cs=tinysrgb&w=1920',
    title: 'Homes & Properties for Sale',
    subtitle: 'We also build and sell premium villas, townhouses, and apartments — each complete with cabro-paved compounds and landscaped gardens. Browse available homes today.',
    category: 'Real Estate & Property',
    icon: Home,
    link: '/properties',
    linkLabel: 'Browse Properties',
    secondaryLabel: 'Schedule a Viewing',
    secondaryLink: '/contact',
  },
];

const SLIDE_DURATION = 6000;

export function HeroSlider() {
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const next = useCallback(() => setCurrent((c) => (c + 1) % SLIDES.length), []);
  const prev = useCallback(() => setCurrent((c) => (c - 1 + SLIDES.length) % SLIDES.length), []);

  useEffect(() => {
    if (paused) return;
    timerRef.current = setTimeout(next, SLIDE_DURATION);
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [current, paused, next]);

  const slide = SLIDES[current];

  return (
    <section
      className="relative flex min-h-[82svh] sm:min-h-screen items-center overflow-hidden"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      {/* Background images with crossfade */}
      <div className="absolute inset-0">
        <AnimatePresence mode="popLayout">
          <motion.div
            key={current}
            initial={{ opacity: 0, scale: 1.08 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.02 }}
            transition={{ duration: 1.2, ease: 'easeOut' }}
            className="absolute inset-0"
          >
            <img src={slide.image} alt={slide.category} className="h-full w-full object-cover" />
          </motion.div>
        </AnimatePresence>
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/90 via-navy-950/70 to-navy-950/30" />
        <div className="absolute inset-0 bg-grid opacity-15" />
        {/* Subtle digital architectural skyline building effect */}
        <svg
          aria-hidden="true"
          viewBox="0 0 1200 180"
          preserveAspectRatio="none"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-28 sm:h-40 w-full opacity-20"
          fill="none"
        >
          <rect x="30" y="95" width="48" height="85" className="fill-gold-400/50 animate-building-rise" style={{ animationDelay: '0ms' }} />
          <rect x="92" y="55" width="60" height="125" className="fill-white/40 animate-building-rise" style={{ animationDelay: '100ms' }} />
          <rect x="166" y="110" width="42" height="70" className="fill-gold-400/35 animate-building-rise" style={{ animationDelay: '180ms' }} />
          <rect x="225" y="75" width="70" height="105" className="fill-white/30 animate-building-rise" style={{ animationDelay: '260ms' }} />
          <rect x="860" y="88" width="64" height="92" className="fill-white/30 animate-building-rise" style={{ animationDelay: '150ms' }} />
          <rect x="938" y="38" width="76" height="142" className="fill-gold-400/45 animate-building-rise" style={{ animationDelay: '240ms' }} />
          <rect x="1030" y="70" width="54" height="110" className="fill-white/35 animate-building-rise" style={{ animationDelay: '320ms' }} />
          <rect x="1098" y="102" width="68" height="78" className="fill-gold-400/35 animate-building-rise" style={{ animationDelay: '380ms' }} />
          <line x1="0" y1="178" x2="1200" y2="178" stroke="currentColor" strokeWidth="3" className="text-gold-400/70" />
        </svg>
      </div>

      {/* Content */}
      <div className="container-px mx-auto max-w-7xl relative z-10 pt-24 pb-40 sm:pb-36">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/12 px-3.5 py-1.5 text-xs sm:text-sm font-medium text-gold-300 backdrop-blur-sm">
              <span className="inline-flex items-end gap-0.5 h-3.5" aria-hidden="true">
                <span className="w-1 h-2 rounded-sm bg-gold-300 animate-building-rise" style={{ animationDelay: '0ms' }} />
                <span className="w-1 h-3.5 rounded-sm bg-gold-400 animate-building-rise" style={{ animationDelay: '100ms' }} />
                <span className="w-1 h-2.5 rounded-sm bg-white/90 animate-building-rise" style={{ animationDelay: '200ms' }} />
              </span>
              {slide.category}
            </span>
            <h1 className="mt-5 sm:mt-6 font-display text-3xl sm:text-5xl lg:text-7xl font-semibold leading-[1.1] text-white text-balance">
              {slide.title}
            </h1>
            <p className="mt-4 sm:mt-6 max-w-2xl text-base sm:text-xl text-white/80 leading-relaxed">
              {slide.subtitle}
            </p>
            <div className="mt-7 sm:mt-9 flex flex-col sm:flex-row gap-3 sm:gap-4">
              <Link to={slide.link} className="btn-primary group w-full sm:w-auto">
                {slide.linkLabel}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to={slide.secondaryLink} className="btn-secondary group w-full sm:w-auto">
                {slide.secondaryLabel}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide controls */}
      <div className="absolute bottom-20 sm:bottom-24 left-1/2 -translate-x-1/2 z-20 flex items-center gap-3 sm:gap-4">
        <button
          onClick={prev}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 backdrop-blur-sm hover:bg-white/15 hover:text-white transition-colors"
          aria-label="Previous slide"
        >
          <ChevronLeft size={20} />
        </button>

        <div className="flex items-center gap-2">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              onClick={() => setCurrent(i)}
              className="group relative"
              aria-label={`Go to slide ${i + 1}`}
            >
              <span
                className={`block h-1.5 rounded-full transition-all duration-500 ${
                  i === current ? 'w-10 bg-gold-400' : 'w-2.5 bg-white/30 group-hover:bg-white/50'
                }`}
              />
            </button>
          ))}
        </div>

        <button
          onClick={next}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-white/5 text-white/80 backdrop-blur-sm hover:bg-white/15 hover:text-white transition-colors"
          aria-label="Next slide"
        >
          <ChevronRight size={20} />
        </button>
      </div>
    </section>
  );
}
