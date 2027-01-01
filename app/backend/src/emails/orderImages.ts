import fs from 'node:fs/promises';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { env } from '@/config/env';
import type { MailAttachment } from '@/config/mailer';
import type { IOrder } from '@/models/Order';
import { Product } from '@/models/Product';
import { storageService } from '@/services/storage.service';

const publicBackend = 'https://lightseagreen-donkey-692988.hostingersite.com';
const maxImageBytes = 1024 * 1024;
const maxTotalBytes = 7 * 1024 * 1024;
const mimeByExt: Record<string, string> = {
  '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg',
  '.gif': 'image/gif', '.webp': 'image/webp',
};

function imagePath(value: string): string {
  try {
    const raw = /^https?:\/\//i.test(value) ? new URL(value).pathname : value.split(/[?#]/)[0];
    return decodeURIComponent(raw).replace(/^\/+/, '');
  } catch { return ''; }
}

function safeRelative(value: string): boolean {
  return Boolean(value) && !value.includes('\\') && !value.includes('\0') &&
    value.split('/').every(segment => segment && segment !== '.' && segment !== '..');
}

export function resolveEmailImage(value?: string): string {
  if (!value?.trim()) return '';
  const raw = value.trim();
  const relative = imagePath(raw);
  if (!safeRelative(relative)) return '';
  const encoded = relative.split('/').map(encodeURIComponent).join('/');
  if (relative.startsWith('assets/')) {
    return new URL(encoded, env.STORE_URL.replace(/\/+$/, '') + '/').href;
  }
  if (relative.startsWith('uploads/')) {
    let base = env.PUBLIC_ASSET_BASE;
    try {
      const url = new URL(base);
      if (url.protocol !== 'https:' || ['localhost', '127.0.0.1', '::1'].includes(url.hostname)) base = publicBackend;
    } catch { base = publicBackend; }
    return new URL(encoded, base.replace(/\/+$/, '') + '/').href;
  }
  try {
    const url = new URL(raw);
    return url.protocol === 'https:' && !url.username && !url.password ? url.href : '';
  } catch { return ''; }
}

function isRaster(data: Buffer, mime: string): boolean {
  if (mime === 'image/png') return data.subarray(0, 8).equals(Buffer.from([137,80,78,71,13,10,26,10]));
  if (mime === 'image/jpeg') return data[0] === 255 && data[1] === 216;
  if (mime === 'image/gif') return data.subarray(0, 3).toString() === 'GIF';
  if (mime === 'image/webp') return data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP';
  return false;
}

async function readRaster(value: string): Promise<{ data: Buffer; mime: string } | undefined> {
  const key = imagePath(value);
  if (!safeRelative(key)) return;
  const mime = mimeByExt[path.extname(key).toLowerCase()];
  if (!mime) return;
  if (key.startsWith('uploads/')) {
    const uploadedKey = key.slice('uploads/'.length);
    const media = await storageService.findMedia(uploadedKey);
    if (media?.data && media.size <= maxImageBytes) {
      const data = Buffer.from(media.data);
      if (data.length <= maxImageBytes && isRaster(data, mime)) return { data, mime };
    }
    try {
      const file = path.join(storageService.uploadRoot, uploadedKey);
      if ((await fs.stat(file)).size > maxImageBytes) return;
      const data = await fs.readFile(file);
      if (isRaster(data, mime)) return { data, mime };
    } catch { /* URL fallback */ }
  } else if (key.startsWith('assets/')) {
    for (const root of [
      path.resolve(process.cwd(), 'app/frontend/public'),
      path.resolve(process.cwd(), 'frontend/public'),
      path.resolve(process.cwd(), '../frontend/public'),
      path.resolve(__dirname, '../../frontend/public'),
    ]) {
      try {
        const file = path.join(root, key);
        if ((await fs.stat(file)).size > maxImageBytes) continue;
        const data = await fs.readFile(file);
        if (isRaster(data, mime)) return { data, mime };
      } catch { /* try next known public-assets directory */ }
    }
  }
  return undefined;
}

export async function prepareOrderEmailImages(order: IOrder) {
  const attachments: MailAttachment[] = [];
  const images: string[] = [];
  const cached = new Map<string, string>();
  let bytes = 0;
  for (const item of order.items) {
    let source = item.image;
    if (!source && item.product) {
      try {
        const product = await Product.findById(item.product).select('images').lean();
        source = product?.images?.find(image => image.isPrimary)?.url ?? product?.images?.[0]?.url;
      } catch { /* item text remains available */ }
    }
    if (!source) { images.push(''); continue; }
    if (cached.has(source)) { images.push(cached.get(source)!); continue; }
    let src = resolveEmailImage(source);
    try {
      const raster = await readRaster(source);
      if (raster && bytes + raster.data.length <= maxTotalBytes) {
        const cid = 'product-' + createHash('sha256').update(source).digest('hex').slice(0, 20) + '@devcreation24.in';
        attachments.push({ filename: path.basename(imagePath(source)), content: raster.data, contentType: raster.mime, cid });
        bytes += raster.data.length;
        src = 'cid:' + cid;
      }
    } catch { /* retain public HTTPS fallback instead of failing email */ }
    cached.set(source, src);
    images.push(src);
  }
  return { images, attachments };
}
