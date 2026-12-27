'use client';

import { useState, useRef, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { toast } from '@/hooks/use-toast';

export default function Settings() {
  const [settings, setSettings] = useState({
    bannerImage: null as File | null,
    bannerImagePreview: '' as string,
  });

  const [bannerList, setBannerList] = useState<Array<{ id: string; url: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [loadingBanner, setLoadingBanner] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetchBanners();
  }, []);

  const fetchBanners = async () => {
    try {
      const response = await fetch('/api/settings/banner');
      const data = await response.json();
      if (response.ok && data.banners && Array.isArray(data.banners)) {
        setBannerList(data.banners);
      }
    } catch (error) {
      console.error('Error fetching banners:', error);
    } finally {
      setLoadingBanner(false);
    }
  };

  const handleBannerImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: 'Error',
          description: 'Image size should be less than 5MB',
          variant: 'destructive',
        });
        return;
      }

      if (!file.type.startsWith('image/')) {
        toast({
          title: 'Error',
          description: 'Please select a valid image file',
          variant: 'destructive',
        });
        return;
      }

      const reader = new FileReader();
      reader.onload = (event) => {
        setSettings((prev) => ({
          ...prev,
          bannerImage: file,
          bannerImagePreview: event.target?.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleRemoveBanner = () => {
    setSettings((prev) => ({
      ...prev,
      bannerImage: null,
      bannerImagePreview: '',
    }));
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (!settings.bannerImage) {
        toast({
          title: 'Error',
          description: 'Please select a banner image',
          variant: 'destructive',
        });
        setLoading(false);
        return;
      }

      const formData = new FormData();
      formData.append('file', settings.bannerImage);

      const response = await fetch('/api/settings/banner', {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.error || 'Failed to save settings');
      }

      toast({
        title: 'Success',
        description: 'Banner uploaded successfully',
      });
      
      setSettings((prev) => ({
        ...prev,
        bannerImage: null,
        bannerImagePreview: '',
      }));
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
      
      fetchBanners();
    } catch (error: any) {
      console.error('Save error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to save settings',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBanner = async (bannerId: string) => {
    setDeletingId(bannerId);
    try {
      const response = await fetch(`/api/settings/banner/${bannerId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to delete banner');
      }

      toast({
        title: 'Success',
        description: 'Banner deleted successfully',
      });

      fetchBanners();
    } catch (error: any) {
      console.error('Delete error:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete banner',
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 space-y-8">
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Header */}
        <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6 sm:p-8">
          <div className="flex items-center gap-3 mb-2">
            <div 
              className="w-12 h-12 rounded-xl flex items-center justify-center text-white"
              style={{ backgroundColor: '#7d853a' }}
            >
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <h1 
                className="text-2xl sm:text-4xl font-bold tracking-tight"
                style={{ color: '#7d853a' }}
              >
                Settings
              </h1>
              <p className="text-gray-600 font-medium mt-1">Manage restaurant settings and preferences</p>
            </div>
          </div>
        </div>

        <form onSubmit={handleSave} className="space-y-6">
          {/* Banner Gallery */}
          <Card className="p-5 sm:p-6 rounded-2xl border-2 border-gray-200 bg-white shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <svg 
                className="w-5 h-5" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
                style={{ color: '#7d853a' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h2 className="text-lg font-bold text-gray-900">
                Banner Gallery
              </h2>
            </div>
            {loadingBanner ? (
              <div className="flex items-center justify-center h-48 bg-gray-100 rounded-xl">
                <p className="text-gray-500 font-medium">Loading...</p>
              </div>
            ) : bannerList.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {bannerList.map((banner) => (
                  <div key={banner.id} className="relative group">
                    <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                      <img 
                        src={banner.url} 
                        alt="Banner" 
                        className="w-full h-48 object-cover"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteBanner(banner.id)}
                      disabled={deletingId === banner.id}
                      className="absolute top-2 right-2 bg-red-600 hover:bg-red-700 disabled:bg-red-400 text-white rounded-lg p-2 shadow-md transition-all opacity-0 group-hover:opacity-100"
                    >
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex items-center justify-center h-48 bg-gray-100 rounded-xl border-2 border-dashed border-gray-300">
                <p className="text-gray-500 font-medium">No banners uploaded yet</p>
              </div>
            )}
          </Card>

          {/* Banner Image Upload */}
          <Card className="p-5 sm:p-6 rounded-2xl border-2 border-gray-200 bg-white shadow-md">
            <div className="flex items-center gap-2 mb-4">
              <svg 
                className="w-5 h-5" 
                fill="none" 
                viewBox="0 0 24 24" 
                stroke="currentColor"
                style={{ color: '#7d853a' }}
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <h2 className="text-lg font-bold text-gray-900">
                Banner Image
              </h2>
            </div>

            {!settings.bannerImagePreview ? (
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-gray-400 transition-colors cursor-pointer"
                onClick={() => fileInputRef.current?.click()}
              >
                <div className="flex flex-col items-center gap-2">
                  <svg 
                    className="w-12 h-12 text-gray-400" 
                    fill="none" 
                    viewBox="0 0 24 24" 
                    stroke="currentColor"
                  >
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4v16m8-8H4" />
                  </svg>
                  <p className="text-gray-600 font-semibold">Click to upload banner image</p>
                  <p className="text-xs text-gray-500">PNG, JPG, GIF up to 5MB</p>
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleBannerImageChange}
                  className="hidden"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="relative rounded-xl overflow-hidden border-2 border-gray-200">
                  <img 
                    src={settings.bannerImagePreview} 
                    alt="Banner preview" 
                    className="w-full h-48 object-cover"
                  />
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    className="flex-1 text-white shadow-md font-bold rounded-xl"
                    style={{ backgroundColor: '#7d853a' }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change Image
                  </Button>
                  <Button
                    type="button"
                    className="flex-1 text-white shadow-md font-bold rounded-xl bg-red-600 hover:bg-red-700"
                    onClick={handleRemoveBanner}
                  >
                    Remove
                  </Button>
                </div>
              </div>
            )}
          </Card>

          <div className="flex justify-end">
            <Button
              type="submit"
              className="w-full md:w-auto text-white shadow-md font-bold rounded-xl px-8"
              style={{ backgroundColor: '#7d853a' }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
              disabled={loading}
            >
              {loading ? 'Uploading...' : 'Upload Banner'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
