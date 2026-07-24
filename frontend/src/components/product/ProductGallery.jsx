import { useState } from 'react';

export default function ProductGallery({ images = [], name }) {
  const [activeIndex, setActiveIndex] = useState(0);
  const safeImages = images.length > 0 ? images : ['https://placehold.co/800x800?text=Shine+House'];

  return (
    <div>
      <div className="relative aspect-square rounded-xl overflow-hidden bg-surface-container-low mb-unit-md">
        <img
          src={safeImages[activeIndex]}
          alt={name}
          className="w-full h-full object-cover animate-fadeIn"
          key={activeIndex}
        />
      </div>
      {safeImages.length > 1 && (
        <div className="flex gap-unit-sm overflow-x-auto scrollbar-none">
          {safeImages.map((img, idx) => (
            <button
              key={idx}
              onClick={() => setActiveIndex(idx)}
              className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                idx === activeIndex ? 'border-primary' : 'border-transparent opacity-70 hover:opacity-100'
              }`}
            >
              <img src={img} alt={`${name} ${idx + 1}`} className="w-full h-full object-cover" />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
