'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Plus, Download, QrCode, RefreshCw, Trash2 } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger
} from '@/components/ui/alert-dialog';

interface Table {
  _id: string | any;
  tableNumber: number;
  qrCodeUrl: string;
  qrCodeData: string;
  status: string;
  restaurantId?: string | any;
  createdAt?: string;
  updatedAt?: string;
}

export default function QRManagement() {
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [newTableNumber, setNewTableNumber] = useState('');

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    try {
      const response = await fetch('/api/tables');
      const data = await response.json();
      if (data.success) {
        setTables(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch tables:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTable = async () => {
    if (!newTableNumber.trim()) return;

    setCreating(true);
    try {
      const response = await fetch('/api/tables', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          tableNumber: parseInt(newTableNumber),
        }),
      });

      const data = await response.json();
      if (data.success) {
        setTables([...tables, data.data]);
        setNewTableNumber('');
        setIsDialogOpen(false);
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Failed to create table:', error);
      alert('Failed to create table');
    } finally {
      setCreating(false);
    }
  };

  const downloadQR = (tableNumber: number, qrData: string) => {
    const link = document.createElement('a');
    link.href = qrData;
    link.download = `table-${tableNumber}-qr.png`;
    link.click();
  };

  const regenerateQR = async (tableId: string) => {
    try {
      const response = await fetch('/api/tables', {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tableId, regenerateQR: true }),
      });

      const data = await response.json();
      if (data.success) {
        setTables(tables.map(table => table._id === tableId ? data.data : table));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Failed to regenerate QR:', error);
      alert('Failed to regenerate QR code');
    }
  };

  const deleteTable = async (tableId: string) => {
    try {
      const response = await fetch(`/api/tables?id=${tableId}`, { method: 'DELETE' });
      const data = await response.json();
      if (data.success) {
        setTables(tables.filter(table => table._id !== tableId));
      } else {
        alert(data.message);
      }
    } catch (error) {
      console.error('Failed to delete table:', error);
      alert('Failed to delete table');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 space-y-6">
        <div className="max-w-7xl mx-auto">
          <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6 sm:p-8">
            <h1 
              className="text-2xl sm:text-4xl font-bold tracking-tight mb-2"
              style={{ color: '#7d853a' }}
            >
              QR Code Management
            </h1>
            <p className="text-gray-600 font-medium">Generate and manage QR codes for tables and menus</p>
          </div>
          <div className="mt-6 rounded-2xl border-2 border-gray-200 bg-white shadow-md p-6">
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
              <p className="text-gray-900 text-base font-bold mb-2">Loading Tables</p>
              <p className="text-gray-500 text-sm">Please wait...</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-4 sm:p-6 lg:p-8 space-y-6">
      {/* Header + Add Button */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
          <div className="relative w-full lg:flex-1">
            <div className="relative rounded-2xl border-2 border-gray-200 bg-white shadow-lg p-6">
              <h1 
                className="text-2xl sm:text-4xl font-bold tracking-tight mb-2"
                style={{ color: '#7d853a' }}
              >
                QR Code Management
              </h1>
              <p className="text-gray-600 font-medium">Generate and manage QR codes for tables and menus</p>
              
              {/* Info Pills */}
              <div className="flex flex-wrap gap-2 mt-4">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                  <QrCode className="w-3 h-3" style={{ color: '#7d853a' }} />
                  <span className="text-xs font-semibold text-gray-700">Digital Menu</span>
                </div>
                <div className="inline-flex items-center gap-2 px-3 py-1.5 bg-gray-50 border border-gray-200 rounded-xl">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" style={{ color: '#7d853a' }}>
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  <span className="text-xs font-semibold text-gray-700">Easy Setup</span>
                </div>
              </div>
            </div>
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                className="gap-2 w-full sm:w-auto lg:w-auto text-white shadow-md font-bold rounded-xl"
                style={{ backgroundColor: '#7d853a' }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
              >
                <Plus size={20} />
                Add Table
              </Button>
            </DialogTrigger>
            <DialogContent className="max-w-sm sm:max-w-md rounded-2xl border-2 border-gray-200 bg-white shadow-2xl">
              <DialogHeader>
                <DialogTitle className="font-bold text-gray-900">
                  Add New Table
                </DialogTitle>
                <DialogDescription className="text-gray-600 font-medium">
                  Enter a table number to create a new table with an automatically generated QR code.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="tableNumber" className="text-gray-900 font-bold text-sm">Table Number</Label>
                  <Input
                    id="tableNumber"
                    type="number"
                    value={newTableNumber}
                    onChange={(e) => setNewTableNumber(e.target.value)}
                    placeholder="Enter table number"
                    className="border-2 border-gray-200 bg-white focus-visible:border-gray-400 rounded-xl font-medium"
                  />
                </div>
                <Button 
                  onClick={createTable} 
                  disabled={creating} 
                  className="w-full text-white shadow-md font-bold rounded-xl"
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#6b7230'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#7d853a'}
                >
                  {creating ? 'Creating...' : 'Create Table'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>

        {/* Table Cards */}
        <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6 w-full">
          {tables.map((table) => (
            <div
              key={table._id}
              className="rounded-2xl border-2 border-gray-200 bg-white shadow-md p-4 sm:p-6 flex flex-col justify-between hover:shadow-lg transition-all"
            >
              <div className="flex flex-wrap justify-between items-center mb-4 gap-3">
                <div className="flex items-center gap-2">
                  <div 
                    className="p-2 rounded-xl text-white border-2"
                    style={{ backgroundColor: '#7d853a', borderColor: '#7d853a' }}
                  >
                    <QrCode size={20} />
                  </div>
                  <h3 
                    className="text-lg font-bold"
                    style={{ color: '#7d853a' }}
                  >
                    Table {table.tableNumber}
                  </h3>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border-2 ${
                    table.status === 'available'
                      ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                      : 'bg-rose-100 text-rose-800 border-rose-300'
                  }`}
                >
                  {table.status}
                </span>
              </div>

              <div className="flex justify-center mb-4">
                <img
                  src={table.qrCodeData}
                  alt={`QR Code for Table ${table.tableNumber}`}
                  className="w-28 h-28 sm:w-32 sm:h-32 object-contain rounded-xl border-2 border-gray-200 bg-gray-50"
                />
              </div>

              <div className="text-center space-y-3">
                <p className="text-sm text-gray-700 font-medium break-all px-2">{table.qrCodeUrl}</p>

                {/* Responsive Button Group */}
                <div className="flex flex-wrap gap-2 justify-center">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => regenerateQR(table._id)}
                    className="flex-1 min-w-[100px] sm:min-w-[120px] gap-2 border-2 border-blue-200 text-blue-700 hover:text-white hover:bg-blue-600 rounded-lg font-bold"
                  >
                    <RefreshCw size={16} />
                    Regenerate
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadQR(table.tableNumber, table.qrCodeData)}
                    className="flex-1 min-w-[100px] sm:min-w-[120px] gap-2 border-2 border-green-200 text-green-700 hover:text-white hover:bg-green-600 rounded-lg font-bold"
                  >
                    <Download size={16} />
                    Download
                  </Button>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button
                        variant="outline"
                        size="sm"
                        className="flex-1 min-w-[100px] sm:min-w-[120px] gap-2 border-2 border-red-200 text-red-700 hover:text-white hover:bg-red-600 rounded-lg font-bold"
                      >
                        <Trash2 size={16} />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent className="rounded-2xl border-2 border-red-200 bg-white">
                      <AlertDialogHeader>
                        <AlertDialogTitle className="font-bold text-gray-900">Delete Table</AlertDialogTitle>
                        <AlertDialogDescription className="text-gray-700 font-medium">
                          Are you sure you want to delete Table {table.tableNumber}? This action cannot be undone and will permanently remove the table and its QR code.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel className="border-2 border-gray-300 font-bold rounded-xl">Cancel</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={() => deleteTable(table._id)}
                          className="bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl"
                        >
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </div>
          ))}
        </div>

        {tables.length === 0 && (
          <div className="mt-6 rounded-2xl border-2 border-gray-200 bg-white p-12 text-center shadow-md">
            <div 
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-4"
              style={{ backgroundColor: '#f4f5e7' }}
            >
              <QrCode className="h-10 w-10" style={{ color: '#7d853a' }} />
            </div>
            <p className="text-gray-900 text-base font-bold mb-2">No tables found</p>
            <p className="text-gray-500 text-sm font-medium">Add your first table to generate QR codes</p>
          </div>
        )}
      </div>
    </div>
  );
}
