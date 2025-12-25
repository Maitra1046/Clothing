import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
// Using brand photo from photos folder for hero section
import heroImage from '../../../photos/420147818_1474157560108988_2637396117499757950_n.jpg';

export const HeroSection = () => {
  return (
    <section className="relative h-[70vh] sm:h-[80vh] lg:h-[85vh] min-h-[500px] sm:min-h-[600px] max-h-[900px] overflow-hidden">
      {/* Background Image */}
      <div className="absolute inset-0">
        <img
          src={heroImage}
          alt="BEENAS Spring Summer Collection - Elegant woman in flowing dress"
          className="w-full h-full object-cover object-center"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-background/70 via-background/40 to-transparent sm:from-background/60 sm:via-background/30" />
      </div>

      {/* Content */}
      <div className="relative h-full container mx-auto container-padding flex items-center">
        <div className="max-w-lg lg:max-w-xl">
          <motion.span
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="inline-block text-xs sm:text-sm tracking-[0.2em] sm:tracking-[0.3em] uppercase text-taupe mb-3 sm:mb-4"
          >
            Spring / Summer Collection
          </motion.span>

          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.4 }}
            className="font-serif text-display-large text-foreground leading-[1.1] mb-4 sm:mb-6"
          >
            Effortless
            <br />
            Elegance
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-body-large text-muted-foreground leading-relaxed mb-6 sm:mb-8 max-w-md"
          >
            Discover modern silhouettes crafted from premium fabrics. 
            Designed to move with you, made to last forever.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.8 }}
            className="flex flex-col sm:flex-row gap-3 sm:gap-4"
          >
            <Link
              to="/shop?filter=new"
              className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-3.5 bg-primary text-primary-foreground text-sm tracking-wider hover:bg-brown/90 transition-all duration-300"
            >
              Shop New Arrivals
            </Link>
            <Link
              to="/shop"
              className="inline-flex items-center justify-center px-6 sm:px-8 py-3 sm:py-3.5 border border-foreground text-foreground text-sm tracking-wider hover:bg-foreground hover:text-background transition-all duration-300"
            >
              View Lookbook
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Scroll Indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6, delay: 1.2 }}
        className="absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 hidden sm:block"
      >
        <div className="w-px h-8 sm:h-12 bg-gradient-to-b from-foreground/60 to-transparent" />
      </motion.div>
    </section>
  );
};
