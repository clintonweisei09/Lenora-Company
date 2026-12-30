import { MessageCircle } from 'lucide-react';
import { useSiteSettings } from '@/hooks/useSiteSettings';

export function WhatsAppButton() {
  const { settings } = useSiteSettings();
  const digits = (settings.whatsapp || '').replace(/[^0-9]/g, '');
  if (!digits) return null;

  return (
    <a
      href={`https://wa.me/${digits}?text=Hello%20${encodeURIComponent(settings.company_name || 'Lenora')}%2C%20I'd%20like%20to%20enquire%20about%20a%20project.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-4 left-4 sm:bottom-6 sm:left-6 z-40 flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-green-600/30 transition-all duration-300 hover:scale-110"
    >
      <MessageCircle size={24} />
    </a>
  );
}
