'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { Upload, X, Plus, Trash2 } from 'lucide-react';

interface Category {
  _id: string;
  name: string;
}

interface Variant {
  label: string;
  price: string;
}

export function FoodForm({ onFoodAdded }: { onFoodAdded?: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    category: '',
    price: '',
    description: '',
    image: '',
  });
  const [variants, setVariants] = useState<Variant[]>([]);
  const [newVariant, setNewVariant] = useState<Variant>({ label: '', price: '' });
  const [useVariants, setUseVariants] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const [categories, setCategories] = useState<Category[]>([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await fetch('/api/categories', { cache: 'no-store' });
        if (!response.ok) throw new Error('Failed to fetch categories');
        const data = await response.json();
        setCategories(data.data || []);
      } catch (error) {
        console.error('Error fetching categories:', error);
        toast({
          title: 'Error',
          description: 'Failed to load categories',
          variant: 'destructive',
        });
      } finally {
        setCategoriesLoading(false);
      }
    };

    fetchCategories();

    if (typeof window !== 'undefined') {
      const bc = new BroadcastChannel('category-updates');
      bcRef.current = bc;
      bc.onmessage = (event) => {
        if (event.data.type === 'refresh') {
          fetchCategories();
        }
      };

      return () => {
        bc.close();
      };
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleCategoryChange = (value: string) => {
    setFormData((prev) => ({
      ...prev,
      category: value,
    }));
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    setUploading(true);
    try {
      const formDataUpload = new FormData();
      formDataUpload.append('file', file);

      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formDataUpload,
      });

      const data = await response.json();

      if (!response.ok) {
        const errorMsg = data.error || 'Failed to upload image';
        throw new Error(errorMsg);
      }

      const imageUrl = data.secure_url;

      setFormData((prev) => ({
        ...prev,
        image: imageUrl,
      }));
      setImagePreview(imageUrl);

      toast({
        title: 'Success',
        description: 'Image uploaded successfully',
      });
    } catch (error: any) {
      console.error('Error uploading image:', error);
      toast({
        title: 'Upload Error',
        description: error.message || 'Failed to upload image',
        variant: 'destructive',
      });
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveImage = () => {
    setFormData((prev) => ({
      ...prev,
      image: '',
    }));
    setImagePreview('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleAddVariant = () => {
    if (!newVariant.label.trim() || !newVariant.price.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please fill in both label and price for the variant',
        variant: 'destructive',
      });
      return;
    }

    if (isNaN(parseFloat(newVariant.price))) {
      toast({
        title: 'Validation Error',
        description: 'Price must be a valid number',
        variant: 'destructive',
      });
      return;
    }

    setVariants([...variants, newVariant]);
    setNewVariant({ label: '', price: '' });
  };

  const handleRemoveVariant = (index: number) => {
    setVariants(variants.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name || !formData.category) {
        toast({
          title: 'Validation Error',
          description: 'Please fill in name and category',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      if (useVariants) {
        if (variants.length === 0) {
          toast({
            title: 'Validation Error',
            description: 'Please add at least one variant',
            variant: 'destructive',
          });
          setLoading(false);
          return;
        }
      } else {
        if (!formData.price) {
          toast({
            title: 'Validation Error',
            description: 'Please fill in price',
            variant: 'destructive',
          });
          setLoading(false);
          return;
        }

        if (isNaN(parseFloat(formData.price))) {
          toast({
            title: 'Validation Error',
            description: 'Price must be a valid number',
            variant: 'destructive',
          });
          setLoading(false);
          return;
        }
      }

      const payload: any = {
        name: formData.name.trim(),
        category: formData.category.toLowerCase(),
        description: formData.description.trim(),
        image: formData.image.trim(),
        preparationTime: 30,
        spicy: false,
        vegetarian: false,
      };

      if (useVariants) {
        payload.variants = variants.map(v => ({
          label: v.label.trim(),
          price: parseFloat(v.price),
        }));
      } else {
        payload.price = parseFloat(formData.price);
      }

      console.log('Submitting food item:', payload);

      const response = await fetch('/api/food', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();
      console.log('Response:', data);

      if (!response.ok) {
        if (data.errors && Array.isArray(data.errors)) {
          throw new Error(data.errors.join(', '));
        }
        throw new Error(data.message || 'Failed to add food item');
      }

      toast({
        title: 'Success',
        description: 'Food item added successfully',
      });

      setFormData({
        name: '',
        category: '',
        price: '',
        description: '',
        image: '',
      });
      setImagePreview('');
      setVariants([]);
      setNewVariant({ label: '', price: '' });
      setUseVariants(false);

      onFoodAdded?.();
    } catch (error: any) {
      console.error('Error adding food item:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to add food item',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="p-4 sticky top-0 sm:top-6 mx-auto max-w-full shadow-md rounded-2xl border-0 bg-white overflow-hidden">
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-bold text-gray-900 mb-1.5">
            Food Name *
          </label>
          <input
            type="text"
            name="name"
            value={formData.name}
            onChange={handleChange}
            placeholder="Enter food name"
            className="w-full px-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-900 mb-1.5">
            Category *
          </label>
          <Select value={formData.category} onValueChange={handleCategoryChange} disabled={loading || categoriesLoading || categories.length === 0}>
            <SelectTrigger className="w-full text-sm h-10 border-2 border-gray-200 rounded-lg bg-white font-semibold">
              <SelectValue placeholder={categoriesLoading ? "Loading categories..." : "Select category"} />
            </SelectTrigger>
            <SelectContent className="rounded-xl border-2 border-gray-200 shadow-lg">
              {categories.map((cat) => (
                <SelectItem key={cat._id} value={cat.name} className="font-semibold">
                  {cat.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div>
          <div className="flex items-center gap-2 mb-2">
            <input
              type="checkbox"
              id="useVariants"
              checked={useVariants}
              onChange={(e) => setUseVariants(e.target.checked)}
              className="w-4 h-4 rounded border-gray-300 text-[#7d853a]"
              disabled={loading}
            />
            <label htmlFor="useVariants" className="text-xs font-bold text-gray-900">
              Use size/quantity options instead of single price
            </label>
          </div>

          {!useVariants ? (
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1.5">
                Price *
              </label>
              <div className="flex items-center gap-2">
                <span className="text-gray-700 font-bold">₹</span>
                <input
                  type="number"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  placeholder="0"
                  step="1"
                  min="0"
                  className="flex-1 px-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
                  disabled={loading}
                />
              </div>
            </div>
          ) : (
            <div className="space-y-2 border-2 border-gray-200 rounded-lg p-3 bg-gray-50">
              <label className="block text-xs font-bold text-gray-900">
                Size/Options *
              </label>
              
              {variants.length > 0 && (
                <div className="space-y-1.5 mb-2 max-h-32 overflow-y-auto">
                  {variants.map((variant, index) => (
                    <div key={index} className="flex items-center justify-between bg-white p-2 rounded border border-gray-200 text-xs">
                      <span className="font-medium text-gray-800">
                        {variant.label} - ₹{variant.price}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveVariant(index)}
                        className="text-red-500 hover:text-red-700 transition-colors p-1"
                        disabled={loading}
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              <div className="flex gap-2 items-end flex-wrap">
                <input
                  type="text"
                  placeholder="e.g., Small, Medium, Large"
                  value={newVariant.label}
                  onChange={(e) => setNewVariant({...newVariant, label: e.target.value})}
                  className="flex-1 min-w-32 px-2 py-1.5 text-xs border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400 font-medium"
                  disabled={loading}
                />
                <div className="flex items-center gap-1 flex-shrink-0">
                  <span className="text-gray-700 font-bold text-xs">₹</span>
                  <input
                    type="number"
                    placeholder="Price"
                    value={newVariant.price}
                    onChange={(e) => setNewVariant({...newVariant, price: e.target.value})}
                    className="w-16 px-2 py-1.5 text-xs border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400 font-medium"
                    step="1"
                    min="0"
                    disabled={loading}
                  />
                </div>
                <button
                  type="button"
                  onClick={handleAddVariant}
                  className="px-2.5 py-1.5 text-xs bg-[#7d853a] hover:bg-[#6b7230] text-white rounded-lg font-semibold transition-colors flex items-center gap-1 disabled:opacity-50 flex-shrink-0"
                  disabled={loading}
                >
                  <Plus className="h-3 w-3" />
                  Add
                </button>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-900 mb-1.5">
            Description
          </label>
          <textarea
            name="description"
            value={formData.description}
            onChange={handleChange}
            placeholder="Enter food description"
            rows={2}
            className="w-full px-3 py-2.5 text-sm border-2 border-gray-200 rounded-lg bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 resize-none font-medium"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-900 mb-1.5">
            Food Image
          </label>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleImageUpload}
            className="hidden"
            disabled={uploading || loading}
          />
          {!formData.image ? (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={uploading || loading}
              className="w-full px-3 py-3 text-xs border-2 border-dashed border-gray-300 rounded-lg bg-white focus:outline-none hover:border-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-gray-600 font-semibold"
            >
              <Upload className="h-4 w-4" />
              {uploading ? 'Uploading...' : 'Click to upload image'}
            </button>
          ) : null}
          <p className="text-[10px] text-gray-500 mt-1 font-medium">
            {uploading ? 'Uploading image...' : 'Upload image files up to 5MB'}
          </p>
        </div>

        {formData.image && (
          <div>
            <p className="text-xs font-bold text-gray-900 mb-1.5">Preview</p>
            <div className="relative rounded-lg overflow-hidden border-2 border-gray-200">
              <img
                src={formData.image}
                alt="Preview"
                className="w-full h-32 object-cover"
              />
              <button
                type="button"
                onClick={handleRemoveImage}
                disabled={uploading || loading}
                className="absolute top-2 right-2 bg-red-600 hover:bg-red-600 text-white rounded-full p-1 transition-colors disabled:opacity-50 shadow-md"
              >
                <X className="h-3 w-3" />
              </button>
            </div>
            <p className="text-[10px] text-gray-500 mt-1 font-medium">
              ✓ Image uploaded successfully
            </p>
          </div>
        )}

        <Button
          type="submit"
          className="w-full h-10 text-sm font-bold text-white shadow-md rounded-lg transition-all"
          style={{ backgroundColor: '#7d853a' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
          disabled={loading}
        >
          {loading ? 'Adding...' : 'Add Food Item'}
        </Button>
      </form>
    </Card>
  );
}
