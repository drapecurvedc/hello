export const addDays = (d: string, n: number) => { const t = new Date(d + 'T00:00:00Z'); t.setUTCDate(t.getUTCDate() + n); return t.toISOString().slice(0, 10) }
export const diffDays = (a: string, b: string) => Math.round((Date.parse(b) - Date.parse(a)) / 864e5)
export const bdt = (n: number) => '৳' + Math.round(n).toLocaleString('en-IN')
export const bnNum = (s: string | number) => String(s).replace(/\d/g, d => '০১২৩৪৫৬৭৮৯'[+d])
export const BN_MONTH = ['জানুয়ারি','ফেব্রুয়ারি','মার্চ','এপ্রিল','মে','জুন','জুলাই','আগস্ট','সেপ্টেম্বর','অক্টোবর','নভেম্বর','ডিসেম্বর']
export const bnDate = (iso: string) => { const [, m, d] = iso.split('-').map(Number); return bnNum(d) + ' ' + BN_MONTH[m - 1] }
export const download = (name: string, text: string, type = 'text/csv') => {
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = name; a.click() }
