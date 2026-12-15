import type Order from './models/OrderModel';

export interface OrderLine {
  name: string;
  quantity: number;
  price: number;
  image?: string | null;
}

const money = new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' });
const escape = (value: string | number) => String(value)
  .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function productPhoto(image: OrderLine['image']) {
  if (!image) return '';
  try {
    const url = new URL(image);
    if (url.protocol !== 'https:' || url.username || url.password) return '';
    return `<td width="64" style="padding:10px 0;border-bottom:1px solid #e5e9ed">
      <img src="${escape(url.href)}" alt="" width="52" style="display:block;width:52px;height:auto;border-radius:6px">
    </td>`;
  } catch {
    return '';
  }
}

export type ShopMessage = Pick<Order, 'customer_name' | 'phone' | 'address' | 'total_amount'> &
  Partial<Pick<Order, 'id' | 'created_at'>>;

export function renderOrderEmail(order: ShopMessage, items: OrderLine[]) {
  const phone = order.phone.replace(/\D/g, '');
  const isContact = order.id === undefined;
  const title = order.id === undefined ? 'Yêu cầu liên hệ đặt hàng' : 'Đơn hàng mới #' + escape(order.id);
  const date = order.created_at?.toLocaleString('vi-VN', {
    timeZone: 'Asia/Ho_Chi_Minh', hour: '2-digit', minute: '2-digit',
    day: '2-digit', month: '2-digit', year: 'numeric',
  });
  const rows = items.map(item => {
    const photo = productPhoto(item.image);
    return `<tr>
    ${photo}
    <td colspan="${photo ? 1 : 2}" style="padding:10px 8px 10px 0;border-bottom:1px solid #e5e9ed;overflow-wrap:anywhere">
      <strong>${escape(item.name)}</strong><br>
      <span style="font-size:13px;color:#596a79">${item.quantity} × ${money.format(item.price)}</span>
    </td>
    <td align="right" style="padding:10px 0;border-bottom:1px solid #e5e9ed;font-weight:bold;white-space:nowrap">${money.format(item.price * item.quantity)}</td>
  </tr>`;
  }).join('');
  const table = 'role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0"';
  const label = 'width="112" valign="top" style="padding:8px 8px 8px 0;color:#52677d;font-size:14px;line-height:24px"';
  const value = 'padding:8px 0;line-height:24px;overflow-wrap:anywhere;word-break:break-word';
  return `<!doctype html>
<html lang="vi">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<style>
@media only screen and (max-width:480px){
  .page{padding:18px 14px!important}
  .recipient{padding:2px 16px 16px!important}
  .contact td{display:block!important;width:auto!important;padding:0!important}
  .contact td:first-child{padding-top:12px!important}
  .lines{font-size:13px!important}
  .lines img{width:40px!important}
  .lines td[width]{width:48px!important}
}
</style>
</head>
<body style="margin:0;background:#fff;color:#192f45;font:16px/1.5 -apple-system,BlinkMacSystemFont,Arial,sans-serif">
<div style="display:none;max-height:0;overflow:hidden">${title} · ${items.reduce((n,i)=>n+i.quantity,0)} sản phẩm · ${money.format(order.total_amount)}</div>
<table ${table}><tr><td align="center" class="page" style="padding:26px 24px">
<table ${table} style="max-width:560px;text-align:left">
<tr><td style="padding:0 0 16px">
  <div style="color:#576a7b;font-size:13px"><strong style="color:#b74710">Gas Khánh Vân</strong>${date ? ' · ' + date : ''}</div>
  <div style="font-size:21px;font-weight:bold;margin-top:4px;letter-spacing:-0.3px">${title}</div>
</td></tr>
<tr><td class="recipient" bgcolor="#f0f6fc" style="padding:10px 20px;background:#f0f6fc;border-radius:12px">
  <table ${table} class="contact">
    <tr>
      <td ${label}>${isContact ? 'Khách hàng' : 'Người nhận'}</td>
      <td style="${value}"><h1 style="margin:0;font-size:20px;line-height:24px">${escape(order.customer_name)}</h1></td>
    </tr>
    <tr>
      <td ${label}>Số điện thoại</td>
      <td style="${value}">
        <a href="tel:${phone}" style="display:inline-block;font-size:23px;line-height:28px;font-weight:bold;color:#0759a7;white-space:nowrap;text-decoration:none">${escape(order.phone)}</a>
        <a href="sms:${phone}" style="display:inline-block;margin-left:12px;color:#185986;font-size:14px">Nhắn SMS</a>
      </td>
    </tr>
    <tr>
      <td ${label}>${isContact ? 'Địa chỉ' : 'Địa chỉ giao'}</td>
      <td style="${value};font-size:16px">${escape(order.address)}<br>
        <a href="https://www.google.com/maps/search/?api=1&amp;query=${encodeURIComponent(order.address)}" style="color:#185986;font-size:14px">Xem bản đồ</a>
      </td>
    </tr>
  </table>
</td></tr>
<tr><td>
  <h2 style="font-size:16px;margin:24px 0 4px">${isContact ? 'Sản phẩm quan tâm' : 'Chi tiết đơn hàng'}</h2>
  <table ${table} class="lines" style="font-size:14px">${rows}</table>
  <table ${table}><tr>
    <td style="padding:15px 0;font-weight:bold">${isContact ? 'Tạm tính' : 'Tổng tiền'}</td>
    <td align="right" style="padding:15px 0;font-size:20px;font-weight:bold;color:#b74710">${money.format(order.total_amount)}</td>
  </tr></table>
</td></tr>
</table>
</td></tr></table>
</body></html>`;
}
