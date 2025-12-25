import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Heart, Minus, Plus, Check } from 'lucide-react';
import { Layout } from '@/components/layout/Layout';
import { ProductService } from '@/services/productService';
import { Product } from '@/types/product';
import { cn } from '@/lib/utils';
import { useToast } from '@/hooks/use-toast';
import { useCart } from '@/context/CartContext';
import { useScrollToTop } from '@/hooks/useScrollToTop';
import { fadeInUp, fadeInLeft, fadeInRight } from '@/lib/animations';
import { formatCurrency } from '@/utils/currency';
import { useWishlist } from '@/context/WishlistContext';

interface CustomMeasurements {
  bust: string;
  waist: string;
  hip: string;
  shoulder: string;
  sleeve: string;
  length: string;
}

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);

  // Scroll to top when component mounts
  useScrollToTop();

  const handleBackNavigation = () => {
    // Check if there's a previous page in history
    if (window.history.length > 1) {
      navigate(-1);
    } else {
      // Fallback to shop page if no history
      navigate('/shop');
    }
  };

  useEffect(() => {
    if (id) {
      try {
        const foundProduct = ProductService.getProductById(id);
        setProduct(foundProduct || null);
      } catch (error) {
        console.error('Error loading product:', error);
        setProduct(null);
      } finally {
        setLoading(false);
      }
    }
  }, [id]);

  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [customMeasurements, setCustomMeasurements] = useState<CustomMeasurements>({
    bust: '',
    waist: '',
    hip: '',
    shoulder: '',
    sleeve: '',
    length: '',
  });

  const isWishlisted = product ? isInWishlist(product.id) : false;

  const handleWishlistToggle = () => {
    if (!product) return;
    
    if (isWishlisted) {
      removeFromWishlist(product.id);
      toast({
        title: 'Removed from wishlist',
        description: `${product.name} has been removed from your wishlist`,
      });
    } else {
      addToWishlist(product.id, product.name, product.price, product.images[0]);
      toast({
        title: 'Added to wishlist',
        description: `${product.name} has been added to your wishlist`,
      });
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="container mx-auto px-6 py-20 text-center">
          <p className="text-muted-foreground">Loading product...</p>
        </div>
      </Layout>
    );
  }

  if (!product) {
    return (
      <Layout>
        <div className="container mx-auto px-6 py-20 text-center">
          <h1 className="font-serif text-2xl mb-4">Product not found</h1>
          <button 
            onClick={handleBackNavigation}
            className="text-primary hover:underline"
          >
            Go back
          </button>
        </div>
      </Layout>
    );
  }

  const handleAddToCart = () => {
    // Only check for custom measurements since we removed standard sizes
    const allFilled = Object.values(customMeasurements).every((v) => v.trim() !== '');
    if (!allFilled) {
      toast({
        title: 'Complete your measurements',
        description: 'Please fill in all measurement fields for your custom fit',
      });
      return;
    }

    // Actually add the product to cart (always custom since no standard sizes)
    addToCart(
      product.id,
      product.name,
      product.images[selectedImage],
      product.price,
      undefined, // No standard size
      true, // Always custom
      customMeasurements,
      'product'
    );

    toast({
      title: 'Added to cart',
      description: `${product.name} has been added to your cart with custom measurements`,
    });
  };

  const handleMeasurementChange = (field: keyof CustomMeasurements, value: string) => {
    // Only allow numbers and decimals
    const sanitized = value.replace(/[^0-9.]/g, '');
    setCustomMeasurements((prev) => ({ ...prev, [field]: sanitized }));
  };

  return (
    <Layout>
      <div className="container mx-auto px-6 lg:px-12 py-8 lg:py-12">
        {/* Breadcrumb */}
        <motion.div
          {...fadeInUp}
          transition={{ ...fadeInUp.transition, duration: 0.5 }}
          className="mb-8"
        >
          <button
            onClick={handleBackNavigation}
            className="inline-flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors"
          >
            <ChevronLeft size={16} />
            Back
          </button>
        </motion.div>

        <div className="grid lg:grid-cols-2 gap-8 lg:gap-16">
          {/* Image Gallery */}
          <motion.div {...fadeInLeft}>
            {/* Main Image */}
            <div className="aspect-[3/4] overflow-hidden bg-cream mb-4">
              <img
                src={product.images[selectedImage]}
                alt={product.name}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Thumbnail Gallery */}
            <div className="flex gap-3">
              {product.images.map((image, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={cn(
                    'w-20 h-24 overflow-hidden border-2 transition-colors',
                    selectedImage === index
                      ? 'border-primary'
                      : 'border-transparent hover:border-border'
                  )}
                >
                  <img
                    src={image}
                    alt={`${product.name} view ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                </button>
              ))}
            </div>
          </motion.div>

          {/* Product Details */}
          <motion.div
            {...fadeInRight}
            transition={{ ...fadeInRight.transition, delay: 0.1 }}
            className="lg:py-4"
          >
            {/* Tags */}
            <div className="flex gap-2 mb-4">
              {product.isBestSeller && <span className="tag-bestseller">Best Seller</span>}
              {product.isNewArrival && <span className="tag-new">New</span>}
            </div>

            {/* Title & Price */}
            <div className="flex items-start justify-between mb-3">
              <h1 className="font-serif text-3xl lg:text-4xl text-foreground">
                {product.name}
              </h1>
              <button
                onClick={handleWishlistToggle}
                className={cn(
                  "p-2 rounded-full transition-all duration-200",
                  "hover:bg-secondary",
                  isWishlisted && "bg-red-50"
                )}
              >
                <Heart
                  size={24}
                  className={cn(
                    "transition-colors",
                    isWishlisted 
                      ? "fill-red-500 text-red-500" 
                      : "text-gray-600 hover:text-red-500"
                  )}
                />
              </button>
            </div>
            <p className="text-xl text-foreground mb-6">{formatCurrency(product.price)}</p>

            {/* Description */}
            <p className="text-muted-foreground leading-relaxed mb-8">
              {product.description}
            </p>

            {/* Fabric & Care */}
            <div className="grid grid-cols-2 gap-4 mb-8 py-6 border-y border-border">
              <div>
                <span className="text-xs tracking-wider uppercase text-taupe block mb-1">
                  Fabric
                </span>
                <span className="text-sm text-foreground">{product.fabric}</span>
              </div>
              <div>
                <span className="text-xs tracking-wider uppercase text-taupe block mb-1">
                  Delivery
                </span>
                <span className="text-sm text-foreground">{product.deliveryEstimate}</span>
              </div>
            </div>

            {/* Custom Measurements */}
            <div className="mb-8">
              <div className="flex items-center justify-between mb-4">
                <span className="text-sm font-medium text-foreground">Your Measurements</span>
                <button className="text-xs text-muted-foreground hover:text-foreground underline">
                  Measurement Guide
                </button>
              </div>

              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Enter your measurements in inches for a perfect custom fit.
                </p>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { key: 'bust', label: 'Bust', placeholder: 'e.g., 36' },
                    { key: 'waist', label: 'Waist', placeholder: 'e.g., 28' },
                    { key: 'hip', label: 'Hip', placeholder: 'e.g., 38' },
                    { key: 'shoulder', label: 'Shoulder Width', placeholder: 'e.g., 15' },
                    { key: 'sleeve', label: 'Sleeve Length', placeholder: 'e.g., 24' },
                    { key: 'length', label: 'Dress Length', placeholder: 'e.g., 45' },
                  ].map((field) => (
                    <div key={field.key}>
                      <label className="text-xs text-muted-foreground block mb-1.5">
                        {field.label}
                      </label>
                      <div className="relative">
                        <input
                          type="text"
                          value={customMeasurements[field.key as keyof CustomMeasurements]}
                          onChange={(e) =>
                            handleMeasurementChange(
                              field.key as keyof CustomMeasurements,
                              e.target.value
                            )
                          }
                          placeholder={field.placeholder}
                          className="w-full px-3 py-2.5 bg-background border border-border text-sm focus:outline-none focus:ring-1 focus:ring-primary"
                        />
                        <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                          in
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground italic">
                  All garments are made-to-measure for the perfect fit. Need help measuring? Check our measurement guide for tips.
                </p>
              </div>
            </div>

            {/* Quantity */}
            <div className="flex items-center gap-4 mb-8">
              <span className="text-sm font-medium text-foreground">Quantity</span>
              <div className="flex items-center border border-border">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="p-2.5 hover:bg-secondary transition-colors"
                >
                  <Minus size={16} />
                </button>
                <span className="w-12 text-center text-sm">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="p-2.5 hover:bg-secondary transition-colors"
                >
                  <Plus size={16} />
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex gap-3 mb-8">
              <button
                onClick={handleAddToCart}
                className="flex-1 py-4 bg-primary text-primary-foreground text-sm tracking-wider hover:bg-brown/90 transition-all duration-300"
              >
                Add to Cart
              </button>
              <button 
                onClick={handleWishlistToggle}
                className={cn(
                  "p-4 border border-border transition-all duration-200",
                  "hover:border-primary hover:text-primary",
                  isWishlisted && "border-red-500 bg-red-50"
                )}
              >
                <Heart 
                  size={20} 
                  className={cn(
                    "transition-colors",
                    isWishlisted 
                      ? "fill-red-500 text-red-500" 
                      : "text-gray-600 hover:text-red-500"
                  )}
                />
              </button>
            </div>

            {/* Trust Notes */}
            <div className="space-y-3 py-6 border-t border-border">
              {[
                { icon: Check, text: 'Made specially for you' },
                { icon: Check, text: 'Free shipping on orders over ₹250' },
                { icon: Check, text: 'Custom items are final sale' },
              ].map((item, index) => (
                <div key={index} className="flex items-center gap-3">
                  <item.icon size={16} className="text-taupe" />
                  <span className="text-sm text-muted-foreground">{item.text}</span>
                </div>
              ))}
            </div>

            {/* Care Instructions */}
            <details className="border-t border-border pt-6">
              <summary className="cursor-pointer text-sm font-medium text-foreground">
                Care Instructions
              </summary>
              <p className="mt-4 text-sm text-muted-foreground leading-relaxed">
                {product.careInstructions}
              </p>
            </details>
          </motion.div>
        </div>
      </div>
    </Layout>
  );
};

export default ProductDetail;
