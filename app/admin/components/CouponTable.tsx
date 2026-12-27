'use client';

import { useEffect, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { toast } from '@/hooks/use-toast';
import { Trash2, Edit, Copy } from 'lucide-react';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';

interface Coupon {
  _id: string;
  code: string;
  discountType: 'percentage' | 'fixed';
  value: number;
  expiryDate: string;
  description?: string;
  isActive: boolean;
  usageLimit?: number;
  minimumOrderAmount?: number;
  usedCount: number;
  createdAt: string;
}

interface EditFormData {
  code: string;
  discountType: string;
  value: string;
  expiryDate: string;
  description: string;
  usageLimit: string;
  minimumOrderAmount: string;
  isActive: boolean;
}

const defaultEditForm: EditFormData = {
  code: '',
  discountType: '',
  value: '',
  expiryDate: '',
  description: '',
  usageLimit: '',
  minimumOrderAmount: '',
  isActive: true,
};

const formatDateTimeLocalInput = (value: string) => {
  if (!value) {
    return '';
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  const offset = date.getTimezoneOffset();
  const localDate = new Date(date.getTime() - offset * 60000);
  return localDate.toISOString().slice(0, 16);
};

interface CouponTableProps {
  refreshTrigger?: number;
}

export function CouponTable({ refreshTrigger }: CouponTableProps) {
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [editOpen, setEditOpen] = useState(false);
  const [editingCoupon, setEditingCoupon] = useState<Coupon | null>(null);
  const [editFormData, setEditFormData] = useState<EditFormData>({ ...defaultEditForm });
  const [editLoading, setEditLoading] = useState(false);

  const fetchCoupons = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/coupons');
      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to fetch coupons');
      }

      setCoupons(data.coupons);
    } catch (error: any) {
      console.error('Error fetching coupons:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to fetch coupons',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCoupons();
  }, [refreshTrigger]);

  const handleEditDialogChange = (open: boolean) => {
    setEditOpen(open);
    if (!open) {
      setEditingCoupon(null);
      setEditFormData({ ...defaultEditForm });
    }
  };

  const handleEditInputChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: name === 'code' ? value.toUpperCase() : value,
    }));
  };

  const handleEditCheckboxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target;
    setEditFormData((prev) => ({
      ...prev,
      [name]: checked,
    }));
  };

  const handleEditDiscountTypeChange = (value: string) => {
    setEditFormData((prev) => ({
      ...prev,
      discountType: value,
    }));
  };

  const handleEditSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingCoupon) {
      return;
    }

    setEditLoading(true);

    try {
      if (!editFormData.code || !editFormData.discountType || !editFormData.value || !editFormData.expiryDate) {
        toast({
          title: 'Validation Error',
          description: 'Please fill in all required fields',
          variant: 'destructive',
        });
        setEditLoading(false);
        return;
      }

      const parsedValue = parseFloat(editFormData.value);
      if (Number.isNaN(parsedValue) || parsedValue <= 0) {
        toast({
          title: 'Validation Error',
          description: 'Value must be a valid positive number',
          variant: 'destructive',
        });
        setEditLoading(false);
        return;
      }

      if (editFormData.discountType === 'percentage' && parsedValue > 100) {
        toast({
          title: 'Validation Error',
          description: 'Percentage discount cannot exceed 100%',
          variant: 'destructive',
        });
        setEditLoading(false);
        return;
      }

      const expiry = new Date(editFormData.expiryDate);
      if (Number.isNaN(expiry.getTime()) || expiry <= new Date()) {
        toast({
          title: 'Validation Error',
          description: 'Expiry date must be a future date',
          variant: 'destructive',
        });
        setEditLoading(false);
        return;
      }

      let usageLimitValue: number | undefined;
      if (editFormData.usageLimit) {
        const parsedUsageLimit = parseInt(editFormData.usageLimit, 10);
        if (Number.isNaN(parsedUsageLimit) || parsedUsageLimit <= 0) {
          toast({
            title: 'Validation Error',
            description: 'Usage limit must be a valid positive number',
            variant: 'destructive',
          });
          setEditLoading(false);
          return;
        }
        usageLimitValue = parsedUsageLimit;
      }

      let minimumOrderAmountValue: number | undefined;
      if (editFormData.minimumOrderAmount) {
        const parsedMinimum = parseFloat(editFormData.minimumOrderAmount);
        if (Number.isNaN(parsedMinimum) || parsedMinimum < 0) {
          toast({
            title: 'Validation Error',
            description: 'Minimum order amount must be a valid non-negative number',
            variant: 'destructive',
          });
          setEditLoading(false);
          return;
        }
        minimumOrderAmountValue = parsedMinimum;
      }

      const payload = {
        code: editFormData.code.trim().toUpperCase(),
        discountType: editFormData.discountType,
        value: parsedValue,
        expiryDate: editFormData.expiryDate,
        description: editFormData.description.trim(),
        usageLimit: editFormData.usageLimit ? usageLimitValue : null,
        minimumOrderAmount: editFormData.minimumOrderAmount ? minimumOrderAmountValue : null,
        isActive: editFormData.isActive,
      };

      const response = await fetch(`/api/coupons/${editingCoupon._id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || 'Failed to update coupon');
      }

      toast({
        title: 'Success',
        description: 'Coupon updated successfully',
      });

      setCoupons((prev) => prev.map((item) => (item._id === editingCoupon._id ? data.coupon : item)));

      handleEditDialogChange(false);
    } catch (error: any) {
      toast({
        title: 'Error',
        description: error.message || 'Failed to update coupon',
        variant: 'destructive',
      });
    } finally {
      setEditLoading(false);
    }
  };

  const handleEdit = (coupon: Coupon) => {
    setEditingCoupon(coupon);
    setEditFormData({
      code: coupon.code,
      discountType: coupon.discountType,
      value: coupon.value.toString(),
      expiryDate: formatDateTimeLocalInput(coupon.expiryDate),
      description: coupon.description || '',
      usageLimit: coupon.usageLimit ? coupon.usageLimit.toString() : '',
      minimumOrderAmount:
        typeof coupon.minimumOrderAmount === 'number' ? coupon.minimumOrderAmount.toString() : '',
      isActive: coupon.isActive,
    });
    setEditOpen(true);
  };

  const handleDelete = async (couponId: string) => {
    setDeletingId(couponId);
    try {
      const response = await fetch(`/api/coupons/${couponId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || 'Failed to delete coupon');
      }

      toast({
        title: 'Success',
        description: 'Coupon deleted successfully',
      });

      fetchCoupons();
    } catch (error: any) {
      console.error('Error deleting coupon:', error);
      toast({
        title: 'Error',
        description: error.message || 'Failed to delete coupon',
        variant: 'destructive',
      });
    } finally {
      setDeletingId(null);
    }
  };

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    toast({
      title: 'Copied',
      description: `Coupon code "${code}" copied to clipboard`,
    });
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getStatusBadge = (coupon: Coupon) => {
    const now = new Date();
    const expiry = new Date(coupon.expiryDate);

    if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
      return <Badge className="bg-red-600 text-white border-2 border-rose-300 font-bold">Used Up</Badge>;
    }

    if (!coupon.isActive) {
      return <Badge className="bg-gray-200 text-gray-800 border-2 border-gray-300 font-bold">Inactive</Badge>;
    }

    if (expiry <= now) {
      return <Badge className="bg-red-600 text-white border-2 border-rose-300 font-bold">Expired</Badge>;
    }

    return <Badge className="bg-emerald-600 text-white border-2 border-emerald-300 font-bold">Active</Badge>;
  };

  return (
    <>
      {/* Edit Dialog */}
      <Dialog open={editOpen} onOpenChange={handleEditDialogChange}>
        <DialogContent className="max-w-2xl rounded-2xl border-2 border-gray-200 bg-white shadow-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="sticky top-0 bg-white z-10 pb-3 border-b-2 border-gray-200">
            <DialogTitle className="font-bold text-gray-900">Edit Coupon</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleEditSubmit} className="space-y-3">
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Coupon Code *</label>
              <input
                type="text"
                name="code"
                value={editFormData.code}
                onChange={handleEditInputChange}
                placeholder="Enter coupon code"
                className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 uppercase placeholder:text-gray-400 font-medium"
                disabled={editLoading}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Discount Type *</label>
              <Select value={editFormData.discountType} onValueChange={handleEditDiscountTypeChange} disabled={editLoading}>
                <SelectTrigger className="w-full text-sm h-9 border-2 border-gray-200 rounded-xl bg-white font-semibold">
                  <SelectValue placeholder="Select discount type" />
                </SelectTrigger>
                <SelectContent className="rounded-xl border-2 border-gray-200 shadow-lg">
                  <SelectItem value="percentage" className="font-semibold">Percentage (%)</SelectItem>
                  <SelectItem value="fixed" className="font-semibold">Fixed Amount (₹)</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Value *</label>
              <div className="flex items-center gap-2">
                <span className="text-gray-700 font-bold">{editFormData.discountType === 'percentage' ? '%' : '₹'}</span>
                <input
                  type="number"
                  name="value"
                  value={editFormData.value}
                  onChange={handleEditInputChange}
                  placeholder="0"
                  step={editFormData.discountType === 'percentage' ? '1' : '0.01'}
                  min="0"
                  max={editFormData.discountType === 'percentage' ? '100' : undefined}
                  className="flex-1 px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
                  disabled={editLoading}
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Expiry Date *</label>
              <input
                type="datetime-local"
                name="expiryDate"
                value={editFormData.expiryDate}
                onChange={handleEditInputChange}
                className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
                disabled={editLoading}
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-gray-900 mb-1">Description</label>
              <textarea
                name="description"
                value={editFormData.description}
                onChange={handleEditInputChange}
                placeholder="Enter coupon description"
                rows={2}
                className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 resize-none font-medium"
                disabled={editLoading}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-900 mb-1">Minimum Order</label>
                <input
                  type="number"
                  name="minimumOrderAmount"
                  value={editFormData.minimumOrderAmount}
                  onChange={handleEditInputChange}
                  placeholder="No minimum"
                  min="0"
                  step="0.01"
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
                  disabled={editLoading}
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-900 mb-1">Usage Limit</label>
                <input
                  type="number"
                  name="usageLimit"
                  value={editFormData.usageLimit}
                  onChange={handleEditInputChange}
                  placeholder="Unlimited"
                  min="1"
                  className="w-full px-3 py-2 text-sm border-2 border-gray-200 rounded-xl bg-white focus:outline-none focus:border-gray-400 placeholder:text-gray-400 font-medium"
                  disabled={editLoading}
                />
              </div>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                name="isActive"
                checked={editFormData.isActive}
                onChange={handleEditCheckboxChange}
                disabled={editLoading}
                className="h-4 w-4 rounded"
              />
              <span className="text-sm text-gray-900 font-semibold">Active</span>
            </div>
            <div className="flex flex-col sm:flex-row sm:justify-end gap-2 pt-2 sticky bottom-0 bg-white border-t-2 border-gray-200 -mx-6 px-6 py-3">
              <Button type="button" variant="outline" onClick={() => handleEditDialogChange(false)} disabled={editLoading} className="w-full sm:w-auto border-2 border-gray-200 font-bold rounded-xl h-9">
                Cancel
              </Button>
              <Button 
                type="submit" 
                disabled={editLoading} 
                className="w-full sm:w-auto text-white shadow-md font-bold rounded-xl h-9"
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

      {/* Listing Card */}
      <Card className="p-0 shadow-sm border-0 rounded-2xl bg-white">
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
            <p className="text-gray-900 text-base font-bold mb-2">Loading Coupons</p>
            <p className="text-gray-500 text-sm">Please wait...</p>
          </div>
        ) : coupons.length === 0 ? (
          <div className="text-center py-12">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#f4f5e7' }}
            >
              <span className="text-4xl">🎟️</span>
            </div>
            <p className="text-gray-900 text-base font-bold mb-2">No coupons yet</p>
            <p className="text-gray-500 text-sm font-medium">Create one to get started!</p>
          </div>
        ) : (
          <div className="space-y-3">
            {coupons.map((coupon) => (
              <div
                key={coupon._id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 rounded-xl border-2 border-gray-200 bg-white hover:bg-gray-50 transition-all gap-4"
              >
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2 flex-wrap">
                    <code 
                      className="text-white px-3 py-1 rounded-lg text-sm font-mono font-bold"
                      style={{ backgroundColor: '#7d853a' }}
                    >
                      {coupon.code}
                    </code>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleCopyCode(coupon.code)}
                      className="h-7 w-7 p-0 text-gray-600 hover:text-white hover:bg-gray-700 rounded-lg"
                    >
                      <Copy className="h-3 w-3" />
                    </Button>
                    {getStatusBadge(coupon)}
                  </div>

                  <div className="text-sm text-gray-700 space-y-1 font-medium">
                    <p>
                      <span className="font-bold text-gray-900">Discount:</span>{' '}
                      {coupon.discountType === 'percentage' ? `${coupon.value}%` : `₹${coupon.value}`}
                    </p>
                    <p>
                      <span className="font-bold text-gray-900">Expires:</span> {formatDate(coupon.expiryDate)}
                    </p>
                    {typeof coupon.minimumOrderAmount === 'number' && coupon.minimumOrderAmount > 0 && (
                      <p>
                        <span className="font-bold text-gray-900">Minimum Order:</span> ₹{coupon.minimumOrderAmount.toFixed(0)}
                      </p>
                    )}
                    {coupon.usageLimit ? (
                      <p>
                        <span className="font-bold text-gray-900">Usage:</span> {coupon.usedCount} / {coupon.usageLimit}
                      </p>
                    ) : (
                      <p>
                        <span className="font-bold text-gray-900">Used:</span> {coupon.usedCount}
                      </p>
                    )}
                    {coupon.description && (
                      <p>
                        <span className="font-bold text-gray-900">Description:</span> {coupon.description}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(coupon)}
                    className="border-2 border-blue-200 text-blue-700 hover:text-white hover:bg-blue-600 rounded-lg font-bold"
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="destructive"
                        size="sm"
                        disabled={deletingId === coupon._id}
                        className="bg-red-600 hover:bg-red-700 text-white rounded-lg font-bold border-2 border-red-300"
                      >
                        <Trash2 className="h-4 w-4 mr-1" />
                        {deletingId === coupon._id ? 'Deleting...' : 'Delete'}
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl border-2 border-red-200 bg-white">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-bold text-gray-900">Delete Coupon</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-700 font-medium">
                          Are you sure you want to delete the coupon <span className="font-bold text-gray-900">{coupon.code}</span>? This action cannot be undone.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="border-2 border-gray-300 font-bold rounded-xl">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => handleDelete(coupon._id)}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            ))}
          </div>
        )}
      </Card>
    </>
  );
}
