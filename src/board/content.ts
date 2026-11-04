/** Realistic placeholder content — names, prices, dates, Indian market data and headlines. */

const pick = <T,>(list: T[], i: number) => list[i % list.length];
const rnd = (seed: number) => {
  const x = Math.sin(seed * 9301 + 49297) * 233280;
  return x - Math.floor(x);
};

const FIRST = ['Aarav', 'Ananya', 'Vivaan', 'Diya', 'Kabir', 'Isha', 'Arjun', 'Meera', 'Rohan', 'Sara', 'Ishaan', 'Kavya', 'Neel', 'Tara', 'Dev', 'Riya'];
const LAST = ['Sharma', 'Iyer', 'Kapoor', 'Mehta', 'Reddy', 'Nair', 'Gupta', 'Bose', 'Singh', 'Joshi', 'Menon', 'Das'];
const CITIES = ['Mumbai', 'Delhi', 'Bengaluru', 'Chennai', 'Pune', 'Hyderabad', 'Kolkata', 'Ahmedabad', 'Jaipur', 'Kochi'];
const STOCKS = ['RELIANCE', 'TCS', 'HDFCBANK', 'INFY', 'ICICIBANK', 'SBIN', 'BHARTIARTL', 'ITC', 'LT', 'HINDUNILVR', 'BAJFINANCE', 'MARUTI', 'ASIANPAINT', 'TATAMOTORS'];
const COMPANIES = ['Reliance Industries', 'Tata Consultancy Services', 'HDFC Bank', 'Infosys', 'ICICI Bank', 'State Bank of India', 'Bharti Airtel', 'ITC', 'Larsen & Toubro', 'Hindustan Unilever', 'Bajaj Finance', 'Maruti Suzuki'];
const INDICES = ['NIFTY 50', 'SENSEX', 'NIFTY BANK', 'NIFTY IT', 'NIFTY MIDCAP 100', 'INDIA VIX'];
const HEADLINES = [
  'Markets end higher as banking stocks rally for a third day',
  'Rupee steadies against the dollar ahead of the policy meet',
  'IT shares slip after weak guidance from US clients',
  'Monsoon arrives early, lifting hopes for rural demand',
  'Auto sales climb 12% in October on festive buying',
  'Gold eases from record high as bond yields firm up',
  'Startups raise $1.2 billion in Q3 despite funding slowdown',
  'New metro line to cut commute times across the city',
  'Electric two-wheeler sales cross one lakh units in a month',
  'Budget airlines add routes to tier-2 cities this winter',
];
const CATEGORIES = ['Markets', 'Business', 'Tech', 'Economy', 'Politics', 'Sports', 'World', 'Auto', 'Personal Finance', 'Startups'];
const WORDS = 'design layout spacing colour type grid system component screen flow detail motion card list header story video market chart'.split(' ');

export interface Dataset {
  id: string;
  label: string;
  make: (i: number) => string;
}

export const DATASETS: Dataset[] = [
  { id: 'name', label: 'Full name', make: (i) => `${pick(FIRST, i)} ${pick(LAST, i * 7 + 3)}` },
  { id: 'first', label: 'First name', make: (i) => pick(FIRST, i) },
  { id: 'email', label: 'Email', make: (i) => `${pick(FIRST, i).toLowerCase()}.${pick(LAST, i * 7 + 3).toLowerCase()}@mail.com` },
  { id: 'phone', label: 'Phone', make: (i) => `+91 9${String(Math.floor(rnd(i) * 1e9)).padStart(9, '0').replace(/(\d{4})(\d{5})/, '$1 $2')}` },
  { id: 'city', label: 'City', make: (i) => pick(CITIES, i) },
  { id: 'price', label: 'Price ₹', make: (i) => `₹${Math.round(99 + rnd(i) * 9900).toLocaleString('en-IN')}` },
  { id: 'amount', label: 'Amount ₹ (large)', make: (i) => `₹${(rnd(i + 3) * 9e6).toLocaleString('en-IN', { maximumFractionDigits: 0 })}` },
  { id: 'date', label: 'Date', make: (i) => new Date(2026, 10, 3 - i * 3).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }) },
  { id: 'time', label: 'Time', make: (i) => `${(9 + i) % 12 || 12}:${String((i * 17) % 60).padStart(2, '0')} ${9 + i < 12 ? 'AM' : 'PM'}` },
  { id: 'ago', label: 'Time ago', make: (i) => (i === 0 ? 'Just now' : i < 6 ? `${i * 7} min ago` : `${i - 4}h ago`) },
  { id: 'ticker', label: 'Stock symbol', make: (i) => pick(STOCKS, i) },
  { id: 'company', label: 'Company', make: (i) => pick(COMPANIES, i) },
  { id: 'index', label: 'Index', make: (i) => pick(INDICES, i) },
  { id: 'quote', label: 'Stock price', make: (i) => (200 + rnd(i + 11) * 4800).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 }) },
  { id: 'change', label: 'Change %', make: (i) => { const v = (rnd(i + 5) - 0.45) * 6; return `${v >= 0 ? '+' : '−'}${Math.abs(v).toFixed(2)}%`; } },
  { id: 'headline', label: 'Headline', make: (i) => pick(HEADLINES, i) },
  { id: 'category', label: 'Category', make: (i) => pick(CATEGORIES, i) },
  { id: 'number', label: 'Number', make: (i) => String(Math.round(rnd(i + 2) * 999)) },
  { id: 'percent', label: 'Percent', make: (i) => `${Math.round(rnd(i + 9) * 100)}%` },
  { id: 'words', label: 'Short label', make: (i) => { const w = pick(WORDS, i * 3); return w[0].toUpperCase() + w.slice(1); } },
  { id: 'para', label: 'Paragraph', make: (i) => `${pick(HEADLINES, i + 3)}. ${pick(HEADLINES, i + 6)}, analysts said on ${pick(['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], i)}.` },
];

/** Guess the right dataset from what a text layer says now: "₹1,299" → prices, "+1.2%" → change… */
export function guessDataset(text: string, name: string): string {
  const t = `${text} ${name}`.trim();
  if (/@/.test(t)) return 'email';
  if (/^[+−-]\s?\d+(\.\d+)?%$/.test(text.trim())) return 'change';
  if (/%/.test(text)) return 'percent';
  if (/₹|\$|price|amount/i.test(t)) return /\d{5,}|lakh|crore|amount/i.test(t) ? 'amount' : 'price';
  if (/^\d{1,2}:\d{2}/.test(text.trim()) || /time/i.test(name)) return 'time';
  if (/ago/i.test(t)) return 'ago';
  if (/\b(19|20)\d{2}\b|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec|date/i.test(t)) return 'date';
  if (/nifty|sensex|index/i.test(t)) return 'index';
  if (/^[A-Z]{2,12}$/.test(text.trim()) || /ticker|symbol/i.test(name)) return 'ticker';
  if (/company/i.test(t)) return 'company';
  if (/phone|mobile|\+91/i.test(t)) return 'phone';
  if (/city|location/i.test(t)) return 'city';
  if (/name|user|author/i.test(t)) return 'name';
  if (/^[\d,]+(\.\d+)?$/.test(text.trim())) return /\./.test(text) || /,/.test(text) ? 'quote' : 'number';
  if (text.length > 80) return 'para';
  if (text.split(' ').length >= 5 || /headline|title/i.test(name)) return 'headline';
  if (/category|tag/i.test(name)) return 'category';
  return 'words';
}
