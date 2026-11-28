import React, { useRef } from 'react';
import { createPortal } from 'react-dom';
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
  const printIframeRef = useRef<HTMLIFrameElement | null>(null);

  if (!order) return null;

  const computedSubtotal =
    order.subtotal > 0
      ? order.subtotal
      : order.orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const buildStandaloneReceiptHtml = (autoPrint = false): string => {
    const itemRowsHtml = order.orderItems
      .map(
        (item, idx) => `
        <tr>
          <td style="padding: 11px 10px; border-bottom: 1px solid #D8C99E; font-size: 13px; color: #000000;">
            <strong>${idx + 1}. ${item.productTitle}</strong>
            <div style="font-size: 11px; color: #4A443D; margin-top: 2px;">Artisanal Fragrance Creation</div>
          </td>
          <td style="padding: 11px 10px; border-bottom: 1px solid #D8C99E; font-size: 13px; text-align: center; font-weight: 600; color: #000000;">${item.sizeMl}ml</td>
          <td style="padding: 11px 10px; border-bottom: 1px solid #D8C99E; font-size: 13px; text-align: center; font-weight: 600; color: #000000;">${item.quantity}</td>
          <td style="padding: 11px 10px; border-bottom: 1px solid #D8C99E; font-size: 13px; text-align: right; color: #000000;">${formatINR(item.price)}</td>
          <td style="padding: 11px 10px; border-bottom: 1px solid #D8C99E; font-size: 13px; text-align: right; font-weight: 700; color: #000000;">${formatINR(item.price * item.quantity)}</td>
        </tr>`
      )
      .join('');

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Royal Order Receipt - ${order.orderNumber} | ${storeSettings.store_name}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 12mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    html, body {
      font-family: 'Georgia', 'Times New Roman', serif;
      background: #FFFFFF !important;
      color: #000000 !important;
      margin: 0;
      padding: 0;
      width: 100%;
    }
    .page-wrap {
      padding: 16px;
      background: #FFFFFF;
    }
    .receipt-box {
      max-width: 720px;
      margin: 0 auto;
      background: #FFFFFF;
      border: 2px solid #9A752C;
      padding: 32px;
      color: #000000;
    }
    .header {
      text-align: center;
      border-bottom: 1.5px solid #C5A059;
      padding-bottom: 18px;
      margin-bottom: 22px;
    }
    .brand {
      font-size: 26px;
      letter-spacing: 0.16em;
      font-weight: bold;
      color: #000000;
      margin: 0;
    }
    .subtitle {
      font-size: 11px;
      letter-spacing: 0.24em;
      text-transform: uppercase;
      color: #7D5A18;
      margin-top: 5px;
      font-weight: bold;
    }
    .badge {
      display: inline-block;
      margin-top: 12px;
      padding: 5px 16px;
      background: #FAF6EC;
      border: 1px solid #9A752C;
      font-size: 11px;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: #7D5A18;
      font-weight: bold;
    }
    .meta-grid {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 24px;
      margin-bottom: 22px;
      padding: 16px;
      background: #FAF8F3;
      border: 1px solid #D8C99E;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      font-size: 13px;
      line-height: 1.6;
      color: #000000;
    }
    .meta-col {
      flex: 1;
    }
    .meta-label {
      color: #7D5A18;
      text-transform: uppercase;
      font-size: 10px;
      letter-spacing: 0.14em;
      font-weight: 700;
      display: block;
      margin-bottom: 4px;
    }
    table {
      width: 100%;
      border-collapse: collapse;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      margin-bottom: 22px;
      color: #000000;
    }
    th {
      background: #F4EFE2;
      color: #6B4C1B;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.08em;
      padding: 10px;
      border-top: 1.5px solid #9A752C;
      border-bottom: 1.5px solid #9A752C;
      font-weight: 700;
    }
    .totals-wrap {
      display: flex;
      justify-content: flex-end;
      border-top: 1px solid #D8C99E;
      padding-top: 14px;
    }
    .totals {
      width: 300px;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
      font-size: 13px;
      color: #000000;
    }
    .totals-row {
      display: flex;
      justify-content: space-between;
      padding: 6px 0;
      color: #000000;
    }
    .totals-final {
      border-top: 2px solid #9A752C;
      margin-top: 8px;
      padding-top: 10px;
      font-size: 16px;
      font-weight: 800;
      color: #000000;
    }
    .footer {
      margin-top: 28px;
      padding-top: 16px;
      border-top: 1px solid #D8C99E;
      text-align: center;
      font-size: 12px;
      color: #2B2623;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Arial, sans-serif;
    }
  </style>
</head>
<body${autoPrint ? ' onload="setTimeout(function(){window.focus();window.print();},150);"' : ''}>
  <div class="page-wrap">
    <div class="receipt-box">
      <div class="header">
        <h1 class="brand">${storeSettings.store_name}</h1>
        <div class="subtitle">Haute Parfumerie Orientale · Extrait de Parfum &amp; Pure Attars</div>
        <div class="badge">Official Royal Order Receipt</div>
      </div>

      <div class="meta-grid">
        <div class="meta-col">
          <span class="meta-label">Customer &amp; Delivery Destination</span>
          <strong style="font-size:15px; color:#000000;">${order.customerName}</strong><br/>
          <strong>Phone:</strong> +91 ${order.phone}<br/>
          ${order.email ? `<strong>Email:</strong> ${order.email}<br/>` : ''}
          <strong>Address:</strong> ${order.shippingAddress}, ${order.city}, ${order.state} — <strong>${order.pincode}</strong>
        </div>
        <div class="meta-col" style="text-align:right;">
          <span class="meta-label">Order Particulars</span>
          <strong>Order ID:</strong> <span style="color:#7D5A18; font-weight:800;">${order.orderNumber}</span><br/>
          <strong>Order Date:</strong> ${order.createdAt}<br/>
          <strong>Payment Method:</strong> ${order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online (Paid)'}<br/>
          ${order.paymentId ? `<strong>Payment ID:</strong> <span style="font-family:monospace; color:#047857; font-weight:700;">${order.paymentId}</span><br/>` : ''}
          <strong>Payment Status:</strong> ${order.paymentStatus}<br/>
          <strong>Fulfillment Status:</strong> ${order.orderStatus}
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th style="text-align:left;">Perfume / Attar Creation</th>
            <th style="text-align:center;">Bottle Size</th>
            <th style="text-align:center;">Qty</th>
            <th style="text-align:right;">Unit Price</th>
            <th style="text-align:right;">Amount</th>
          </tr>
        </thead>
        <tbody>
          ${itemRowsHtml}
        </tbody>
      </table>

      <div class="totals-wrap">
        <div class="totals">
          <div class="totals-row">
            <span>Items Subtotal</span>
            <strong>${formatINR(computedSubtotal)}</strong>
          </div>
          ${
            order.discountAmount > 0
              ? `<div class="totals-row" style="color:#7D5A18; font-weight:600;">
                  <span>Privilege Discount${order.couponCode ? ` (${order.couponCode})` : ''}</span>
                  <span>-${formatINR(order.discountAmount)}</span>
                </div>`
              : ''
          }
          <div class="totals-row">
            <span>Shipping Charge</span>
            <strong>${order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}</strong>
          </div>
          <div class="totals-row totals-final">
            <span>Total Payable Amount</span>
            <span style="color:#7D5A18;">${formatINR(order.totalAmount)}</span>
          </div>
        </div>
      </div>

      <div class="footer">
        <p style="font-family:'Georgia',serif; font-size:15px; color:#000000; font-style:italic; margin: 0 0 6px 0;">
          “Thank you for your patronage of ${storeSettings.store_name}. Every flacon is hand-blended to leave a lasting royal trail.”
        </p>
        <p style="margin:0;">Concierge Support: +91 ${storeSettings.whatsapp_number} · ${storeSettings.contact_email}</p>
      </div>
    </div>
  </div>
</body>
</html>`;
  };

  const handlePrintReceipt = () => {
    try {
      const iframe = printIframeRef.current;
      if (iframe && iframe.contentWindow && iframe.contentDocument) {
        const htmlDoc = buildStandaloneReceiptHtml(false);
        iframe.contentDocument.open();
        iframe.contentDocument.write(htmlDoc);
        iframe.contentDocument.close();

        setTimeout(() => {
          try {
            iframe.contentWindow?.focus();
            iframe.contentWindow?.print();
          } catch {
            window.print();
          }
        }, 180);
        return;
      }
    } catch {
      // Fallback to top-level portal window.print()
    }
    window.print();
  };

  const handleDownloadStandaloneReceipt = () => {
    const htmlDocument = buildStandaloneReceiptHtml(true);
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

  const receiptInnerContent = (
    <div className="p-6 sm:p-8 space-y-6 bg-white text-[#1A1513]">
      {/* Luxury Brand Header */}
      <div className="text-center border-b border-[#C5A059] pb-6">
        <div className="flex justify-center mb-3">
          <BrandCrest alt={storeSettings.store_name} className="w-14 h-14" />
        </div>
        <h2 className="font-serif-luxury text-2xl sm:text-3xl font-bold tracking-[0.16em] text-[#1A1513]">
          {storeSettings.store_name}
        </h2>
        <p className="text-[10px] uppercase tracking-[0.26em] text-[#9A752C] font-semibold mt-1">
          Haute Parfumerie Orientale · Extrait de Parfum &amp; Pure Attars
        </p>
        <div className="mt-3 inline-block px-4 py-1 rounded bg-[#F8F5EE] border border-[#C5A059] text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A752C]">
          Official Royal Order Receipt
        </div>
      </div>

      {/* Order Metadata & Customer Shipping Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs bg-[#FAF9F6] p-4 rounded border border-[#C5A059]/60">
        <div className="space-y-1">
          <p className="text-[10px] font-bold uppercase tracking-widest text-[#9A752C]">
            Customer &amp; Delivery Destination
          </p>
          <p className="font-serif-luxury text-lg font-bold text-[#1A1513]">
            {order.customerName}
          </p>
          <p className="flex items-center gap-1.5 text-[#1A1513] font-mono-tabular font-semibold">
            <Phone className="w-3.5 h-3.5 text-[#9A752C] shrink-0" />
            <span>+91 {order.phone}</span>
          </p>
          {order.email && <p className="text-[#1A1513]">{order.email}</p>}
          <p className="flex items-start gap-1.5 text-[#1A1513] pt-1">
            <MapPin className="w-3.5 h-3.5 text-[#9A752C] shrink-0 mt-0.5" />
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
              {order.paymentMethod === 'COD' ? 'Cash on Delivery (COD)' : 'Razorpay Online (Paid)'}
            </strong>
          </p>
          {order.paymentId && (
            <p>
              <span className="text-[#524E48]">Payment ID: </span>
              <strong className="font-mono-tabular text-emerald-700">{order.paymentId}</strong>
            </p>
          )}
          <p>
            <span className="text-[#524E48]">Fulfillment Status: </span>
            <span className="inline-block px-2 py-0.5 rounded bg-[#F8F5EE] border border-[#C5A059] font-semibold text-[#1A1513]">
              {order.orderStatus}
            </span>
          </p>
        </div>
      </div>

      {/* Itemized Perfumes & Attars Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[#F8F5EE] border-y border-[#C5A059] text-[#9A752C] uppercase tracking-wider text-[10px]">
              <th className="py-2.5 px-3">Perfume / Attar Creation</th>
              <th className="py-2.5 px-3 text-center">Bottle Size</th>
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
                  <p className="text-[10px] text-[#524E48]">Artisanal Fragrance Creation</p>
                </td>
                <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#1A1513]">
                  {item.sizeMl}ml
                </td>
                <td className="py-3 px-3 text-center font-mono-tabular font-semibold text-[#1A1513]">
                  {item.quantity}
                </td>
                <td className="py-3 px-3 text-right font-mono-tabular text-[#1A1513]">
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

      {/* Clean Non-GST Price Summary (Strictly Zero Tax / Zero GST Fields) */}
      <div className="pt-2 border-t border-[#E6DCB8] flex flex-col sm:items-end">
        <div className="w-full sm:w-72 space-y-2 text-xs">
          <div className="flex justify-between text-[#1A1513]">
            <span>Item Subtotal</span>
            <span className="font-mono-tabular font-semibold text-[#1A1513]">
              {formatINR(computedSubtotal)}
            </span>
          </div>

          {order.discountAmount > 0 && (
            <div className="flex justify-between text-[#9A752C] font-semibold">
              <span>
                Privilege Discount{order.couponCode ? ` (${order.couponCode})` : ''}
              </span>
              <span className="font-mono-tabular">-{formatINR(order.discountAmount)}</span>
            </div>
          )}

          <div className="flex justify-between text-[#1A1513]">
            <span>Shipping Charge</span>
            <span className="font-mono-tabular font-semibold text-[#1A1513]">
              {order.shippingFee === 0 ? 'Complimentary' : formatINR(order.shippingFee)}
            </span>
          </div>

          <div className="pt-2.5 border-t-2 border-[#C5A059] flex justify-between items-baseline text-sm font-bold text-[#1A1513]">
            <span>Total Payable Amount</span>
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
  );

  return (
    <>
      <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 overflow-y-auto no-print">
        <div
          className="fixed inset-0 bg-[#1A1513]/60 backdrop-blur-xs"
          onClick={onClose}
        />

        <div className="relative w-full max-w-2xl bg-white border-2 border-[#C5A059] rounded-lg overflow-hidden z-10 luxury-shadow-lg my-auto max-h-[92vh] flex flex-col">
          {/* Top Action Bar */}
          <div className="px-4 sm:px-6 py-3.5 bg-[#F8F5EE] border-b border-[#E6DCB8] flex flex-wrap items-center justify-between gap-2">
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
                <span>Print / Save as PDF</span>
              </button>
              <button
                type="button"
                onClick={handleDownloadStandaloneReceipt}
                className="px-3.5 py-2 bg-white hover:bg-[#FAF9F6] border border-[#C5A059] text-[#1A1513] text-xs font-semibold uppercase tracking-wider rounded flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-[#9A752C]" />
                <span>Download HTML</span>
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

          {/* Interactive Scrollable Preview Inside Modal */}
          <div className="overflow-y-auto">{receiptInnerContent}</div>

          {/* Dedicated Hidden Iframe Print Engine */}
          <iframe
            ref={printIframeRef}
            title="Royal Receipt Print Frame"
            className="hidden w-0 h-0 border-0"
          />
        </div>
      </div>

      {/* Top-Level Unclipped Portal for Native Print / Save as PDF Fallback */}
      {typeof document !== 'undefined' &&
        createPortal(
          <div id="printable-royal-receipt-portal">
            <div className="max-w-[740px] mx-auto border-2 border-[#9A752C] bg-white text-black">
              {receiptInnerContent}
            </div>
          </div>,
          document.body
        )}
    </>
  );
};
