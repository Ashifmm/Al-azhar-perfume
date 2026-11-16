import React from 'react';
import { X, Printer, Download, CheckCircle2, Phone, MapPin } from 'lucide-react';
import { ConfirmedOrder } from '../types/perfume';
import { useStore } from '../context/StoreContext';
import { BrandCrest } from './BrandCrest';

interface OrderReceiptModalProps {
  order: ConfirmedOrder | null;
  onClose: () => void;
}

export const OrderReceiptModal: React.FC<OrderReceiptModalProps> = ({ order, onClose }) => {
  const { storeSettings, formatINR } = useStore();

  if (!order) return null;

  const computedSubtotal =
    order.subtotal > 0
      ? order.subtotal
      : order.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const handlePrintReceipt = () => {
    window.print();
  };

  const handleDownloadStandaloneReceipt = () => {
    const itemRowsHtml = order.orderItems
      .map(
        (item, idx) => `
        <tr>
          <td style="padding: 10px 8px; border-bottom: 1px solid #E6DCB8; font-size: 13px;">${idx + 1}. <strong>${item.productTitle}</strong></td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #E6DCB8; font-size: 13px; text-align: center;">${item.sizeMl}ml Flacon</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #E6DCB8; font-size: 13px; text-align: center;">${item.quantity}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #E6DCB8; font-size: 13px; text-align: right;">${formatINR(item.price)}</td>
          <td style="padding: 10px 8px; border-bottom: 1px solid #E6DCB8; font-size: 13px; text-align: right; font-weight: 700;">${formatINR(item.price * item.quantity)}</td>
        </tr>`
      )
      .join('');

    const htmlDocument = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Royal Order Receipt - ${order.orderNumber} | ${storeSettings.store_name}</title>
  <style>
    body {
      font-family: 'Georgia', serif;
      background: #FAF9F6;
      color: #1A1513;
      margin: 0;
      padding: 24px;
    }
    .receipt-box {
      max-width: 720px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 2px solid #C5A059;
      padding: 36px;
    }
    .header {
      text-align: center;
      border-bottom: 1px solid #E6DCB8;
      padding-bottom: 20px;
      margin-bottom: 24px;
    }
    .brand {
      font-size: 26px;
      letter-spacing: 0.16em;
      font-weight: bold;
      color: #1A1513;
      margin: 0;
    }
    .subtitle {
      font-size: 11px;
      letter-spacing: 0.25em;
      text-transform: uppercase;
      color: #9A752C;
      margin-top: 4px;
    }
    .badge {
      display: inline-block;
      margin-top: 12px;
      padding: 4px 14px;
      background: #F8F5EE;
      border: 1px solid #C5A059;
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #9A752C;
      font-weight: bold;
    }
    .meta-grid {
      display: flex;
      justify-content: space-between;
      gap: 20px;
      margin-bottom: 24px;
      font-family: sans-serif;
      font-size: 13px;
      line-height: 1.6;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-family: sans-serif;
      margin-bottom: 24px;
    }
    th {
      background: #F8F5EE;
      color: #9A752C;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 10px 8px;
      border-top: 1px solid #C5A059;
      border-bottom: 1px solid #C5A059;
    }
    .totals {
      width: 280px;
      margin-left: auto;
      font-family: sans-serif;
      font-size: 13px;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
    }
    .totals-final {
      border-top: 2px solid #C5A059;
      margin-top: 8px;
      padding-top: 10px;
      font-size: 16px;
      font-weight: bold;
      color: #1A1513;
    }
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #E6DCB8;
      text-align: center;
      font-size: 12px;
      color: #524E48;
      font-family: sans-serif;
    }
  </style>
</head>
<body onload="window.print()">
  <div class="receipt-box">
    <div class="header">
      <h1 class="brand">${storeSettings.store_name}</h1>
      <div class="subtitle">Haute Parfumerie Orientale · Extrait de Parfum</div>
      <div class="badge">Royal Order Receipt</div>
    </div>
    <div class="meta-grid">
      <div>
        <strong style="color:#9A752C; text-transform:uppercase; font-size:11px;">Patron Details &amp; Shipping Address</strong><br/>
        <strong>${order.customerName}</strong><br/>
        Phone: +91 ${order.phone}<br/>
        ${order.email ? `Email: ${order.email}<br/>` : ''}
        ${order.shippingAddress}<br/>
        ${order.city}, ${order.state} - ${order.pincode}
      </div>
      <div style="text-align:right;">
        <strong style="color:#9A752C; text-transform:uppercase; font-size:11px;">Receipt Metadata</strong><br/>
        <strong>Order ID:</strong> ${order.orderNumber}<br/>
        <strong>Order Date:</strong> ${order.createdAt}<br/>
        <strong>Payment Method:</strong> ${order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Online (Razorpay)'}<br/>
        <strong>Payment Status:</strong> ${order.paymentStatus}<br/>
        <strong>Order Status:</strong> ${order.orderStatus}
      </div>
    </div>
    <table>
      <thead>
        <tr>
          <th style="text-align:left;">Perfume Creation</th>
          <th style="text-align:center;">Flacon Size</th>
          <th style="text-align:center;">Qty</th>
          <th style="text-align:right;">Unit Price</th>
          <th style="text-align:right;">Line Total</th>
        </tr>
      </thead>
      <tbody>
        ${itemRowsHtml}
      </tbody>
    </table>
    <div class="totals">
      <div class="totals-row">
        <span>Items Subtotal</span>
        <span>${formatINR(computedSubtotal)}</span>
      </div>
      ${
        order.discountAmount > 0
          ? `<div class="totals-row" style="color:#9A752C;">
              <span>Privilege Discount${order.couponCode ? ` (${order.couponCode})` : ''}</span>
              <span>-${formatINR(order.discountAmount)}</span>
            </div>`
          : ''
      }
      <div class="totals-row">
        <span>Shipping Fee</span>
        <span>${order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}</span>
      </div>
      <div class="totals-row totals-final">
        <span>Final Payable Amount</span>
        <span style="color:#9A752C;">${formatINR(order.totalAmount)}</span>
      </div>
    </div>
    <div class="footer">
      <p style="font-family:'Georgia',serif; font-size:15px; color:#1A1513; font-style:italic; margin-bottom:6px;">
        "Thank you for choosing ${storeSettings.store_name}. May your chosen Extrait leave an unforgettable royal trail."
      </p>
      <p>Concierge WhatsApp: +91 ${storeSettings.whatsapp_number} · ${storeSettings.contact_email}</p>
    </div>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlDocument], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Al-Azhar-Receipt-${order.orderNumber}.html`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div
        className="fixed inset-0 bg-[#1A1513]/60 backdrop-blur-xs no-print"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl bg-white border-2 border-[#C5A059] rounded-lg overflow-hidden z-10 luxury-shadow-lg my-auto max-h-[92vh] flex flex-col">
        {/* Top Action Bar (Hidden when printing) */}
        <div className="px-4 sm:px-6 py-3.5 bg-[#F8F5EE] border-b border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2 no-print">
          <div className="flex items-center gap-2 text-xs font-semibold text-[#9A752C] uppercase tracking-wider">
            <CheckCircle2 className="w-4 h-4 text-emerald-700" />
            <span>Official Royal Order Receipt</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrintReceipt}
              className="px-3.5 py-2 bg-[#C5A059] hover:bg-[#B38E46] text-white text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
            <button
              type="button"
              onClick={handleDownloadStandaloneReceipt}
              className="px-3.5 py-2 bg-white hover:bg-[#FAF9F6] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#9A752C]" />
              <span>Download</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close receipt"
              className="p-2 text-[#524E48] hover:text-[#1A1513] rounded transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Printable A4 / Thermal Receipt Body */}
        <div
          id="printable-royal-receipt"
          className="p-6 sm:p-8 overflow-y-auto space-y-6 bg-white text-[#1A1513]"
        >
          {/* Luxury Brand Header */}
          <div className="text-center border-b border-[#E6DCB8] pb-6">
            <div className="flex justify-center mb-3">
              <BrandCrest alt={storeSettings.store_name} className="w-14 h-14" />
            </div>
            <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold tracking-[0.16em] text-[#1A1513]">
              {storeSettings.store_name}
            </h2>
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A752C] font-semibold mt-1">
              Haute Parfumerie Orientale · Extrait de Parfum
            </p>
            <div className="mt-3 inline-block px-4 py-1 rounded bg-[#F8F5EE] border border-[#C5A059] text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A752C]">
              Royal Order Receipt
            </div>
          </div>

          {/* Order Metadata & Customer Shipping Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs bg-[#FAF9F6] p-4 rounded border border-[#E6DCB8]">
            <div className="space-y-1">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A752C]">
                Customer &amp; Delivery Destination
              </p>
              <p className="font-serif-luxury text-lg font-bold text-[#1A1513]">
                {order.customerName}
              </p>
              <p className="flex items-center gap-1.5 text-[#1A1513] font-mono-tabular">
                <Phone className="w-3.5 h-3.5 text-[#C5A059] shrink-0" />
                <span>+91 {order.phone}</span>
              </p>
              {order.email && <p className="text-[#524E48]">{order.email}</p>}
              <p className="flex items-start gap-1.5 text-[#524E48] pt-1">
                <MapPin className="w-3.5 h-3.5 text-[#C5A059] shrink-0 mt-0.5" />
                <span>
                  {order.shippingAddress}, {order.city}, {order.state} —{' '}
                  <strong className="font-mono-tabular text-[#1A1513]">{order.pincode}</strong>
                </span>
              </p>
            </div>

            <div className="space-y-1.5 sm:text-right">
              <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A752C]">
                Order Particulars
              </p>
              <p>
                <span className="text-[#524E48]">Order ID: </span>
                <strong className="font-mono-tabular text-sm text-[#9A752C]">
                  {order.orderNumber}
                </strong>
              </p>
              <p>
                <span className="text-[#524E48]">Order Date: </span>
                <strong className="text-[#1A1513]">{order.createdAt}</strong>
              </p>
              <p>
                <span className="text-[#524E48]">Payment Method: </span>
                <strong className="text-[#1A1513]">
                  {order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Online Payment'}
                </strong>
              </p>
              <p>
                <span className="text-[#524E48]">Fulfillment Status: </span>
                <span className="inline-block px-2 py-0.5 rounded bg-[#F8F5EE] border border-[#C5A059] font-semibold text-[#1A1513]">
                  {order.orderStatus}
                </span>
              </p>
            </div>
          </div>

          {/* Itemized Perfumes Table */}
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#F8F5EE] border-y border-[#C5A059] text-[#9A752C] uppercase tracking-wider text-[10px]">
                  <th className="py-2.5 px-3">Perfume Creation</th>
                  <th className="py-2.5 px-3 text-center">Flacon Size</th>
                  <th className="py-2.5 px-3 text-center">Qty</th>
                  <th className="py-2.5 px-3 text-right">Price</th>
                  <th className="py-2.5 px-3 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E6DCB8]">
                {order.orderItems.map((item, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-3">
                      <p className="font-serif-luxury text-base font-bold text-[#1A1513]">
                        {item.productTitle}
                      </p>
                      <p className="text-[10px] text-[#524E48]">Extrait de Parfum</p>
                    </td>
                    <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#1A1513]">
                      {item.sizeMl}ml
                    </td>
                    <td className="py-3 px-3 text-center font-mono-tabular text-[#1A1513]">
                      {item.quantity}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tabular text-[#524E48]">
                      {formatINR(item.price)}
                    </td>
                    <td className="py-3 px-3 text-right font-mono-tabular font-bold text-[#1A1513]">
                      {formatINR(item.price * item.quantity)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Clean Non-GST Price Summary */}
          <div className="pt-2 border-t border-[#E6DCB8] flex flex-col sm:items-end">
            <div className="w-full sm:w-72 space-y-2 text-xs">
              <div className="flex justify-between text-[#524E48]">
                <span>Item Subtotal</span>
                <span className="font-mono-tabular font-semibold text-[#1A1513]">
                  {formatINR(computedSubtotal)}
                </span>
              </div>

              {order.discountAmount > 0 && (
                <div className="flex justify-between text-[#9A752C] font-medium">
                  <span>
                    Coupon Discount{order.couponCode ? ` (${order.couponCode})` : ''}
                  </span>
                  <span className="font-mono-tabular">-{formatINR(order.discountAmount)}</span>
                </div>
              )}

              <div className="flex justify-between text-[#524E48]">
                <span>Shipping Fee</span>
                <span className="font-mono-tabular font-semibold text-[#1A1513]">
                  {order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}
                </span>
              </div>

              <div className="pt-2.5 border-t-2 border-[#C5A059] flex justify-between items-baseline text-sm font-bold text-[#1A1513]">
                <span>Final Payable Amount</span>
                <span className="font-mono-tabular text-lg text-[#9A752C]">
                  {formatINR(order.totalAmount)}
                </span>
              </div>
            </div>
          </div>

          {/* Royal Thank-You Note */}
          <div className="pt-4 border-t border-[#E6DCB8] text-center space-y-1.5">
            <p className="font-serif-luxury text-base italic text-[#1A1513]">
              “Thank you for your patronage of {storeSettings.store_name}. Every flacon is hand-blended to leave a lasting royal trail.”
            </p>
            <p className="text-[11px] text-[#524E48]">
              Concierge Support: +91 {storeSettings.whatsapp_number} · {storeSettings.contact_email}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
