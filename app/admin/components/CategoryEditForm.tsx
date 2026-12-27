'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';

interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
}

interface CategoryEditFormProps {
  category: Category;
  onSave: () => void;
  onCancel: () => void;
}

export function CategoryEditForm({ category, onSave, onCancel }: CategoryEditFormProps) {
  const [formData, setFormData] = useState({
    name: category.name,
    description: category.description || '',
    image: category.image || '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [imageChanged, setImageChanged] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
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
      setImageChanged(true);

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
    setImageChanged(true);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!formData.name.trim()) {
        toast({
          title: 'Validation Error',
          description: 'Please enter a category name',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      const payload = {
        name: formData.name.trim(),
        description: formData.description.trim(),
        image: formData.image.trim(),
      };

      const response = await fetch(`/api/categories/${category._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to update category');
      }

      toast({
        title: 'Success',
        description: 'Category updated successfully',
      });

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('category-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }

      onSave();
    } catch (error: any) {
      console.error('Error updating category:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to update category',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Category Name *
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter category name"
          className="w-full px-4 py-3 text-sm border border-orange-200 rounded-lg bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent placeholder:text-gray-400 transition-all"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-700 mb-2">
          Description (Optional)
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter category description"
          rows={2}
          className="w-full px-4 py-3 text-sm border border-orange-200 rounded-lg bg-white/70 backdrop-blur-sm focus:outline-none focus:ring-2 focus:ring-orange-500 focus:border-transparent placeholder:text-gray-400 resize-none transition-all"
          disabled={loading}
        />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        onChange={handleImageUpload}
        className="hidden"
        disabled={uploading || loading}
      />

      {!imageChanged && formData.image && (
        <div className="text-sm text-gray-600 px-3 py-2 bg-gray-50 rounded-lg border border-gray-200">
          Current image is being used
        </div>
      )}

      {!formData.image ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || loading}
          className="w-full px-4 py-4 text-sm border-2 border-dashed border-orange-300 rounded-lg bg-white/60 backdrop-blur-sm hover:border-orange-400 hover:bg-orange-50/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-orange-600 font-medium"
        >
          <Upload className="h-5 w-5" />
          {uploading ? 'Uploading...' : 'Click to upload image'}
        </button>
      ) : null}

      {formData.image && (
        <div className="relative rounded-xl overflow-hidden border-2 border-orange-200 shadow-md">
          <img
            src={formData.image}
            alt="Preview"
            className="w-full h-40 object-cover"
          />
          <button
            type="button"
            onClick={handleRemoveImage}
            disabled={uploading || loading}
            className="absolute top-2 right-2 bg-red-600 hover:bg-red-600 text-white rounded-full p-1.5 transition-colors disabled:opacity-50 shadow-lg"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex gap-3 pt-2">
        <Button
          type="submit"
          className="flex-1 h-11 text-sm font-semibold bg-gradient-to-r from-orange-600 to-amber-600 hover:from-orange-700 hover:to-amber-700 text-white rounded-lg transition-all shadow-lg"
          disabled={loading}
        >
          {loading ? 'Saving...' : 'Save Changes'}
        </Button>
        <Button
          type="button"
          onClick={onCancel}
          className="flex-1 h-11 text-sm font-semibold bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg transition-all"
          disabled={loading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
