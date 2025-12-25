import { Product, ProductFormData, Collection } from '@/types/product';
import { products as initialProducts, LegacyProduct } from '@/data/products';

// Convert legacy products to new format
const convertLegacyProduct = (legacy: LegacyProduct): Product => ({
  id: legacy.id,
  name: legacy.name,
  price: legacy.price,
  description: legacy.description,
  images: legacy.images,
  category: legacy.category,
  collection: legacy.category.toLowerCase(), // Use category as initial collection
  sizes: ['XS', 'S', 'M', 'L', 'XL'], // Default sizes
  colors: legacy.colors,
  materials: [legacy.fabric],
  care: [legacy.careInstructions],
  features: ['Premium quality', 'Handcrafted'],
  isNew: legacy.isNewArrival || false,
  isBestSeller: legacy.isBestSeller || false,
  isOnSale: false,
  inStock: true,
  stockCount: Math.floor(Math.random() * 50) + 10,
  createdAt: new Date(),
  updatedAt: new Date()
});

export class ProductService {
  private static readonly STORAGE_KEY = 'beenas_products';
  private static readonly COLLECTIONS_STORAGE_KEY = 'beenas_collections';
  private static products: Product[] = [];
  private static collections: Collection[] = [];

  // Initialize products and collections from localStorage or default data
  static {
    this.loadProducts();
    this.loadCollections();
  }

  private static loadProducts(): void {
    try {
      const stored = localStorage.getItem(this.STORAGE_KEY);
      if (stored) {
        const parsedProducts = JSON.parse(stored);
        // Convert date strings back to Date objects
        this.products = parsedProducts.map((p: any) => ({
          ...p,
          createdAt: new Date(p.createdAt),
          updatedAt: new Date(p.updatedAt)
        }));
      } else {
        // Initialize with legacy products if no stored data
        this.products = initialProducts.map(convertLegacyProduct);
        this.saveProducts();
      }
    } catch (error) {
      console.error('Error loading products from localStorage:', error);
      // Fallback to legacy products
      this.products = initialProducts.map(convertLegacyProduct);
      this.saveProducts();
    }
  }

  private static saveProducts(): void {
    try {
      localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.products));
    } catch (error) {
      console.error('Error saving products to localStorage:', error);
    }
  }

  private static loadCollections(): void {
    try {
      const stored = localStorage.getItem(this.COLLECTIONS_STORAGE_KEY);
      if (stored) {
        const parsedCollections = JSON.parse(stored);
        // Convert date strings back to Date objects
        this.collections = parsedCollections.map((c: any) => ({
          ...c,
          createdAt: new Date(c.createdAt),
          updatedAt: new Date(c.updatedAt)
        }));
      } else {
        // Initialize with default collections if no stored data
        this.collections = [
          {
            id: 'spring-2024',
            name: 'Spring 2024',
            description: 'Fresh and vibrant pieces for the new season',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'summer-elegance',
            name: 'Summer Elegance',
            description: 'Sophisticated summer styles',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'autumn-classics',
            name: 'Autumn Classics',
            description: 'Timeless pieces for fall',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'winter-luxury',
            name: 'Winter Luxury',
            description: 'Luxurious winter collection',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'dresses',
            name: 'Dresses',
            description: 'Elegant dresses for every occasion',
            createdAt: new Date(),
            updatedAt: new Date()
          },
          {
            id: 'tops',
            name: 'Tops',
            description: 'Stylish tops and blouses',
            createdAt: new Date(),
            updatedAt: new Date()
          }
        ];
        this.saveCollections();
      }
    } catch (error) {
      console.error('Error loading collections from localStorage:', error);
      // Fallback to default collections
      this.collections = [
        {
          id: 'spring-2024',
          name: 'Spring 2024',
          description: 'Fresh and vibrant pieces for the new season',
          createdAt: new Date(),
          updatedAt: new Date()
        }
      ];
      this.saveCollections();
    }
  }

  private static saveCollections(): void {
    try {
      localStorage.setItem(this.COLLECTIONS_STORAGE_KEY, JSON.stringify(this.collections));
    } catch (error) {
      console.error('Error saving collections to localStorage:', error);
    }
  }

  // Product Management
  static getAllProducts(): Product[] {
    return [...this.products];
  }

  static getProductById(id: string): Product | undefined {
    return this.products.find(p => p.id === id);
  }

  static getProductsByCollection(collectionId: string): Product[] {
    return this.products.filter(p => p.collection === collectionId);
  }

  static getProductsByCategory(category: string): Product[] {
    return this.products.filter(p => p.category === category);
  }

  static createProduct(data: ProductFormData, images: string[]): Product {
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      ...data,
      images,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.products.push(newProduct);
    this.saveProducts();
    return newProduct;
  }

  static updateProduct(id: string, data: Partial<ProductFormData>, images?: string[]): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;

    this.products[index] = {
      ...this.products[index],
      ...data,
      ...(images && { images }),
      updatedAt: new Date()
    };

    this.saveProducts();
    return true;
  }

  static deleteProduct(id: string): boolean {
    const index = this.products.findIndex(p => p.id === id);
    if (index === -1) return false;

    this.products.splice(index, 1);
    this.saveProducts();
    return true;
  }

  static moveProductToCollection(productId: string, collectionId: string): boolean {
    const product = this.products.find(p => p.id === productId);
    if (!product) return false;

    product.collection = collectionId;
    product.updatedAt = new Date();
    this.saveProducts();
    return true;
  }

  static duplicateProduct(id: string): Product | null {
    const original = this.products.find(p => p.id === id);
    if (!original) return null;

    const duplicate: Product = {
      ...original,
      id: `prod-${Date.now()}`,
      name: `${original.name} (Copy)`,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.products.push(duplicate);
    this.saveProducts();
    return duplicate;
  }

  // Collection Management
  static getAllCollections(): Collection[] {
    return [...this.collections];
  }

  static getCollectionById(id: string): Collection | undefined {
    return this.collections.find(c => c.id === id);
  }

  static createCollection(name: string, description: string, image?: string): Collection {
    const newCollection: Collection = {
      id: `col-${Date.now()}`,
      name,
      description,
      image,
      createdAt: new Date(),
      updatedAt: new Date()
    };

    this.collections.push(newCollection);
    this.saveCollections();
    return newCollection;
  }

  static updateCollection(id: string, name: string, description: string, image?: string): boolean {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return false;

    this.collections[index] = {
      ...this.collections[index],
      name,
      description,
      ...(image && { image }),
      updatedAt: new Date()
    };

    this.saveCollections();
    return true;
  }

  static deleteCollection(id: string): boolean {
    const index = this.collections.findIndex(c => c.id === id);
    if (index === -1) return false;

    // Move all products from this collection to 'Uncategorized'
    this.products.forEach(product => {
      if (product.collection === id) {
        product.collection = 'uncategorized';
        product.updatedAt = new Date();
      }
    });

    this.collections.splice(index, 1);
    this.saveProducts(); // Save products since we updated them
    this.saveCollections();
    return true;
  }

  // Bulk Operations
  static bulkUpdateProducts(productIds: string[], updates: Partial<ProductFormData>): number {
    let updatedCount = 0;
    
    productIds.forEach(id => {
      const index = this.products.findIndex(p => p.id === id);
      if (index !== -1) {
        this.products[index] = {
          ...this.products[index],
          ...updates,
          updatedAt: new Date()
        };
        updatedCount++;
      }
    });

    if (updatedCount > 0) {
      this.saveProducts();
    }
    return updatedCount;
  }

  static bulkMoveToCollection(productIds: string[], collectionId: string): number {
    let movedCount = 0;
    
    productIds.forEach(id => {
      if (this.moveProductToCollection(id, collectionId)) {
        movedCount++;
      }
    });

    return movedCount;
  }

  static bulkDelete(productIds: string[]): number {
    let deletedCount = 0;
    
    productIds.forEach(id => {
      if (this.deleteProduct(id)) {
        deletedCount++;
      }
    });

    return deletedCount;
  }

  // Search and Filter
  static searchProducts(query: string): Product[] {
    const lowercaseQuery = query.toLowerCase();
    return this.products.filter(product =>
      product.name.toLowerCase().includes(lowercaseQuery) ||
      product.description.toLowerCase().includes(lowercaseQuery) ||
      product.category.toLowerCase().includes(lowercaseQuery) ||
      product.collection.toLowerCase().includes(lowercaseQuery) ||
      product.materials.some(material => material.toLowerCase().includes(lowercaseQuery))
    );
  }

  static filterProducts(filters: {
    category?: string;
    collection?: string;
    inStock?: boolean;
    isNew?: boolean;
    isBestSeller?: boolean;
    isOnSale?: boolean;
    priceRange?: { min: number; max: number };
  }): Product[] {
    return this.products.filter(product => {
      if (filters.category && product.category !== filters.category) return false;
      if (filters.collection && product.collection !== filters.collection) return false;
      if (filters.inStock !== undefined && product.inStock !== filters.inStock) return false;
      if (filters.isNew !== undefined && product.isNew !== filters.isNew) return false;
      if (filters.isBestSeller !== undefined && product.isBestSeller !== filters.isBestSeller) return false;
      if (filters.isOnSale !== undefined && product.isOnSale !== filters.isOnSale) return false;
      if (filters.priceRange) {
        if (product.price < filters.priceRange.min || product.price > filters.priceRange.max) return false;
      }
      return true;
    });
  }

  // Statistics
  static getProductStats() {
    const total = this.products.length;
    const inStock = this.products.filter(p => p.inStock).length;
    const outOfStock = total - inStock;
    const newProducts = this.products.filter(p => p.isNew).length;
    const bestSellers = this.products.filter(p => p.isBestSeller).length;
    const onSale = this.products.filter(p => p.isOnSale).length;

    const categoryBreakdown = this.products.reduce((acc, product) => {
      acc[product.category] = (acc[product.category] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    const collectionBreakdown = this.products.reduce((acc, product) => {
      acc[product.collection] = (acc[product.collection] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      inStock,
      outOfStock,
      newProducts,
      bestSellers,
      onSale,
      categoryBreakdown,
      collectionBreakdown
    };
  }

  // Utility method to reset to original legacy products (for testing)
  static resetToLegacyProducts(): void {
    this.products = initialProducts.map(convertLegacyProduct);
    this.saveProducts();
  }

  // Utility method to clear all products
  static clearAllProducts(): void {
    this.products = [];
    this.saveProducts();
  }
}