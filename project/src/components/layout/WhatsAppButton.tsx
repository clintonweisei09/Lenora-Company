import { MessageCircle } from 'lucide-react';
import { SITE } from '@/lib/constants';

export function WhatsAppButton() {
  return (
    <a
      href={`https://wa.me/${SITE.whatsapp}?text=Hello%20Lenora%2C%20I'd%20like%20to%20enquire%20about%20a%20project.`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-6 left-6 z-40 flex h-12 w-12 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-green-600/30 transition-all duration-300 hover:scale-110"
    >
      <MessageCircle size={24} />
    </a>
  );
}
