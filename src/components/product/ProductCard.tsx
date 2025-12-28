import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart } from 'lucide-react';
import { Product } from '@/types/product';
import { getStaggeredItem } from '@/lib/animations';
import { formatCurrency } from '@/utils/currency';
import { useWishlist } from '@/context/WishlistContext';
import { useInViewportCenter } from '@/hooks/useIntersectionObserver';
import { useIsMobile } from '@/hooks/useIsMobile';
import { cn } from '@/lib/utils';

interface ProductCardProps {
  product: Product;
  index?: number;
  onAddToCart?: (product: Product) => void;
}

export const ProductCard = ({ product, index = 0, onAddToCart }: ProductCardProps) => {
  const [currentImageIndex, setCurrentImageIndex] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  
  // Mobile auto-slideshow functionality
  const { elementRef, isIntersecting } = useInViewportCenter();
  const isMobile = useIsMobile();

  const isWishlisted = isInWishlist(product.id);

  const handleWishlistToggle = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation to product page
    e.stopPropagation();
    
    if (isWishlisted) {
      removeFromWishlist(product.id);
    } else {
      addToWishlist(product.id, product.name, product.price, product.images[0]);
    }
  };

  // Auto-slideshow logic for both hover (desktop) and viewport center (mobile)
  useEffect(() => {
    const shouldAutoSlide = (isMobile && isIntersecting) || (!isMobile && isHovering);
    
    if (shouldAutoSlide && product.images.length > 1) {
      intervalRef.current = setInterval(() => {
        setCurrentImageIndex((prev) => (prev + 1) % product.images.length);
      }, isMobile ? 2000 : 1500); // Slower on mobile for better UX
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      // Reset to first image when not auto-sliding
      if (!shouldAutoSlide) {
        setCurrentImageIndex(0);
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isHovering, isIntersecting, isMobile, product.images.length]);

  return (
    <motion.div
      {...getStaggeredItem(index)}
      ref={elementRef}
    >
      <Link 
        to={`/product/${product.id}`}
        className="group block"
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
      >
        {/* Image Container - Now navigates to product page */}
        <div 
          className="relative aspect-[3/4] overflow-hidden bg-cream mb-4 cursor-pointer"
        >
          {product.images.map((image, imgIndex) => (
            <img
              key={imgIndex}
              src={image}
              alt={`${product.name} - View ${imgIndex + 1}`}
              className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-700 ease-in-out ${
                imgIndex === currentImageIndex ? 'opacity-100' : 'opacity-0'
              }`}
            />
          ))}

          {/* Tags */}
          <div className="absolute top-3 left-3 flex flex-col gap-2">
            {product.isBestSeller && (
              <span className="tag-bestseller">Best Seller</span>
            )}
            {product.isNew && (
              <span className="tag-new">New</span>
            )}
          </div>

          {/* Wishlist Heart Button */}
          <button
            onClick={handleWishlistToggle}
            className={cn(
              "absolute top-3 right-3 p-2 rounded-full transition-all duration-200",
              "bg-white/80 hover:bg-white shadow-sm hover:shadow-md",
              "opacity-0 group-hover:opacity-100",
              isWishlisted && "opacity-100"
            )}
          >
            <Heart
              size={16}
              className={cn(
                "transition-colors",
                isWishlisted 
                  ? "fill-red-500 text-red-500" 
                  : "text-gray-600 hover:text-red-500"
              )}
            />
          </button>

          {/* Image Indicators - Show on hover (desktop) or when in viewport (mobile) */}
          {((isMobile && isIntersecting) || (!isMobile && isHovering)) && product.images.length > 1 && (
            <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5">
              {product.images.map((_, imgIndex) => (
                <span
                  key={imgIndex}
                  className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                    imgIndex === currentImageIndex
                      ? 'bg-foreground w-4'
                      : 'bg-foreground/40'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* Product Info */}
        <div className="space-y-2">
          <h3 className="font-serif text-base text-foreground group-hover:text-primary transition-colors">
            {product.name}
          </h3>
          <p className="text-sm text-muted-foreground">
            {formatCurrency(product.price)}
          </p>

          {/* Color Variants */}
          {product.colors.length > 0 && (
            <div className="flex items-center gap-1.5 pt-1">
              {product.colors.map((color, colorIndex) => (
                <span
                  key={colorIndex}
                  className="w-3 h-3 rounded-full border border-border"
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Fixed Add to Cart Button - Outside the Link to prevent navigation */}
      {onAddToCart && (
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            onAddToCart(product);
          }}
          className="w-full mt-3 py-2 px-4 bg-primary text-primary-foreground text-sm font-medium hover:bg-primary/90 transition-colors"
        >
          Add to Cart
        </button>
      )}
    </motion.div>
  );
};
