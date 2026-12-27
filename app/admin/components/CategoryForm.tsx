'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { Upload, X } from 'lucide-react';

export function CategoryForm({ onCategoryAdded }: { onCategoryAdded?: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    image: '',
  });
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [imagePreview, setImagePreview] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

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

  const handleCancel = () => {
    setFormData({
      name: '',
      description: '',
      image: '',
    });
    setImagePreview('');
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

      const response = await fetch('/api/categories', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || 'Failed to add category');
      }

      toast({
        title: 'Success',
        description: 'Category added successfully',
      });

      handleCancel();
      onCategoryAdded?.();

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('category-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }
    } catch (error: any) {
      console.error('Error adding category:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to add category',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label className="block text-xs font-bold text-gray-900 mb-1">
          Category Name *
        </label>
        <input
          type="text"
          name="name"
          value={formData.name}
          onChange={handleChange}
          placeholder="Enter category name"
          className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 transition-all font-medium"
          disabled={loading}
        />
      </div>

      <div>
        <label className="block text-xs font-bold text-gray-900 mb-1">
          Description (Optional)
        </label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          placeholder="Enter category description"
          rows={2}
          className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 resize-none transition-all font-medium"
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

      {!formData.image ? (
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading || loading}
          className="w-full px-3 py-3 text-xs border-2 border-dashed border-gray-300 rounded-xl bg-white hover:border-gray-400 hover:bg-gray-50 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 text-gray-600 font-semibold"
        >
          <Upload className="h-4 w-4" />
          {uploading ? 'Uploading...' : 'Click to upload image'}
        </button>
      ) : null}

      {formData.image && (
        <div className="relative rounded-xl overflow-hidden border-2 border-gray-200 shadow-sm">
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
      )}

      <div className="flex gap-2 pt-2">
        <Button
          type="submit"
          className="flex-1 h-9 text-sm font-bold text-white rounded-xl transition-all shadow-md"
          style={{ backgroundColor: '#7d853a' }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
          disabled={loading}
        >
          {loading ? 'Creating...' : 'Create Category'}
        </Button>
        <Button
          type="button"
          onClick={handleCancel}
          className="flex-1 h-9 text-sm font-bold bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-xl transition-all border-2 border-gray-200"
          disabled={loading}
        >
          Cancel
        </Button>
      </div>
    </form>
  );
}
