// Luxury fashion brand scroll animation variants inspired by YSL
// These provide smooth, refined animations for premium feel

export const fadeInUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number] // Custom cubic-bezier for luxury feel
  }
};

export const fadeInDown = {
  initial: { opacity: 0, y: -40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

export const fadeInLeft = {
  initial: { opacity: 0, x: -50 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

export const fadeInRight = {
  initial: { opacity: 0, x: 50 },
  whileInView: { opacity: 1, x: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  whileInView: { opacity: 1, scale: 1 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

export const scaleInWithFade = {
  initial: { opacity: 0, scale: 0.9, y: 20 },
  whileInView: { opacity: 1, scale: 1, y: 0 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.9, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

// Staggered grid item animation
export const getStaggeredItem = (index: number) => ({
  initial: { opacity: 0, y: 50, scale: 0.95 },
  whileInView: { opacity: 1, y: 0, scale: 1 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 0.7, 
    delay: index * 0.1,
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
});

// Smooth fade only
export const fadeIn = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: '-100px' },
  transition: { 
    duration: 1, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

// Parallax-like effect for images
export const parallaxFade = {
  initial: { opacity: 0, y: 60 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-150px' },
  transition: { 
    duration: 1, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

// Text reveal animation
export const textReveal = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-50px' },
  transition: { 
    duration: 0.8, 
    ease: [0.25, 0.1, 0.25, 1] as [number, number, number, number]
  }
};

