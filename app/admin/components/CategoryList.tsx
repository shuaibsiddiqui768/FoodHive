'use client';

import { useEffect, useState } from 'react';
import { Edit, Trash2, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';
import { CategoryEditForm } from './CategoryEditForm';

interface Category {
  _id: string;
  name: string;
  description?: string;
  image?: string;
  imagePublicId?: string;
}

export function CategoryList({ refreshTrigger }: { refreshTrigger: number }) {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);

  useEffect(() => {
    fetchCategories();
  }, [refreshTrigger]);

  const fetchCategories = async () => {
    try {
      setLoading(true);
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
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;

    try {
      const response = await fetch(`/api/categories/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Failed to delete category');
      toast({ title: 'Success', description: 'Category deleted successfully' });
      fetchCategories();

      if (typeof window !== 'undefined') {
        const bc = new BroadcastChannel('category-updates');
        bc.postMessage({ type: 'refresh' });
        bc.close();
      }
    } catch (error: any) {
      console.error('Error deleting category:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete category',
        variant: 'destructive',
      });
    }
  };

  if (loading) {
    return (
      <div className="space-y-3">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-gray-100 rounded-xl animate-pulse border-2 border-gray-200" />
        ))}
      </div>
    );
  }

  return (
    <>
      <div className="space-y-3">
        {categories.length === 0 ? (
          <div className="text-center py-12 px-6">
            <div 
              className="inline-flex h-16 w-16 rounded-full items-center justify-center mb-4"
              style={{ backgroundColor: '#f4f5e7' }}
            >
              <svg 
                className="h-8 w-8" 
                fill="none" 
                stroke="currentColor" 
                viewBox="0 0 24 24"
                style={{ color: '#7d853a' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 10h16M4 14h16M4 18h16" />
              </svg>
            </div>
            <p className="text-gray-900 font-bold text-base mb-1">No categories yet</p>
            <p className="text-sm text-gray-500 font-medium">Create one to get started</p>
          </div>
        ) : (
          <div className="max-h-[500px] overflow-y-auto space-y-3">
            {categories.map((category) => (
              <div
                key={category._id}
                className="flex items-center gap-4 p-4 sm:p-4 hover:bg-gray-50 transition-all duration-200 border-2 border-gray-200 rounded-xl bg-white"
              >
                {category.image && (
                  <div className="relative flex-shrink-0">
                    <img
                      src={category.image}
                      alt={category.name}
                      className="h-16 w-16 object-cover rounded-xl border-2 border-gray-200 shadow-sm"
                    />
                  </div>
                )}
                <div className="flex-1 min-w-0">
                  <p className="font-bold text-gray-900 truncate text-base">{category.name}</p>
                  {category.description && (
                    <p className="text-sm text-gray-600 font-medium line-clamp-1 mt-0.5">{category.description}</p>
                  )}
                </div>
                <div className="flex items-center gap-2 flex-shrink-0">
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 w-9 p-0 text-blue-600 border-2 border-blue-200 hover:bg-blue-50 hover:border-blue-300 transition-all rounded-lg font-bold"
                    onClick={() => setEditingCategory(category)}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="h-9 w-9 p-0 text-red-600 border-2 border-red-200 hover:bg-[#f4f5e7] hover:border-red-300 transition-all rounded-lg font-bold"
                    onClick={() => handleDelete(category._id)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {editingCategory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/50 backdrop-blur-sm" onClick={() => setEditingCategory(null)} />
          <div className="relative bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[90vh] overflow-y-auto border-2 border-gray-200">
            <div className="sticky top-0 flex items-center justify-between p-5 border-b-2 border-gray-200 bg-white rounded-t-2xl z-10">
              <h3 className="text-lg font-bold text-gray-900">
                Edit Category
              </h3>
              <button
                onClick={() => setEditingCategory(null)}
                className="text-gray-400 hover:text-gray-600 transition-colors p-1 hover:bg-gray-100 rounded-lg"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <div className="p-5">
              <CategoryEditForm
                category={editingCategory}
                onSave={() => {
                  setEditingCategory(null);
                  fetchCategories();
                }}
                onCancel={() => setEditingCategory(null)}
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
