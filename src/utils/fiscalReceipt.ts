/**
 * Croatian fiscal receipts carry a QR code linking to the Tax Administration's
 * check page, e.g. https://porezna.gov.hr/rn?jir=…&datv=20261206_1432&izn=1599
 * (amount in cents). Returns what could be read, or null.
 */
export function parseFiscalQr(text: string) {
  let params: URLSearchParams
  try {
    params = new URL(text.trim()).searchParams
  } catch {
    params = new URLSearchParams(text.includes('?') ? text.split('?')[1] : text)
  }
  const code = params.get('jir') || params.get('zki')
  const datv = params.get('datv')
  const izn = params.get('izn')
  if (!code && !datv && !izn) return null

  let purchasedAt: string | null = null
  const m = datv?.match(/^(\d{4})(\d{2})(\d{2})_(\d{2})(\d{2})$/)
  if (m) purchasedAt = `${m[1]}-${m[2]}-${m[3]}T${m[4]}:${m[5]}`

  let amount: number | null = null
  if (izn) {
    const n = /[.,]/.test(izn) ? Number(izn.replace(',', '.')) : Number(izn) / 100
    if (Number.isFinite(n) && n > 0) amount = Math.round(n * 100) / 100
  }

  return { fiscalCode: code, purchasedAt, amount }
}

/** Shrinks a photo to at most `max` px on the long side, as JPEG. */
export async function compressImage(file: File, max = 1600, quality = 0.8): Promise<Blob> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, max / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement('canvas')
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  canvas.getContext('2d')!.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  return new Promise((resolve, reject) =>
    canvas.toBlob(blob => (blob ? resolve(blob) : reject(new Error('Compression failed'))), 'image/jpeg', quality)
  )
}

/** "YYYY-MM-DDTHH:mm" in the browser's time zone, for datetime-local inputs. */
export function toLocalInput(date: Date) {
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}
