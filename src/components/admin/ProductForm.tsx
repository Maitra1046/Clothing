import { useState, useEffect } from 'react';
import { Product, ProductFormData, Collection, CATEGORIES, SIZES, MATERIALS } from '@/types/product';
import { ProductService } from '@/services/productService';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { X, Upload, Plus, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ProductFormProps {
  product?: Product | null;
  collections: Collection[];
  onSave: () => void;
  onCancel: () => void;
}

export const ProductForm = ({ product, collections, onSave, onCancel }: ProductFormProps) => {
  const { toast } = useToast();
  const [formData, setFormData] = useState<ProductFormData>({
    name: '',
    price: 0,
    originalPrice: 0,
    description: '',
    category: 'Dresses',
    collection: '',
    sizes: [],
    colors: [],
    materials: [],
    care: [],
    features: [],
    isNew: false,
    isBestSeller: false,
    isOnSale: false,
    inStock: true,
    stockCount: 0
  });

  const [images, setImages] = useState<string[]>([]);
  const [newColor, setNewColor] = useState('');
  const [newCareInstruction, setNewCareInstruction] = useState('');
  const [newFeature, setNewFeature] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (product) {
      setFormData({
        name: product.name,
        price: product.price,
        originalPrice: product.originalPrice || 0,
        description: product.description,
        category: product.category,
        collection: product.collection,
        sizes: product.sizes,
        colors: product.colors,
        materials: product.materials,
        care: product.care,
        features: product.features,
        isNew: product.isNew || false,
        isBestSeller: product.isBestSeller || false,
        isOnSale: product.isOnSale || false,
        inStock: product.inStock,
        stockCount: product.stockCount
      });
      setImages(product.images);
    }
  }, [product]);

  const handleInputChange = (field: keyof ProductFormData, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  const handleArrayAdd = (field: 'sizes' | 'colors' | 'materials' | 'care' | 'features', value: string) => {
    if (value && !formData[field].includes(value)) {
      setFormData(prev => ({
        ...prev,
        [field]: [...prev[field], value]
      }));
    }
  };

  const handleArrayRemove = (field: 'sizes' | 'colors' | 'materials' | 'care' | 'features', value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: prev[field].filter(item => item !== value)
    }));
  };

  const handleImageAdd = (url: string) => {
    if (url && !images.includes(url)) {
      setImages(prev => [...prev, url]);
      // Clear any image-related errors
      if (errors.images) {
        setErrors(prev => ({ ...prev, images: '' }));
      }
    }
  };

  const handleImageRemove = (index: number) => {
    setImages(prev => prev.filter((_, i) => i !== index));
  };

  const handleImageReorder = (fromIndex: number, toIndex: number) => {
    setImages(prev => {
      const newImages = [...prev];
      const [removed] = newImages.splice(fromIndex, 1);
      newImages.splice(toIndex, 0, removed);
      return newImages;
    });
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    const files = Array.from(e.dataTransfer.files);
    const imageFiles = files.filter(file => file.type.startsWith('image/'));
    
    imageFiles.forEach(file => {
      if (file.size > 10 * 1024 * 1024) { // 10MB limit
        alert(`File ${file.name} is too large. Maximum size is 10MB.`);
        return;
      }
      
      const reader = new FileReader();
      reader.onload = (event) => {
        const result = event.target?.result as string;
        if (result) {
          handleImageAdd(result);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    if (!formData.name.trim()) newErrors.name = 'Product name is required';
    if (formData.price <= 0) newErrors.price = 'Price must be greater than 0';
    if (!formData.description.trim()) newErrors.description = 'Description is required';
    if (!formData.collection) newErrors.collection = 'Collection is required';
    if (images.length === 0) newErrors.images = 'At least one image is required';
    if (formData.stockCount < 0) newErrors.stockCount = 'Stock count cannot be negative';
    if (formData.sizes.length === 0) newErrors.sizes = 'At least one size must be selected';
    if (formData.colors.length === 0) newErrors.colors = 'At least one color must be added';
    if (formData.materials.length === 0) newErrors.materials = 'At least one material must be selected';

    // Additional validations
    if (formData.originalPrice > 0 && formData.originalPrice <= formData.price) {
      newErrors.originalPrice = 'Original price must be higher than current price';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      if (product) {
        ProductService.updateProduct(product.id, formData, images);
        toast({
          title: 'Product Updated',
          description: `${formData.name} has been updated successfully.`,
        });
      } else {
        const newProduct = ProductService.createProduct(formData, images);
        toast({
          title: 'Product Created',
          description: `${formData.name} has been created successfully.`,
        });
      }
      onSave();
    } catch (error) {
      console.error('Error saving product:', error);
      toast({
        title: 'Error',
        description: 'Failed to save product. Please try again.',
        variant: 'destructive',
      });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <Tabs defaultValue="basic" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="basic">Basic Info</TabsTrigger>
          <TabsTrigger value="images">Images</TabsTrigger>
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="inventory">Inventory</TabsTrigger>
        </TabsList>

        <TabsContent value="basic" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Product Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
                placeholder="Enter product name"
              />
              {errors.name && <p className="text-sm text-red-500">{errors.name}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <Select value={formData.category} onValueChange={(value) => handleInputChange('category', value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {CATEGORIES.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="collection">Collection *</Label>
              <Select value={formData.collection} onValueChange={(value) => handleInputChange('collection', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select collection" />
                </SelectTrigger>
                <SelectContent>
                  {collections.map(collection => (
                    <SelectItem key={collection.id} value={collection.id}>
                      {collection.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.collection && <p className="text-sm text-red-500">{errors.collection}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="price">Price *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                value={formData.price}
                onChange={(e) => handleInputChange('price', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              {errors.price && <p className="text-sm text-red-500">{errors.price}</p>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="originalPrice">Original Price (if on sale)</Label>
              <Input
                id="originalPrice"
                type="number"
                step="0.01"
                value={formData.originalPrice}
                onChange={(e) => handleInputChange('originalPrice', parseFloat(e.target.value) || 0)}
                placeholder="0.00"
              />
              {errors.originalPrice && <p className="text-sm text-red-500">{errors.originalPrice}</p>}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description *</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => handleInputChange('description', e.target.value)}
              placeholder="Enter product description"
              rows={4}
            />
            {errors.description && <p className="text-sm text-red-500">{errors.description}</p>}
          </div>

          <div className="flex flex-wrap gap-4">
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isNew"
                checked={formData.isNew}
                onCheckedChange={(checked) => handleInputChange('isNew', checked)}
              />
              <Label htmlFor="isNew">New Product</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isBestSeller"
                checked={formData.isBestSeller}
                onCheckedChange={(checked) => handleInputChange('isBestSeller', checked)}
              />
              <Label htmlFor="isBestSeller">Best Seller</Label>
            </div>
            <div className="flex items-center space-x-2">
              <Checkbox
                id="isOnSale"
                checked={formData.isOnSale}
                onCheckedChange={(checked) => handleInputChange('isOnSale', checked)}
              />
              <Label htmlFor="isOnSale">On Sale</Label>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="images" className="space-y-4">
          <div className="space-y-4">
            {/* File Upload */}
            <div className="space-y-2">
              <Label>Upload Images</Label>
              <div 
                className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 transition-colors hover:border-primary/50"
                onDragOver={handleDragOver}
                onDrop={handleDrop}
              >
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  onChange={(e) => {
                    const files = Array.from(e.target.files || []);
                    files.forEach(file => {
                      if (file.size > 10 * 1024 * 1024) { // 10MB limit
                        alert(`File ${file.name} is too large. Maximum size is 10MB.`);
                        return;
                      }
                      
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        const result = event.target?.result as string;
                        if (result) {
                          handleImageAdd(result);
                        }
                      };
                      reader.readAsDataURL(file);
                    });
                    // Clear the input
                    e.target.value = '';
                  }}
                  className="hidden"
                  id="image-upload"
                />
                <label
                  htmlFor="image-upload"
                  className="cursor-pointer flex flex-col items-center justify-center space-y-2"
                >
                  <Upload className="h-8 w-8 text-muted-foreground" />
                  <div className="text-center">
                    <p className="text-sm font-medium">Click to upload or drag & drop images</p>
                    <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 10MB each</p>
                  </div>
                </label>
              </div>
            </div>

            {/* URL Input (Alternative) */}
            <div className="space-y-2">
              <Label>Or Add Image URL</Label>
              <div className="flex items-center gap-2">
                <Input
                  placeholder="Enter image URL"
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      const input = e.target as HTMLInputElement;
                      if (input.value.trim()) {
                        handleImageAdd(input.value.trim());
                        input.value = '';
                      }
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    const input = document.querySelector('input[placeholder="Enter image URL"]') as HTMLInputElement;
                    if (input.value.trim()) {
                      handleImageAdd(input.value.trim());
                      input.value = '';
                    }
                  }}
                >
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              <div className="text-xs text-muted-foreground">
                <p>Sample URLs for testing:</p>
                <div className="flex flex-wrap gap-2 mt-1">
                  {[
                    'https://images.unsplash.com/photo-1515372039744-b8f02a3ae446?w=400',
                    'https://images.unsplash.com/photo-1539008835657-9e8e9680c956?w=400',
                    'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?w=400'
                  ].map((url, index) => (
                    <button
                      key={index}
                      type="button"
                      onClick={() => handleImageAdd(url)}
                      className="text-xs text-primary hover:underline"
                    >
                      Sample {index + 1}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {errors.images && <p className="text-sm text-red-500">{errors.images}</p>}

            {/* Image Preview Grid */}
            {images.length > 0 ? (
              <div className="space-y-2">
                <Label>Product Images ({images.length})</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                  {images.map((image, index) => (
                    <div key={index} className="relative group">
                      <div className="aspect-square overflow-hidden rounded-lg border bg-muted">
                        <img
                          src={image}
                          alt={`Product image ${index + 1}`}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.src = '/placeholder.svg';
                          }}
                        />
                      </div>
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity h-6 w-6 p-0"
                        onClick={() => handleImageRemove(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                      {index === 0 && (
                        <Badge className="absolute bottom-2 left-2 text-xs">Primary</Badge>
                      )}
                      <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-1 rounded">
                        {index + 1}
                      </div>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-muted-foreground">
                  Drag images to reorder. The first image will be used as the primary product image.
                </p>
              </div>
            ) : (
              <div className="border-2 border-dashed border-muted-foreground/25 rounded-lg p-8 text-center">
                <Upload className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
                <p className="text-muted-foreground mb-2">No images added yet</p>
                <p className="text-sm text-muted-foreground">Upload images or add URLs to get started</p>
              </div>
            )}
          </div>
        </TabsContent>

        <TabsContent value="details" className="space-y-4">
          {/* Sizes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Available Sizes</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {SIZES.map(size => (
                  <Button
                    key={size}
                    type="button"
                    variant={formData.sizes.includes(size) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      if (formData.sizes.includes(size)) {
                        handleArrayRemove('sizes', size);
                      } else {
                        handleArrayAdd('sizes', size);
                      }
                    }}
                  >
                    {size}
                  </Button>
                ))}
              </div>
              {errors.sizes && <p className="text-sm text-red-500">{errors.sizes}</p>}
            </CardContent>
          </Card>

          {/* Colors */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Available Colors</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Add color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleArrayAdd('colors', newColor);
                      setNewColor('');
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    handleArrayAdd('colors', newColor);
                    setNewColor('');
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                {formData.colors.map(color => (
                  <Badge key={color} variant="secondary" className="flex items-center gap-1">
                    {color}
                    <X
                      className="h-3 w-3 cursor-pointer"
                      onClick={() => handleArrayRemove('colors', color)}
                    />
                  </Badge>
                ))}
              </div>
              {errors.colors && <p className="text-sm text-red-500">{errors.colors}</p>}
            </CardContent>
          </Card>

          {/* Materials */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Materials</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {MATERIALS.map(material => (
                  <Button
                    key={material}
                    type="button"
                    variant={formData.materials.includes(material) ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => {
                      if (formData.materials.includes(material)) {
                        handleArrayRemove('materials', material);
                      } else {
                        handleArrayAdd('materials', material);
                      }
                    }}
                  >
                    {material}
                  </Button>
                ))}
              </div>
              {errors.materials && <p className="text-sm text-red-500">{errors.materials}</p>}
            </CardContent>
          </Card>

          {/* Care Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Care Instructions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Add care instruction"
                  value={newCareInstruction}
                  onChange={(e) => setNewCareInstruction(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleArrayAdd('care', newCareInstruction);
                      setNewCareInstruction('');
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    handleArrayAdd('care', newCareInstruction);
                    setNewCareInstruction('');
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {formData.care.map(instruction => (
                  <div key={instruction} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span>{instruction}</span>
                    <X
                      className="h-4 w-4 cursor-pointer"
                      onClick={() => handleArrayRemove('care', instruction)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Features */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Features</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex gap-2 mb-4">
                <Input
                  placeholder="Add feature"
                  value={newFeature}
                  onChange={(e) => setNewFeature(e.target.value)}
                  onKeyPress={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      handleArrayAdd('features', newFeature);
                      setNewFeature('');
                    }
                  }}
                />
                <Button
                  type="button"
                  onClick={() => {
                    handleArrayAdd('features', newFeature);
                    setNewFeature('');
                  }}
                >
                  Add
                </Button>
              </div>
              <div className="space-y-2">
                {formData.features.map(feature => (
                  <div key={feature} className="flex items-center justify-between p-2 bg-muted rounded">
                    <span>{feature}</span>
                    <X
                      className="h-4 w-4 cursor-pointer"
                      onClick={() => handleArrayRemove('features', feature)}
                    />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="inventory" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="stockCount">Stock Count *</Label>
              <Input
                id="stockCount"
                type="number"
                value={formData.stockCount}
                onChange={(e) => handleInputChange('stockCount', parseInt(e.target.value) || 0)}
                placeholder="0"
              />
              {errors.stockCount && <p className="text-sm text-red-500">{errors.stockCount}</p>}
            </div>

            <div className="flex items-center space-x-2">
              <Checkbox
                id="inStock"
                checked={formData.inStock}
                onCheckedChange={(checked) => handleInputChange('inStock', checked)}
              />
              <Label htmlFor="inStock">In Stock</Label>
            </div>
          </div>
        </TabsContent>
      </Tabs>

      <div className="flex justify-end gap-2 pt-4 border-t">
        <Button type="button" variant="outline" onClick={onCancel}>
          Cancel
        </Button>
        <Button type="submit">
          {product ? 'Update Product' : 'Create Product'}
        </Button>
      </div>
    </form>
  );
};