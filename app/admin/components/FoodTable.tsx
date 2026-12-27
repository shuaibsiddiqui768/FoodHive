'use client';

import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Edit2, Trash2, Upload, X } from 'lucide-react';
import { toast } from '@/hooks/use-toast';

const LOAD_STEP = 8; // number of items to show per page

interface Category {
  _id: string;
  name: string;
}

interface Variant {
  label: string;
  price: number;
}

interface FoodItem {
  _id: string;
  name: string;
  category: string;
  price?: number;
  variants?: Variant[];
  description: string;
  image: string;
  spicy: boolean;
  vegetarian: boolean;
  available: boolean;
  preparationTime: number;
}

interface EditFormData {
  name: string;
  category: string;
  price: string;
  variants: Array<{ label: string; price: string }>;
  description: string;
  image: string;
  spicy: boolean;
  vegetarian: boolean;
  available: boolean;
}

const defaultEditForm: EditFormData = {
  name: '',
  category: '',
  price: '',
  variants: [],
  description: '',
  image: '',
  spicy: false,
  vegetarian: false,
  available: true,
};

export function FoodTable({ refreshTrigger }: { refreshTrigger?: number }) {
  const [foodItems, setFoodItems] = useState<FoodItem[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodItem | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({ ...defaultEditForm });
  const [editLoading, setEditLoading] = useState(false);
  const [editUploading, setEditUploading] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);
  const [visibleCount, setVisibleCount] = useState<number>(LOAD_STEP);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const bcRef = useRef<BroadcastChannel | null>(null);

  const fetchCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await fetch('/api/categories', { cache: 'no-store' });
      if (!response.ok) throw new Error('Failed to fetch categories');
      const data = await response.json();
      setCategories(data.data || []);
    } catch (error) {
      console.error('Error fetching categories:', error);
    } finally {
      setCategoriesLoading(false);
    }
  };

  const fetchFoodItems = async () => {
    try {
      setLoading(true);
      console.log('Fetching food items...');
      
      const response = await fetch('/api/food', {
        cache: 'no-store' as RequestCache,
      });
      
      console.log('Response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Server responded with ${response.status}: ${errorText}`);
      }
      
      const data = await response.json();
      console.log('Food items data:', data);

      if (data.success) {
        setFoodItems(data.data);
        setVisibleCount(LOAD_STEP);
      } else {
        throw new Error(data.message || 'Failed to load food items');
      }
    } catch (error: any) {
      console.error('Error fetching food items:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to load food items',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFoodItems();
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
  }, [refreshTrigger]);

  const handleEditDialogChange = (open: boolean) => {
    setEditOpen(open);
    if (!open) {
      setEditingItem(null);
      setEditFormData({ ...defaultEditForm });
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleEditInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleEditCheckboxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleEditCategoryChange = (value: string) => {
    setEditFormData((prev) => ({
      ...prev,
      category: value,
    }));
  };

  const handleEditImageUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast({
        title: 'Invalid File',
        description: 'Please upload an image file',
        variant: 'destructive',
      });
      return;
    }

    setEditUploading(true);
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

      setEditFormData((prev) => ({
        ...prev,
        image: imageUrl,
      }));

      toast({
        title: 'Success',
        description: 'Image uploaded successfully',
      });
    } catch (error: any) {
      toast({
        title: 'Upload Error',
        description: error.message || 'Failed to upload image',
        variant: 'destructive',
      });
    } finally {
      setEditUploading(false);
    }
  };

  const handleEditRemoveImage = () => {
    setEditFormData((prev) => ({
      ...prev,
      image: '',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleEditSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingItem) {
      return;
    }

    setEditLoading(true);

    try {
      if (!editFormData.name || !editFormData.category) {
        toast({
          title: 'Validation Error',
          description: 'Please fill in name and category',
          variant: 'destructive',
        });
        setEditLoading(false);
        return;
      }

      let parsedPrice: number | undefined;
      if (editFormData.price) {
        parsedPrice = parseFloat(editFormData.price);
        if (Number.isNaN(parsedPrice)) {
          toast({
            title: 'Validation Error',
            description: 'Price must be a valid number',
            variant: 'destructive',
          });
          setEditLoading(false);
          return;
        }
      }

      const payload: any = {
        name: editFormData.name.trim(),
        category: editFormData.category.toLowerCase(),
        description: editFormData.description.trim(),
        image: editFormData.image.trim(),
        spicy: editFormData.spicy,
        vegetarian: editFormData.vegetarian,
        available: editFormData.available,
        preparationTime: editingItem.preparationTime,
      };

      if (editFormData.variants && editFormData.variants.length > 0) {
        payload.variants = editFormData.variants.map((v) => {
          const variantPrice = parseFloat(v.price);
          if (Number.isNaN(variantPrice)) {
            throw new Error('All variant prices must be valid numbers');
          }
          return {
            label: v.label.trim(),
            price: variantPrice,
          };
        });
      } else {
        payload.price = parsedPrice;
      }

      const response = await fetch(`/api/food/${editingItem._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || 'Failed to update food item');
      }

      toast({
        title: 'Success',
        description: 'Food item updated successfully',
      });

      setFoodItems((prev) =>
        prev.map((item) => (item._id === editingItem._id ? data.data : item))
      );

      handleEditDialogChange(false);

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('food-menu-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update food item',
        variant: 'destructive',
      });
    } finally {
      setEditLoading(false);
    }
  };

  const handleEdit = (item: FoodItem) => {
    setEditingItem(item);
    setEditFormData({
      name: item.name,
      category: item.category,
      price: (item.price || 0).toString(),
      variants: (item.variants || []).map((v) => ({
        label: v.label,
        price: v.price.toString(),
      })),
      description: item.description || '',
      image: item.image || '',
      spicy: item.spicy,
      vegetarian: item.vegetarian,
      available: item.available,
    });
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
    setEditOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this item?')) {
      return;
    }

    setDeleting(id);
    try {
      console.log(`Deleting food item with ID: ${id}`);
      
      const response = await fetch(`/api/food/${id}`, {
        method: 'DELETE',
        cache: 'no-store' as RequestCache,
      });

      console.log('Delete response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Error response:', errorText);
        throw new Error(`Server responded with ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('Delete response data:', data);

      if (!data.success) {
        throw new Error(data.message || 'Failed to delete food item');
      }

      toast({
        title: 'Success',
        description: 'Food item deleted successfully',
      });

      const newList = foodItems.filter((item) => item._id !== id);
      setFoodItems(newList);
      setVisibleCount((prev) => Math.min(prev, Math.max(LOAD_STEP, newList.length)));

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('food-menu-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }
    } catch (error: any) {
      console.error('Error deleting food item:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete food item',
        variant: 'destructive',
      });
    } finally {
      setDeleting(null);
    }
  };

  const handleToggleAvailability = async (item: FoodItem) => {
    setTogglingId(item._id);
    try {
      const response = await fetch(`/api/food/${item._id}`, {
        method: 'PATCH',
        cache: 'no-store' as RequestCache,
      });

      if (!response.ok) {
        const errorText = await response.text();
        throw new Error(`Server responded with ${response.status}: ${errorText}`);
      }

      const data = await response.json();

      if (!data.success) {
        throw new Error(data.message || 'Failed to update food visibility');
      }

      setFoodItems((previous) =>
        previous.map((food) => (food._id === item._id ? data.data : food))
      );

      toast({
        title: 'Success',
        description: data.data.available ? 'Food item is now visible' : 'Food item hidden from menu',
      });

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('food-menu-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update food visibility',
        variant: 'destructive',
      });
    } finally {
      setTogglingId(null);
    }
  };

  const getCategoryLabel = (category: string) => {
    const foundCategory = categories.find((cat) => cat.name === category);
    return foundCategory ? foundCategory.name : category;
  };

  return (
    <>
      <Dialog open={editOpen} onOpenChange={handleEditDialogChange}>
        <DialogContent className="rounded-2xl border-2 border-gray-200 max-h-[90vh] overflow-y-auto max-w-lg p-0 flex flex-col">
          <DialogHeader className="sticky top-0 bg-white z-20 px-6 py-4 pb-3 border-b-2 border-gray-200">
            <DialogTitle className="text-lg font-bold text-gray-900">Edit Food Item</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-3 px-6 py-4 overflow-y-auto">
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Food Name *
              </label>
              <input
                type="text"
                name="name"
                value={editFormData.name}
                onChange={handleEditInputChange}
                placeholder="Enter food name"
                className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 font-medium"
                disabled={editLoading}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Category *
              </label>
              <Select
                value={editFormData.category}
                onValueChange={handleEditCategoryChange}
                disabled={editLoading || categoriesLoading || categories.length === 0}
              >
                <SelectTrigger className="w-full text-sm h-9 border-2 border-gray-200 rounded-xl font-semibold">
                  <SelectValue placeholder={categoriesLoading ? "Loading categories..." : "Select category"} />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-gray-200">
                  {categories.map((cat) => (
                    <SelectItem key={cat._id} value={cat.name} className="font-semibold">
                      {cat.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Price / Variants *
              </label>
              <div className="space-y-2">
                {editFormData.variants && editFormData.variants.length > 0 ? (
                  <>
                    <div className="space-y-2">
                      {editFormData.variants.map((variant, idx) => (
                        <div key={idx} className="flex items-center gap-2 p-2 bg-gray-50 rounded-lg border-2 border-gray-200">
                          <input
                            type="text"
                            placeholder="e.g., Small, Medium, Large"
                            value={variant.label}
                            onChange={(e) => {
                              const newVariants = [...editFormData.variants];
                              newVariants[idx].label = e.target.value;
                              setEditFormData((prev) => ({
                                ...prev,
                                variants: newVariants,
                              }));
                            }}
                            className="flex-1 px-2 py-1 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 font-medium"
                            disabled={editLoading}
                          />
                          <span className="text-gray-700 font-bold">₹</span>
                          <input
                            type="text"
                            inputMode="decimal"
                            placeholder="0"
                            value={variant.price}
                            onChange={(e) => {
                              const newVariants = [...editFormData.variants];
                              newVariants[idx].price = e.target.value;
                              setEditFormData((prev) => ({
                                ...prev,
                                variants: newVariants,
                              }));
                            }}
                            className="w-20 px-2 py-1 text-sm border-2 border-gray-200 rounded-lg focus:outline-none focus:border-gray-400 font-medium"
                            disabled={editLoading}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              const newVariants = editFormData.variants.filter((_, i) => i !== idx);
                              setEditFormData((prev) => ({
                                ...prev,
                                variants: newVariants,
                              }));
                            }}
                            className="px-2 py-1 text-red-600 hover:bg-[#f4f5e7] rounded-lg font-bold text-sm"
                            disabled={editLoading}
                          >
                            Remove
                          </button>
                        </div>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditFormData((prev) => ({
                          ...prev,
                          variants: [...prev.variants, { label: '', price: '' }],
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs border-2 border-dashed border-gray-300 rounded-lg text-gray-600 font-semibold hover:border-gray-400 transition-colors"
                      disabled={editLoading}
                    >
                      + Add Variant
                    </button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-2">
                      <span className="text-gray-700 font-bold">₹</span>
                      <input
                        type="number"
                        name="price"
                        value={editFormData.price}
                        onChange={handleEditInputChange}
                        placeholder="0"
                        step="1"
                        min="0"
                        className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 font-medium"
                        disabled={editLoading}
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setEditFormData((prev) => ({
                          ...prev,
                          variants: [{ label: '', price: '' }],
                          price: '',
                        }));
                      }}
                      className="w-full px-3 py-2 text-xs border-2 border-dashed border-gray-300 rounded-lg text-gray-600 font-semibold hover:border-gray-400 transition-colors"
                      disabled={editLoading}
                    >
                      + Add Variants
                    </button>
                  </>
                )}
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={editFormData.description}
                onChange={handleEditInputChange}
                placeholder="Enter food description"
                rows={2}
                className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl focus:outline-none focus:border-gray-400 resize-none font-medium"
                disabled={editLoading}
              />
            </div>
            <div className="flex flex-wrap gap-3">
              <label className="flex items-center gap-2 text-xs text-gray-900 font-semibold">
                <input
                  type="checkbox"
                  name="spicy"
                  checked={editFormData.spicy}
                  onChange={handleEditCheckboxChange}
                  disabled={editLoading}
                  className="h-4 w-4 rounded"
                />
                Spicy
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-900 font-semibold">
                <input
                  type="checkbox"
                  name="vegetarian"
                  checked={editFormData.vegetarian}
                  onChange={handleEditCheckboxChange}
                  disabled={editLoading}
                  className="h-4 w-4 rounded"
                />
                Vegetarian
              </label>
              <label className="flex items-center gap-2 text-xs text-gray-900 font-semibold">
                <input
                  type="checkbox"
                  name="available"
                  checked={editFormData.available}
                  onChange={handleEditCheckboxChange}
                  disabled={editLoading}
                  className="h-4 w-4 rounded"
                />
                Available
              </label>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">
                Food Image
              </label>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleEditImageUpload}
                className="hidden"
                disabled={editUploading || editLoading}
              />
              {!editFormData.image ? (
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  disabled={editUploading || editLoading}
                  className="w-full px-3 py-3 text-xs border-2 border-dashed border-gray-300 rounded-xl focus:outline-none hover:border-gray-400 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-gray-600 font-semibold"
                >
                  <Upload className="h-4 w-4" />
                  {editUploading ? 'Uploading...' : 'Click to upload image'}
                </button>
              ) : null}
              <p className="text-[10px] text-gray-500 mt-1 font-medium">
                {editUploading ? 'Uploading image...' : 'Upload image files up to 5MB'}
              </p>
            </div>
            {editFormData.image ? (
              <div>
                <p className="text-xs font-bold text-gray-900 mb-1">Preview</p>
                <div className="relative">
                  <img
                    src={editFormData.image}
                    alt="Preview"
                    className="w-full h-32 object-cover rounded-xl border-2 border-gray-200"
                  />
                  <button
                    type="button"
                    onClick={handleEditRemoveImage}
                    disabled={editUploading || editLoading}
                    className="absolute top-2 right-2 bg-red-600 hover:bg-red-600 text-white rounded-full p-1 transition-colors disabled:opacity-50 shadow-md"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              </div>
            ) : null}
            <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2 mt-6 sticky bottom-0 bg-white border-t-2 border-gray-200 -mx-6 px-6 py-3 z-20">
              <Button
                type="button"
                variant="outline"
                onClick={() => handleEditDialogChange(false)}
                disabled={editLoading}
                className="w-full sm:w-auto border-2 border-gray-200 hover:bg-gray-100 font-bold rounded-xl h-9 text-sm"
              >
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={editLoading} 
                className="w-full sm:w-auto text-white font-bold rounded-xl h-9 text-sm"
                style={{ backgroundColor: '#7d853a' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
              >
                {editLoading ? 'Saving...' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
      
      <Card className="p-0 shadow-sm border-0">
        {loading ? (
          <div className="text-center py-12">
            <div className="relative inline-block mb-6">
              <div 
                className="animate-spin rounded-full h-16 w-16 border-4 border-gray-200"
                style={{ borderTopColor: '#7d853a' }}
              ></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div 
                  className="h-8 w-8 rounded-full animate-pulse"
                  style={{ backgroundColor: '#f4f5e7' }}
                ></div>
              </div>
            </div>
            <p className="text-gray-900 text-base font-bold mb-2">Loading Food Items</p>
            <p className="text-gray-500 text-sm">Please wait...</p>
          </div>
        ) : foodItems.length > 0 ? (
          <div className="space-y-3">
            {foodItems.slice(0, visibleCount).map((item) => (
              <div
                key={item._id}
                className={`flex flex-col sm:flex-row items-start gap-3 sm:gap-4 p-3 sm:p-4 border-2 rounded-xl transition-all ${
                  item.available 
                    ? 'bg-white hover:bg-gray-50 border-gray-200' 
                    : 'bg-gray-50 hover:bg-gray-100 opacity-70 border-gray-300'
                }`}
              >
                {/* Image */}
                <div className="w-full sm:w-20 h-24 sm:h-20 flex-shrink-0 mb-2 sm:mb-0">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover rounded-xl border-2 border-gray-200"
                      onError={(e) => {
                        (e.target as HTMLImageElement).src = 'data:image/svg+xml;charset=UTF-8,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20width%3D%2280%22%20height%3D%2280%22%20viewBox%3D%220%200%2080%2080%22%20preserveAspectRatio%3D%22none%22%3E%3Crect%20width%3D%2280%22%20height%3D%2280%22%20fill%3D%22%23F3F4F6%22%3E%3C%2Frect%3E%3Ctext%20x%3D%2240%22%20y%3D%2240%22%20dy%3D%22.3em%22%20fill%3D%22%239CA3AF%22%20font-family%3D%22sans-serif%22%20font-size%3D%2212%22%20font-weight%3D%22600%22%20text-anchor%3D%22middle%22%3ENo%20Image%3C%2Ftext%3E%3C%2Fsvg%3E';
                      }}
                    />
                  ) : (
                    <div className="w-full h-full bg-gray-100 rounded-xl flex items-center justify-center border-2 border-gray-200">
                      <span className="text-gray-400 text-xs font-semibold">No image</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0 w-full">
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <h3 className="font-bold text-gray-900 text-sm sm:text-base">{item.name}</h3>
                    <div className="flex flex-wrap gap-1">
                      {item.spicy && (
                        <span className="text-xs bg-red-100 text-red-800 px-2 py-0.5 rounded-lg font-bold border border-red-200">
                          🌶️ Spicy
                        </span>
                      )}
                      {item.vegetarian && (
                        <span className="text-xs bg-green-100 text-green-800 px-2 py-0.5 rounded-lg font-bold border border-green-200">
                          🌱 Veg
                        </span>
                      )}
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-2 mb-1">
                    <span 
                      className="text-xs text-white px-2 py-0.5 rounded-lg font-bold"
                      style={{ backgroundColor: '#7d853a' }}
                    >
                      {getCategoryLabel(item.category)}
                    </span>
                    {item.variants && item.variants.length > 0 ? (
                      <span className="text-sm font-bold text-gray-900">
                        ₹{Math.min(...item.variants.map(v => v.price)).toFixed(0)} - ₹{Math.max(...item.variants.map(v => v.price)).toFixed(0)}
                      </span>
                    ) : (
                      <span className="text-sm font-bold text-gray-900">₹{(item.price || 0).toFixed(0)}</span>
                    )}
                    {!item.available && (
                      <span className="text-xs bg-gray-200 text-gray-700 px-2 py-0.5 rounded-lg font-bold border border-gray-300">
                        Unavailable
                      </span>
                    )}
                  </div>
                  <p className="text-xs sm:text-sm text-gray-600 font-medium line-clamp-2">{item.description}</p>
                  
                  {/* Mobile action buttons */}
                  <div className="flex gap-2 mt-3 sm:hidden">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleEdit(item)}
                      className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 h-8 text-xs flex-1 font-bold border-2 border-blue-200 rounded-lg"
                    >
                      <Edit2 size={14} className="mr-1" />
                      Edit
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleToggleAvailability(item)}
                      disabled={togglingId === item._id}
                      className={`h-8 text-xs flex-1 font-bold border-2 rounded-lg ${
                        item.available 
                          ? 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 border-gray-200' 
                          : 'text-green-700 hover:text-green-800 hover:bg-green-50 border-green-200'
                      }`}
                    >
                      {togglingId === item._id
                        ? 'Updating...'
                        : item.available
                        ? 'Hide'
                        : 'Show'}
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => handleDelete(item._id)}
                      disabled={deleting === item._id}
                      className="text-red-600 hover:text-red-700 hover:bg-[#f4f5e7] h-8 text-xs flex-1 font-bold border-2 border-red-200 rounded-lg"
                    >
                      <Trash2 size={14} className="mr-1" />
                      {deleting === item._id ? 'Deleting...' : 'Delete'}
                    </Button>
                  </div>
                </div>

                {/* Desktop action buttons */}
                <div className="hidden sm:flex gap-2 flex-shrink-0">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleEdit(item)}
                    className="text-blue-600 hover:text-blue-700 hover:bg-blue-50 font-bold"
                  >
                    <Edit2 size={16} />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleToggleAvailability(item)}
                    disabled={togglingId === item._id}
                    className={`font-bold border-2 rounded-lg ${
                      item.available 
                        ? 'text-gray-700 hover:text-gray-900 hover:bg-gray-100 border-gray-200' 
                        : 'text-green-700 hover:text-green-800 hover:bg-green-50 border-green-200'
                    }`}
                  >
                    {togglingId === item._id ? 'Updating...' : item.available ? 'Hide' : 'Show'}
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDelete(item._id)}
                    disabled={deleting === item._id}
                    className="text-red-600 hover:text-red-700 hover:bg-[#f4f5e7] font-bold"
                  >
                    <Trash2 size={16} />
                  </Button>
                </div>
              </div>
            ))}

            {/* View More button */}
            {visibleCount < foodItems.length && (
              <div className="flex justify-center mt-4">
                <Button
                  onClick={() => setVisibleCount((prev) => Math.min(prev + LOAD_STEP, foodItems.length))}
                  className="w-40 text-white font-bold rounded-xl"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  View More
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="text-center py-12">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#f4f5e7' }}
            >
              <span className="text-4xl">🍽️</span>
            </div>
            <p className="text-gray-900 text-base font-bold mb-2">No food items found</p>
            <p className="text-gray-500 text-sm font-medium">Add one to get started!</p>
          </div>
        )}
      </Card>
    </>
  );
}
