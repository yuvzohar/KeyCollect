
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';

interface Property {
  id: string;
  image: string | null;
  [key: string]: any;
}

interface PropertySlideshowProps {
  properties: Property[];
}

const PLACEHOLDER_IMAGE = "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&q=80&w=1200"; // Beautiful house

export function PropertySlideshow({ properties }: PropertySlideshowProps) {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  
  // Extract all valid images from properties
  const validImages = properties
    .map(p => p.image)
    .filter((img): img is string => img !== null && img !== undefined && img !== '');

  const displayImages = validImages.length > 0 ? validImages : [PLACEHOLDER_IMAGE];

  useEffect(() => {
    if (displayImages.length <= 1) return;

    const interval = setInterval(() => {
      setCurrentImageIndex((prevIndex) => {
        // If we have multiple images, pick a new random index that's different from the current one
        // to ensure it feels "random" as per request
        if (displayImages.length > 1) {
          let nextIndex = Math.floor(Math.random() * displayImages.length);
          while (nextIndex === prevIndex) {
            nextIndex = Math.floor(Math.random() * displayImages.length);
          }
          return nextIndex;
        }
        return (prevIndex + 1) % displayImages.length;
      });
    }, 5000);

    return () => clearInterval(interval);
  }, [displayImages.length]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.img
          key={displayImages[currentImageIndex]}
          src={displayImages[currentImageIndex]}
          initial={{ x: '100%' }}
          animate={{ x: 0 }}
          exit={{ x: '-100%' }}
          transition={{ duration: 1.2, ease: [0.4, 0, 0.2, 1] }}
          className="absolute inset-0 w-full h-full object-cover"
          alt="Property Slideshow"
          referrerPolicy="no-referrer"
        />
      </AnimatePresence>
    </div>
  );
}
