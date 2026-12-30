const WHATSAPP_NUMBER = '94742056697';
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
  'Hello ZEYLANRO! I would like to ask about traveling in Sri Lanka.'
)}`;

/**
 * Site-wide Floating WhatsApp Icon (Bottom-Right Corner).
 * Crisp standalone WhatsApp speech-bubble emblem with solid white border
 * and soft drop shadow — no surrounding circle, identical across all backgrounds.
 */
export function FloatingWhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with ZEYLANRO Travels on WhatsApp"
      className="fixed bottom-5 right-5 z-50 block size-14 drop-shadow-[0_6px_14px_rgba(0,0,0,0.28)] transition-transform duration-200 hover:scale-105 active:scale-95 sm:bottom-6 sm:right-6 sm:size-15"
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="size-full"
      >
        {/* Solid White Outer Speech Bubble */}
        <path
          d="M32.02 4C16.58 4 4.02 16.55 4.02 31.98c0 4.94 1.29 9.76 3.74 14.01L4 60l14.34-3.76a27.86 27.86 0 0 0 13.68 3.59h.01C47.46 59.83 60 47.28 60 31.85 60 24.4 57.1 17.4 51.83 12.14 46.57 6.89 39.56 4 32.02 4Z"
          fill="#FFFFFF"
        />
        {/* Vibrant WhatsApp Green Inner Bubble */}
        <path
          d="M32.02 8.72c-12.84 0-23.28 10.44-23.28 23.26 0 4.44 1.26 8.77 3.64 12.51l.57.89-2.42 8.83 9.05-2.37.86.51a23.16 23.16 0 0 0 11.58 3.12h.01c12.83 0 23.27-10.44 23.27-23.27 0-6.21-2.42-12.05-6.82-16.45-4.4-4.4-10.25-6.83-16.46-6.83Z"
          fill="#25D366"
        />
        {/* Crisp White Phone Handset */}
        <path
          d="M25.03 20.16c-.52-1.16-1.07-1.18-1.57-1.2-.41-.02-.87-.02-1.34-.02-.47 0-1.22.18-1.86.87-.64.7-2.44 2.38-2.44 5.81 0 3.43 2.5 6.75 2.85 7.21.35.47 4.83 7.73 11.92 10.53 5.89 2.32 7.09 1.86 8.37 1.74 1.28-.12 4.13-1.69 4.71-3.31.58-1.63.58-3.02.41-3.31-.17-.29-.64-.47-1.34-.81-.7-.35-4.13-2.04-4.77-2.27-.64-.23-1.1-.35-1.57.35-.47.7-1.8 2.27-2.21 2.73-.41.47-.81.52-1.51.17-.7-.35-2.94-1.09-5.61-3.46-2.07-1.85-3.47-4.13-3.88-4.83-.41-.7-.04-1.08.31-1.42.31-.31.7-.81 1.05-1.22.35-.41.47-.7.7-1.16.23-.47.12-.87-.06-1.22-.17-.35-1.53-3.8-2.15-5.17Z"
          fill="#FFFFFF"
        />
      </svg>
    </a>
  );
}
