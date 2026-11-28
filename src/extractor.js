const fs = require('node:fs');
const Tesseract = require('tesseract.js');
const { normalizeName, toValidDate } = require('./db');

const KNOWN_DAIRY_BRANDS = [
  'Amul',
  'Mother Dairy',
  'Chitale',
  'Dinshaw',
  "Dinshaw's",
  'Gowardhan',
  'Nandini',
  'Prabhat',
  'Katraj',
  'Verka',
  'Milky Mist',
  'Hatsun',
  'Arokya',
  'Britannia',
  'Nestle',
  'Parag',
  'Govind',
  'Sonai',
  'Dynamix',
  'Heritage',
  'Dodla',
  'Jersey',
  'Sudha',
  'Saras',
  'Vita',
  'Ananda',
  'Vadilal',
  'Havmor',
  "Kwality Wall's",
  'Cream Bell',
  'Mahanand',
  'Aarey',
  'Gokul',
  'Warana',
  'Keventers',
  'Epigamia',
  'Danone',
  'Yakult',
];

/**
 * Find the best matching brand name from registered DB brands first, then known dairy brands.
 */
function detectBrandFromText(text, registeredBrands = []) {
  const raw = String(text || '');

  // 1. Check user's already-registered brands first
  const sortedRegistered = [...registeredBrands].sort((a, b) => b.name.length - a.name.length);
  for (const b of sortedRegistered) {
    const escaped = b.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(raw)) {
      return { brandName: b.name, matchedExistingBrand: b };
    }
  }

  // 2. Check known dairy brands dictionary
  const sortedKnown = [...KNOWN_DAIRY_BRANDS].sort((a, b) => b.length - a.length);
  for (const known of sortedKnown) {
    const escaped = known.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`\\b${escaped}\\b`, 'i');
    if (regex.test(raw)) {
      const existing = sortedRegistered.find(
        (rb) => normalizeName(rb.name) === normalizeName(known)
      );
      return { brandName: existing ? existing.name : known, matchedExistingBrand: existing || null };
    }
  }

  // 3. Fallback: first plausible header word(s)
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter((l) => l.length >= 2 && !/^(tax|invoice|bill|receipt|gst|date|time|total|ph|mob)/i.test(l));

  for (const line of lines.slice(0, 4)) {
    const clean = line.replace(/[^a-zA-Z0-9\s&'-]/g, ' ').replace(/\s+/g, ' ').trim();
    if (clean.length >= 3 && clean.length <= 32 && /[a-zA-Z]{3,}/.test(clean)) {
      const words = clean.split(' ').slice(0, 2).join(' ');
      return { brandName: words, matchedExistingBrand: null };
    }
  }

  return { brandName: '', matchedExistingBrand: null };
}

/**
 * Try extracting a YYYY-MM-DD date from bill OCR text.
 */
function detectDateFromText(text) {
  const str = String(text || '');
  let m = str.match(/\b(20\d{2})[-/](\d{1,2})[-/](\d{1,2})\b/);
  if (m) {
    const y = m[1];
    const mo = m[2].padStart(2, '0');
    const d = m[3].padStart(2, '0');
    if (Number(mo) >= 1 && Number(mo) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${y}-${mo}-${d}`;
    }
  }
  m = str.match(/\b(\d{1,2})[-/](\d{1,2})[-/](20\d{2})\b/);
  if (m) {
    const d = m[1].padStart(2, '0');
    const mo = m[2].padStart(2, '0');
    const y = m[3];
    if (Number(mo) >= 1 && Number(mo) <= 12 && Number(d) >= 1 && Number(d) <= 31) {
      return `${y}-${mo}-${d}`;
    }
  }
  return null;
}

/**
 * Extract a clean numeric amount from a text fragment (handling commas like 2,450.50).
 */
function parseAmountNumber(rawNum) {
  if (!rawNum) return 0;
  const cleaned = String(rawNum).replace(/,/g, '').trim();
  const val = Number(cleaned);
  return Number.isFinite(val) && val > 0 && val < 10000000 ? Number(val.toFixed(2)) : 0;
}

/**
 * Extract Net Amount / Grand Total from bill or product OCR text.
 */
function detectNetAmountFromText(text) {
  const lines = String(text || '')
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  // 1. Scan bottom-up for explicit Net Amount / Grand Total / Payable / Bill Total labels
  const priorityPatterns = [
    /\b(?:net\s*(?:amt|amount|total|payable|value)|amount\s*payable|net\s*pay)\b[^0-9]{0,20}(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /\b(?:grand\s*total|final\s*total|bill\s*(?:amt|amount|total)|total\s*(?:amt|amount|payable|bill|value))\b[^0-9]{0,20}(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)/i,
    /^(?:total|net)\b(?!\s*(?:qty|quantity|items?|pcs|units?|weight|wt|tax|gst))\D{0,20}(?:rs\.?|inr|₹)?\s*([\d,]+(?:\.\d{1,2})?)\s*$/i,
  ];

  for (const pattern of priorityPatterns) {
    for (let i = lines.length - 1; i >= 0; i--) {
      const m = lines[i].match(pattern);
      if (m) {
        const val = parseAmountNumber(m[1]);
        if (val > 0) return val;
      }
    }
  }

  // 2. Scan bottom-up for lines containing Total (excluding Total Qty/Items) and grab last number
  for (let i = lines.length - 1; i >= 0; i--) {
    const line = lines[i];
    if (/\b(?:total|net|payable|amount)\b/i.test(line) && !/\b(?:qty|quantity|items?|gstin|tin|taxable)\b/i.test(line)) {
      const nums = line.match(/[\d,]+(?:\.\d{1,2})?/g);
      if (nums && nums.length > 0) {
        const val = parseAmountNumber(nums[nums.length - 1]);
        if (val > 0) return val;
      }
    }
  }

  // 3. Look for explicit currency values (Rs / ₹ / INR / MRP) anywhere
  const currencyAmounts = [];
  for (const line of lines) {
    const matches = line.matchAll(/(?:rs\.?|inr|₹|mrp)\s*[:.-]?\s*([\d,]+(?:\.\d{1,2})?)/gi);
    for (const m of matches) {
      const val = parseAmountNumber(m[1]);
      if (val > 0) currencyAmounts.push(val);
    }
  }
  if (currencyAmounts.length > 0) {
    // If multiple MRP/Rs values without a Total line, pick largest (likely bill total or pack MRP)
    return Math.max(...currencyAmounts);
  }

  // 4. Fallback: sum trailing monetary numbers on product lines (avoiding phone/GST/dates)
  const ignoreLinePattern =
    /^(invoice|bill\s*no|receipt|date|time|phone|mob|mobile|tel|gstin|fssai|thank\s*you|upi|cash|cgst|sgst|igst)/i;
  let lineSum = 0;
  for (const line of lines) {
    if (ignoreLinePattern.test(line)) continue;
    if (/\b\d{1,2}[-/]\d{1,2}[-/]\d{2,4}\b/.test(line)) continue;
    if (/^\d{7,}$/.test(line.replace(/\s+/g, ''))) continue;

    const endNum = line.match(/\s([\d,]+(?:\.\d{1,2})?)\s*$/);
    if (endNum) {
      const val = parseAmountNumber(endNum[1]);
      if (val > 0 && val < 500000) {
        lineSum += val;
      }
    }
  }
  return lineSum > 0 ? Number(lineSum.toFixed(2)) : 0;
}

/**
 * Parse bill or product label OCR text into Brand Name, Net Amount, and Date.
 */
function parseDairyText(rawText, registeredBrands = []) {
  const text = String(rawText || '').trim();
  const { brandName, matchedExistingBrand } = detectBrandFromText(text, registeredBrands);
  const detectedDate = detectDateFromText(text);
  const netAmount = detectNetAmountFromText(text);

  return {
    brandName,
    matchedExistingBrandId: matchedExistingBrand ? matchedExistingBrand.id : null,
    matchedExistingBrandName: matchedExistingBrand ? matchedExistingBrand.name : null,
    netAmount,
    txDate: detectedDate || toValidDate(),
    rawText: text,
  };
}

/**
 * Call Gemini Vision REST API when a GEMINI_API_KEY is configured.
 */
async function extractWithGeminiVision(imagePath, mimeType, apiKey, registeredBrands = []) {
  const imageBuffer = fs.readFileSync(imagePath);
  const base64Data = imageBuffer.toString('base64');
  const existingBrandNames = registeredBrands.map((b) => b.name).join(', ');

  const prompt = `You are a dairy shop accounting assistant for "OM Dairy".
Analyze this photo of a dairy supplier bill, invoice, or product package.
Already registered brands in this dairy: [${existingBrandNames || 'none yet'}].
If the brand on the photo matches one of the registered brands (even with different casing or slight variation), use that exact registered brand name.
Extract ONLY the brand name, the final Net Amount (total price/bill amount of all products on the bill, or MRP/price if it is a single product photo), and date.
Return ONLY valid JSON (no markdown fences) with this exact shape:
{
  "brandName": "string (main dairy brand name, e.g. Amul, Chitale, Dinshaw, Mother Dairy)",
  "netAmount": number (final Net Amount / Grand Total in rupees of all products in the photo, or 0 if no price is visible),
  "txDate": "YYYY-MM-DD or empty string if not visible",
  "notes": "short summary of what was read from the photo"
}`;

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
    apiKey
  )}`;

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: mimeType || 'image/jpeg',
                data: base64Data,
              },
            },
          ],
        },
      ],
      generationConfig: {
        temperature: 0.1,
        responseMimeType: 'application/json',
      },
    }),
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Gemini API HTTP ${response.status}: ${errText.slice(0, 200)}`);
  }

  const data = await response.json();
  const textContent = data?.candidates?.[0]?.content?.parts?.[0]?.text || '';
  const cleanedJson = textContent.replace(/^```json\s*|\s*```$/g, '').trim();
  const parsed = JSON.parse(cleanedJson);

  const brandName = String(parsed.brandName || '').trim();
  const matchedExisting = registeredBrands.find(
    (rb) => normalizeName(rb.name) === normalizeName(brandName)
  );
  const net = Number(parsed.netAmount ?? parsed.amount ?? parsed.total);

  return {
    engine: 'gemini-vision',
    brandName: matchedExisting ? matchedExisting.name : brandName,
    matchedExistingBrandId: matchedExisting ? matchedExisting.id : null,
    matchedExistingBrandName: matchedExisting ? matchedExisting.name : null,
    netAmount: Number.isFinite(net) && net > 0 ? Number(net.toFixed(2)) : 0,
    txDate: toValidDate(parsed.txDate),
    rawText: parsed.notes || textContent,
  };
}

/**
 * Offline OCR extraction via Tesseract.js.
 */
async function extractWithTesseract(imagePath, registeredBrands = []) {
  const result = await Tesseract.recognize(imagePath, 'eng');
  const text = result?.data?.text || '';
  const parsed = parseDairyText(text, registeredBrands);
  return {
    engine: 'offline-ocr',
    ...parsed,
  };
}

/**
 * Extract brand name and net amount from an uploaded photo.
 */
async function extractFromPhoto({ imagePath, mimeType, apiKey, registeredBrands = [] }) {
  if (apiKey && String(apiKey).trim()) {
    try {
      return await extractWithGeminiVision(imagePath, mimeType, String(apiKey).trim(), registeredBrands);
    } catch (geminiErr) {
      const ocrResult = await extractWithTesseract(imagePath, registeredBrands);
      return {
        ...ocrResult,
        fallbackWarning: `AI Vision unavailable (${geminiErr.message}); used Offline OCR instead.`,
      };
    }
  }
  return extractWithTesseract(imagePath, registeredBrands);
}

module.exports = {
  KNOWN_DAIRY_BRANDS,
  detectBrandFromText,
  detectDateFromText,
  detectNetAmountFromText,
  parseDairyText,
  extractFromPhoto,
};
