'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowLeft, MessageCircle, CheckCircle, Copy } from 'lucide-react';
import { QRCodeSVG as QRCode } from 'qrcode.react';
import Navbar from '@/components/Navbar';
import { useCart } from '@/contexts/CartContext';

interface OrderItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image_url?: string;
  selectedVariant?: {
    label: string;
    price: number;
  };
}

interface OrderData {
  userId?: string;
  name: string;
  phone: string;
  email?: string;
  orderType: 'dine-in' | 'takeaway' | 'delivery';
  tableNumber?: string;
  deliveryAddress?: string;
  deliveryNotes?: string;
  items: OrderItem[];
  subtotal: number;
  gst: number;
  discountAmount: number;
  total: number;
  couponCode?: string;
  couponId?: string;
  couponDiscountType?: 'percentage' | 'fixed';
  couponDiscountValue?: number;
}

const UPI_ID = process.env.NEXT_PUBLIC_UPI_ID || 'merchant@upi';

export default function CheckoutClient() {
  const router = useRouter();
  const { clearCart } = useCart();
  const [orderData, setOrderData] = useState<OrderData | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [paymentConfirmed, setPaymentConfirmed] = useState(false);
  const [orderError, setOrderError] = useState('');
  const [copiedUPI, setCopiedUPI] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'cash'>('cash');

  useEffect(() => {
    const storedOrder = localStorage.getItem('pendingOrder');
    if (storedOrder) {
      try {
        setOrderData(JSON.parse(storedOrder));
      } catch (error) {
        console.error('Failed to parse order data:', error);
        router.push('/cart');
      }
    } else {
      router.push('/cart');
    }
  }, [router]);

  const handleCopyUPI = () => {
    navigator.clipboard.writeText(UPI_ID);
    setCopiedUPI(true);
    setTimeout(() => setCopiedUPI(false), 2000);
  };

  const getUPIQRValue = () => {
    return `upi://pay?pa=${UPI_ID}&pn=Restaurant&am=${orderData?.total}&tr=${orderData?.phone}`;
  };

  const handleConfirmPayment = async () => {
    if (!orderData || isSubmitting) return;

    try {
      setIsSubmitting(true);
      setOrderError('');

      if (!orderData.items || orderData.items.length === 0) {
        throw new Error('Cart is empty. Please add items before checkout.');
      }

      const validatedItems = orderData.items.map((item: OrderItem) => {
        if (!item.id || !item.name || typeof item.price !== 'number' || typeof item.quantity !== 'number') {
          throw new Error(`Invalid item data: ${item.name || 'Unknown item'}`);
        }
        return {
          id: item.id,
          name: item.name,
          price: Number(item.price),
          quantity: Number(item.quantity),
          image_url: item.image_url || undefined,
          variantLabel: item.selectedVariant?.label,
          variantPrice: item.selectedVariant?.price,
        };
      });

      const subtotal = Number(orderData.subtotal);
      const gst = Number(orderData.gst);
      const discountAmount = Number(orderData.discountAmount);
      const total = Number(orderData.total);

      if (isNaN(subtotal) || isNaN(gst) || isNaN(total)) {
        throw new Error('Invalid price values. Please refresh and try again.');
      }

      const orderPayload = {
        userId: orderData.userId,
        customerName: orderData.name?.trim(),
        customerPhone: orderData.phone?.trim(),
        customerEmail: orderData.email?.trim() || undefined,
        items: validatedItems,
        orderType: orderData.orderType,
        tableNumber: orderData.orderType === 'dine-in' ? orderData.tableNumber?.trim() : undefined,
        deliveryAddress: orderData.orderType === 'delivery' ? orderData.deliveryAddress?.trim() : undefined,
        deliveryNotes: orderData.orderType === 'delivery' ? orderData.deliveryNotes?.trim() : undefined,
        subtotal,
        gst,
        discountAmount: isNaN(discountAmount) ? 0 : discountAmount,
        total,
        couponCode: orderData.couponCode,
        couponId: orderData.couponId,
        couponDiscountType: orderData.couponDiscountType,
        couponDiscountValue: orderData.couponDiscountValue,
      };

      console.log('Creating order with data:', JSON.stringify(orderPayload, null, 2));

      const orderResponse = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderPayload),
      });

      const orderResult = await orderResponse.json();

      if (!orderResponse.ok) {
        const errorMessage = orderResult.errors?.length > 0
          ? `Validation error: ${orderResult.errors.join(', ')}`
          : orderResult.message || 'Failed to create order';
        throw new Error(errorMessage);
      }

      console.log('Order created successfully:', orderResult.data);
      const orderId = orderResult.data._id;

      const paymentPayload = {
        createPayment: true,
        payment: {
          method: paymentMethod === 'upi' ? 'UPI' : 'Cash',
          status: paymentMethod === 'upi' ? 'UPI-completed' : 'Pending',
          amount: total,
        },
      };

      console.log('Adding payment to order:', orderId, JSON.stringify(paymentPayload, null, 2));

      const paymentResponse = await fetch(`/api/orders/${orderId}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(paymentPayload),
      });

      const paymentResult = await paymentResponse.json();

      if (!paymentResponse.ok) {
        const errorMessage = paymentResult.message || 'Failed to add payment';
        throw new Error(errorMessage);
      }

      console.log('Payment added successfully:', paymentResult.data);

      if (orderData.orderType === 'dine-in' && orderData.tableNumber) {
        try {
          const tablesResponse = await fetch('/api/tables');
          const tablesData = await tablesResponse.json();

          if (tablesData.success && tablesData.data) {
            const table = tablesData.data.find(
              (t: any) => t.tableNumber.toString() === orderData.tableNumber?.toString()
            );

            if (table && table._id) {
              const tableUpdateResponse = await fetch('/api/tables', {
                method: 'PUT',
                headers: {
                  'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                  tableId: table._id,
                  status: 'occupied',
                }),
              });

              const tableUpdateResult = await tableUpdateResponse.json();
              if (tableUpdateResult.success) {
                console.log('Table marked as occupied:', tableUpdateResult.data);
              } else {
                console.warn('Failed to mark table as occupied:', tableUpdateResult.message);
              }
            }
          }
        } catch (tableError: any) {
          console.warn('Error updating table status:', tableError.message);
        }
      }

      setPaymentConfirmed(true);
      clearCart();
      localStorage.removeItem('pendingOrder');
      localStorage.removeItem('cart');
      localStorage.removeItem('cartId');

      if (typeof window !== 'undefined') {
        const newOrderEvent = {
          type: 'NEW_ORDER_PLACED',
          orderId: orderId,
          timestamp: Date.now(),
        };
        localStorage.setItem('newOrderNotification', JSON.stringify(newOrderEvent));
        window.dispatchEvent(
          new CustomEvent('newOrderPlaced', {
            detail: newOrderEvent,
          })
        );
      }

      setTimeout(() => {
        router.push('/orders');
      }, 2000);
    } catch (error: any) {
      console.error('Error placing order:', error);
      setOrderError(error.message || 'Failed to place order. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePrintBill = () => {
    if (!orderData) return;

    try {
      const element = document.getElementById('bill-content');
      if (!element) return;

      const printWindow = window.open('', '', 'width=800,height=600');
      if (printWindow) {
        printWindow.document.write('<html><head><title>Order Bill</title>');
        printWindow.document.write('<style>');
        printWindow.document.write('body { font-family: Arial, sans-serif; margin: 20px; }');
        printWindow.document.write('.bill-header { text-align: center; margin-bottom: 20px; }');
        printWindow.document.write('.bill-header h2 { margin: 0; font-size: 20px; }');
        printWindow.document.write('.section { margin-bottom: 20px; }');
        printWindow.document.write('.section h3 { margin: 10px 0; font-size: 14px; border-bottom: 1px solid #ccc; padding-bottom: 5px; }');
        printWindow.document.write('.details-row { display: flex; justify-content: space-between; padding: 5px 0; font-size: 13px; }');
        printWindow.document.write('.label { font-weight: bold; }');
        printWindow.document.write('.total-row { display: flex; justify-content: space-between; padding: 8px 0; font-weight: bold; border-top: 2px solid #000; margin-top: 10px; }');
        printWindow.document.write('</style>');
        printWindow.document.write('</head><body>');
        printWindow.document.write('<div class="bill-header"><h2>Order Bill</h2></div>');
        printWindow.document.write('<div class="section"><h3>Customer Details</h3>');
        printWindow.document.write(`<div class="details-row"><span class="label">Name:</span><span>${orderData.name}</span></div>`);
        printWindow.document.write(`<div class="details-row"><span class="label">Phone:</span><span>${orderData.phone}</span></div>`);
        if (orderData.email) {
          printWindow.document.write(`<div class="details-row"><span class="label">Email:</span><span>${orderData.email}</span></div>`);
        }
        printWindow.document.write(`<div class="details-row"><span class="label">Date:</span><span>${new Date().toLocaleDateString('en-US', {
          weekday: 'long',
          year: 'numeric',
          month: 'long',
          day: 'numeric'
        })}</span></div>`);
        printWindow.document.write(`<div class="details-row"><span class="label">Type:</span><span>${orderData.orderType.charAt(0).toUpperCase() + orderData.orderType.slice(1)}</span></div>`);
        printWindow.document.write(`<div class="details-row"><span class="label">Payment:</span><span>${paymentMethod.toUpperCase()}</span></div>`);
        if (orderData.orderType === 'dine-in') {
          printWindow.document.write(`<div class="details-row"><span class="label">Table:</span><span>${orderData.tableNumber}</span></div>`);
        }
        if (orderData.orderType === 'delivery') {
          printWindow.document.write(`<div class="details-row"><span class="label">Address:</span><span>${orderData.deliveryAddress}</span></div>`);
        }
        printWindow.document.write('</div>');
        
        printWindow.document.write('<div class="section"><h3>Items</h3>');
        orderData.items.forEach((item) => {
          printWindow.document.write(`<div class="details-row"><span>${item.name} (₹${item.price} x ${item.quantity})</span><span>₹${(item.price * item.quantity).toFixed(0)}</span></div>`);
        });
        printWindow.document.write('</div>');
        
        printWindow.document.write('<div class="section"><h3>Bill Summary</h3>');
        printWindow.document.write(`<div class="details-row"><span>Subtotal</span><span>₹${orderData.subtotal.toFixed(0)}</span></div>`);
        printWindow.document.write(`<div class="details-row"><span>GST (5%)</span><span>₹${orderData.gst.toFixed(0)}</span></div>`);
        if (orderData.discountAmount > 0) {
          printWindow.document.write(`<div class="details-row"><span style="color: green;">Discount</span><span style="color: green;">-₹${orderData.discountAmount.toFixed(0)}</span></div>`);
        }
        printWindow.document.write(`<div class="total-row"><span>Total</span><span>₹${orderData.total.toFixed(0)}</span></div>`);
        printWindow.document.write('</div>');
        
        printWindow.document.write('</body></html>');
        printWindow.document.close();
        printWindow.print();
      }
    } catch (error) {
      console.error('Error printing bill:', error);
    }
  };

  const handleShareWhatsApp = () => {
    if (!orderData) return;

    const itemsList = orderData.items.map((item) => `• ${item.name} (₹${item.price} x ${item.quantity})`).join('\n');
    const orderType = orderData.orderType.charAt(0).toUpperCase() + orderData.orderType.slice(1);
    const adminPhone = process.env.NEXT_PUBLIC_ADMIN_PHONE_NUMBER || '6306438696';

    const message = `📋 New Order Received\n\n👤 Customer Details:\nName: ${orderData.name}\nPhone: ${orderData.phone}\n${orderData.email ? `Email: ${orderData.email}\n` : ''}Order Type: ${orderType}\nPayment Method: ${paymentMethod.toUpperCase()}\n${orderData.orderType === 'dine-in' ? `Table: ${orderData.tableNumber}\n` : ''}${orderData.orderType === 'delivery' ? `Address: ${orderData.deliveryAddress}\n` : ''}\n📦 Items:\n${itemsList}\n\n💰 Payment Details:\nSubtotal: ₹${orderData.subtotal.toFixed(0)}\nGST (5%): ₹${orderData.gst.toFixed(0)}\n${orderData.discountAmount > 0 ? `Discount: -₹${orderData.discountAmount.toFixed(0)}\n` : ''}Total: ₹${orderData.total.toFixed(0)}`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappURL = `https://wa.me/91${adminPhone}?text=${encodedMessage}`;
    window.open(whatsappURL, '_blank');
  };

  if (!orderData) {
    return (
      <div className="min-h-screen flex flex-col bg-gray-50">
        <Navbar />
        <div className="flex-1 flex items-center justify-center">
          <div className="text-center">
            <p className="text-gray-500">Loading order details...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gray-50">
      <Navbar />

      <div className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 md:py-8">
        <button
          onClick={() => router.push('/cart')}
          className="flex items-center text-gray-700 hover:text-gray-900 mb-6 font-semibold transition-colors"
        >
          <ArrowLeft className="h-5 w-5 mr-2" />
          Back to Cart
        </button>

        {paymentConfirmed ? (
          <div className="max-w-2xl mx-auto">
            <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-6 sm:p-8 text-center">
              <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center" style={{ backgroundColor: '#dcfce7' }}>
                <CheckCircle className="h-12 w-12 text-green-600" />
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-2">Payment Confirmed!</h2>
              <p className="text-gray-600 mb-4">Your order has been placed successfully.</p>
              <p className="text-sm text-gray-500">Redirecting to orders page...</p>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8">
            <div id="bill-content" className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-4 sm:p-6">
              <h2 className="text-xl sm:text-2xl font-bold text-gray-900 mb-4 sm:mb-6">Order Summary</h2>

              <div className="mb-6 pb-6 border-b-2 border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4 text-base">Customer Details</h3>
                <div className="space-y-2 text-sm text-gray-600">
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Name:</span>
                    <span className="text-gray-900">{orderData.name}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Phone:</span>
                    <span className="text-gray-900">{orderData.phone}</span>
                  </div>
                  {orderData.email && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Email:</span>
                      <span className="text-gray-900">{orderData.email}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Date:</span>
                    <span className="text-gray-900">{new Date().toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric'
                    })}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Type:</span>
                    <span className="px-2 py-0.5 bg-gray-100 rounded-md text-gray-900 font-medium text-xs">
                      {orderData.orderType.charAt(0).toUpperCase() + orderData.orderType.slice(1)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="font-medium text-gray-700">Payment:</span>
                    <span className="text-gray-900 font-medium">{paymentMethod.toUpperCase()}</span>
                  </div>
                  {orderData.orderType === 'dine-in' && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Table:</span>
                      <span className="text-gray-900 font-semibold">{orderData.tableNumber}</span>
                    </div>
                  )}
                  {orderData.orderType === 'delivery' && (
                    <div className="flex justify-between">
                      <span className="font-medium text-gray-700">Address:</span>
                      <span className="text-gray-900 text-right">{orderData.deliveryAddress}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="mb-6 pb-6 border-b-2 border-gray-200">
                <h3 className="font-bold text-gray-900 mb-4 text-base">Order Items</h3>
                <div className="space-y-3">
                  {orderData.items.map((item) => (
                    <div key={`${item.id}-${item.selectedVariant?.label || 'no-variant'}`} className="flex justify-between items-start gap-4 text-sm">
                      <div className="flex-1">
                        <p className="font-semibold text-gray-900">{item.name}</p>
                        {item.selectedVariant && (
                          <p className="text-gray-600 text-xs mt-1">
                            <span className="font-medium">Size/Option:</span> {item.selectedVariant.label}
                          </p>
                        )}
                        <p className="text-gray-500 text-xs mt-1">₹{item.price} × {item.quantity}</p>
                      </div>
                      <p className="font-bold text-gray-900 whitespace-nowrap">₹{(item.price * item.quantity).toFixed(0)}</p>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3 mb-6">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="font-semibold text-gray-900">₹{orderData.subtotal.toFixed(0)}</span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-gray-600">GST (5%)</span>
                  <span className="font-semibold text-gray-900">₹{orderData.gst.toFixed(0)}</span>
                </div>
                {orderData.discountAmount > 0 && (
                  <div className="flex justify-between items-center text-sm text-green-600">
                    <span>Discount</span>
                    <span className="font-semibold">-₹{orderData.discountAmount.toFixed(0)}</span>
                  </div>
                )}
                <div className="flex justify-between items-center text-lg font-bold pt-3 border-t-2 border-gray-200">
                  <span className="text-gray-900">Total</span>
                  <span style={{ color: '#7d853a' }}>₹{orderData.total.toFixed(0)}</span>
                </div>
              </div>

              <div className="p-4 rounded-xl border-2 border-gray-200 bg-gray-50 text-sm text-gray-600 mb-4">
                <p className="text-xs text-gray-500 mb-1">Order ID</p>
                <p className="font-mono font-semibold text-gray-900">{orderData.phone}-{Date.now()}</p>
              </div>

              <button
                onClick={handleShareWhatsApp}
                className="w-full inline-flex items-center justify-center gap-2 bg-green-500 hover:bg-green-600 text-white font-semibold py-3 px-4 rounded-xl transition-all duration-200 shadow-md hover:shadow-lg"
              >
                <MessageCircle className="h-4 w-4" />
                Share Order on WhatsApp
              </button>
            </div>

            <div className="space-y-6">
              <div className="bg-white rounded-2xl shadow-lg border-2 border-gray-200 p-4 sm:p-6">
                <h2 className="text-lg sm:text-xl font-bold text-gray-900 mb-4 sm:mb-6">Payment Details</h2>

                <div className="mb-6">
                  <h3 className="font-semibold text-gray-900 mb-3 text-sm">Select Payment Method</h3>
                  <div className="flex gap-3">
                    <button
                      onClick={() => setPaymentMethod('cash')}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-200 ${
                        paymentMethod === 'cash'
                          ? 'text-white shadow-md'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                      style={paymentMethod === 'cash' ? { backgroundColor: '#7d853a', borderColor: '#7d853a' } : {}}
                    >
                      Cash Payment
                    </button>
                    <button
                      onClick={() => setPaymentMethod('upi')}
                      className={`flex-1 py-3 px-4 rounded-xl border-2 font-semibold transition-all duration-200 ${
                        paymentMethod === 'upi'
                          ? 'text-white shadow-md'
                          : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'
                      }`}
                      style={paymentMethod === 'upi' ? { backgroundColor: '#7d853a', borderColor: '#7d853a' } : {}}
                    >
                      💳 UPI Payment
                    </button>
                  </div>
                </div>

                {paymentMethod === 'upi' && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">UPI Payment</h3>
                    <div className="p-4 rounded-xl border-2 border-gray-200 bg-gray-50 mb-4">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <p className="text-xs text-gray-500 mb-1">UPI ID</p>
                          <p className="font-mono font-semibold text-gray-900 text-sm">{UPI_ID}</p>
                        </div>
                        <button
                          onClick={handleCopyUPI}
                          className="p-2 hover:bg-gray-200 rounded-lg transition"
                          title="Copy UPI ID"
                        >
                          <Copy className="h-4 w-4" style={{ color: '#7d853a' }} />
                        </button>
                      </div>
                      {copiedUPI && <p className="text-xs text-green-600 font-medium">✓ Copied to clipboard!</p>}
                    </div>

                    <div className="bg-white p-4 rounded-xl border-2 border-gray-200 flex items-center justify-center mb-3">
                      <QRCode value={getUPIQRValue()} size={150} />
                    </div>
                    <p className="text-xs text-gray-500 text-center">
                      Scan QR code with any UPI app to pay
                    </p>
                  </div>
                )}

                {paymentMethod === 'cash' && (
                  <div className="mb-6">
                    <h3 className="font-semibold text-gray-900 mb-3 text-sm">Cash Payment</h3>
                    <div className="bg-green-50 p-6 rounded-xl border-2 border-green-200">
                      <div className="text-center">
                        <div className="text-5xl mb-3">💵</div>
                        <p className="text-sm text-green-800 font-bold mb-1">Cash Payment Selected</p>
                        <p className="text-xs text-green-600">Please pay in cash when you receive your order</p>
                      </div>
                    </div>
                  </div>
                )}

                <div className="mb-6 p-4 bg-gray-50 rounded-xl border-2 border-gray-200">
                  <p className="text-sm font-semibold text-gray-700 mb-1">Amount to Pay</p>
                  <p className="text-3xl font-bold" style={{ color: '#7d853a' }}>₹{orderData.total.toFixed(0)}</p>
                </div>

                <button
                  onClick={handleConfirmPayment}
                  disabled={isSubmitting}
                  className={`w-full text-white font-bold py-4 rounded-xl shadow-lg hover:shadow-xl transition-all duration-200 mb-3 ${isSubmitting ? 'opacity-70 cursor-not-allowed' : ''}`}
                  style={{ backgroundColor: '#7d853a' }}
                  onMouseEnter={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#6b7230')}
                  onMouseLeave={(e) => !isSubmitting && (e.currentTarget.style.backgroundColor = '#7d853a')}
                >
                  {isSubmitting ? 'Processing...' : `Confirm ${paymentMethod.toUpperCase()} Payment`}
                </button>

                {orderError && (
                  <div className="p-3 bg-red-50 border-2 border-red-200 rounded-xl text-red-700 text-sm font-semibold">
                    {orderError}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
