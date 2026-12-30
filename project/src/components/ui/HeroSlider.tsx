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
    title: 'Building Excellence, From Ground Up',
    subtitle: 'Lenora is a full-service construction company — delivering houses, roads, cabro paving, and civil infrastructure built to last.',
    category: 'Construction & Civil Engineering',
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
      className="relative flex min-h-screen items-center overflow-hidden"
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
        <div className="absolute inset-0 bg-grid opacity-10" />
      </div>

      {/* Content */}
      <div className="container-px mx-auto max-w-7xl relative z-10 pt-24 pb-28">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            transition={{ duration: 0.6, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/30 bg-gold-400/10 px-4 py-1.5 text-sm font-medium text-gold-300 backdrop-blur-sm">
              <slide.icon size={15} />
              {slide.category}
            </span>
            <h1 className="mt-6 font-display text-4xl sm:text-5xl lg:text-7xl font-semibold leading-[1.08] text-white text-balance">
              {slide.title}
            </h1>
            <p className="mt-6 max-w-2xl text-lg sm:text-xl text-white/80 leading-relaxed">
              {slide.subtitle}
            </p>
            <div className="mt-9 flex flex-col sm:flex-row gap-4">
              <Link to={slide.link} className="btn-primary group">
                {slide.linkLabel}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
              <Link to={slide.secondaryLink} className="btn-secondary group">
                {slide.secondaryLabel}
                <ArrowRight size={18} className="transition-transform group-hover:translate-x-1" />
              </Link>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Slide controls */}
      <div className="absolute bottom-10 left-1/2 -translate-x-1/2 z-20 flex items-center gap-4">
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
