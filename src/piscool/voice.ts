// Voice entry parsing: the owner says the vehicle number and the weight
// («عربية 2435 فاضي 3860», «رقم العربية اتنين أربعة تلاتة خمسة، الوزن
// تلاتة آلاف تمنمية وستين») and the fields fill themselves. Speech
// recognition (ar-EG) may return digits or Arabic number words, so both
// are parsed here: digit tokens, digit-by-digit sequences for plate
// numbers, and Egyptian number phrases (تلاتة آلاف تمنمية وستين = 3860).
// Keywords (عربية / فاضي / صافي / إجمالي) assign each number to its
// field; without keywords the order is vehicle, then empty weight, then
// net.

export interface VoiceEntry {
  vehicleNo?: string;
  tareWeight?: number;
  netWeight?: number;
  grossWeight?: number;
  /** Every number heard, in order. */
  numbers: number[];
}

type Field = "vehicle" | "tare" | "net" | "gross";

const normalize = (value: string) =>
  value
    .replace(/[٠-٩]/g, (d) => String("٠١٢٣٤٥٦٧٨٩".indexOf(d)))
    .replace(/[۰-۹]/g, (d) => String("۰۱۲۳۴۵۶۷۸۹".indexOf(d)))
    .replace(/[ً-ٰٟ]/g, "")
    .replace(/[إأآ]/g, "ا")
    .replace(/ة/g, "ه")
    .replace(/ى/g, "ي")
    .replace(/٬/g, "")
    .replace(/٫/g, ".")
    .toLowerCase();

// Number words in normalized form (ة→ه, إ/أ→ا), Egyptian first.
const UNITS: Record<string, number> = {
  صفر: 0, واحد: 1, واحده: 1, اتنين: 2, اثنين: 2, تنين: 2,
  تلاته: 3, ثلاثه: 3, تلات: 3, اربعه: 4, اربع: 4, خمسه: 5, خمس: 5,
  سته: 6, ست: 6, سبعه: 7, سبع: 7, تمانيه: 8, ثمانيه: 8, تمنيه: 8, تمن: 8,
  تسعه: 9, تسع: 9, عشره: 10, عشر: 10,
};
const TEENS: Record<string, number> = {
  حداشر: 11, احداشر: 11, اتناشر: 12, اثناشر: 12, تلاتاشر: 13,
  اربعتاشر: 14, خمستاشر: 15, ستاشر: 16, سبعتاشر: 17, تمنتاشر: 18, تسعتاشر: 19,
};
const TENS: Record<string, number> = {
  عشرين: 20, تلاتين: 30, ثلاثين: 30, اربعين: 40, خمسين: 50,
  ستين: 60, سبعين: 70, تمانين: 80, ثمانين: 80, تسعين: 90,
};
const HUNDREDS: Record<string, number> = {
  ميه: 100, مائه: 100, ميتين: 200, متين: 200, مائتين: 200, تلتميه: 300, ثلاثمائه: 300,
  تلاتميه: 300, ربعميه: 400, اربعمائه: 400, خمسميه: 500,
  خمسمائه: 500, ستميه: 600, ستمائه: 600, سبعميه: 700, سبعمائه: 700,
  تمنميه: 800, ثمانمائه: 800, تسعميه: 900, تسعمائه: 900,
};

const KEYWORDS: Record<string, Field> = {
  عربيه: "vehicle", سياره: "vehicle", رقم: "vehicle", نمره: "vehicle",
  فاضي: "tare", فارغ: "tare", الفاضي: "tare", الفارغ: "tare",
  وزن: "tare", الوزن: "tare",
  صافي: "net", الصافي: "net",
  اجمالي: "gross", الاجمالي: "gross", التاني: "gross", الثاني: "gross",
};

interface Token {
  kind: "digits" | "unit" | "teen" | "tens" | "hundred" | "thousand" | "million" | "keyword" | "ton" | "other";
  value: number;
  text: string;
  field?: Field;
}

const classify = (raw: string): Token => {
  let text = raw.replace(/[،,؛;:!?؟.。()«»"']/g, "");
  // «وتلاتين» — the conjunction sticks to the next number word.
  if (text.length > 1 && text.startsWith("و")) {
    const rest = text.slice(1);
    if (
      rest in UNITS || rest in TEENS || rest in TENS || rest in HUNDREDS ||
      rest === "الف" || rest === "الاف" || rest === "مليون" || rest in KEYWORDS
    ) {
      text = rest;
    }
  }
  if (!text || text === "و") return { kind: "other", value: 0, text };
  if (/^\d+(\.\d+)?$/.test(text)) {
    return { kind: "digits", value: parseFloat(text), text };
  }
  if (text in KEYWORDS) return { kind: "keyword", value: 0, text, field: KEYWORDS[text] };
  if (text === "طن" || text === "طنن") return { kind: "ton", value: 1000, text };
  if (text === "الف" || text === "الاف") return { kind: "thousand", value: 1000, text };
  if (text === "الفين") return { kind: "digits", value: 2000, text };
  if (text === "مليون") return { kind: "million", value: 1_000_000, text };
  if (text in UNITS) return { kind: "unit", value: UNITS[text] ?? 0, text };
  if (text in TEENS) return { kind: "teen", value: TEENS[text] ?? 0, text };
  if (text in TENS) return { kind: "tens", value: TENS[text] ?? 0, text };
  if (text in HUNDREDS) return { kind: "hundred", value: HUNDREDS[text] ?? 0, text };
  return { kind: "other", value: 0, text };
};

const isNumberToken = (t: Token) =>
  t.kind === "digits" || t.kind === "unit" || t.kind === "teen" ||
  t.kind === "tens" || t.kind === "hundred" || t.kind === "thousand" ||
  t.kind === "million";

// Evaluates one spoken number group. A run of single digits is a plate
// read digit by digit («اتنين أربعة تلاتة خمسة» = 2435); anything else
// is an Arabic number phrase («تلاتة آلاف تمنمية وستين» = 3860).
const evaluateGroup = (group: Token[]): number => {
  const allSingleDigits = group.every(
    (t) => (t.kind === "unit" && t.value <= 9) ||
      (t.kind === "digits" && /^\d$/.test(t.text)),
  );
  if (allSingleDigits && group.length >= 2) {
    return parseInt(group.map((t) => String(t.value)).join(""), 10);
  }
  const allDigitTokens = group.every((t) => t.kind === "digits");
  if (allDigitTokens && group.length >= 2) {
    // «24 35» read in pairs.
    return parseInt(group.map((t) => t.text).join(""), 10);
  }
  let total = 0;
  let current = 0;
  for (const t of group) {
    if (t.kind === "thousand" || t.kind === "million") {
      total += (current || 1) * t.value;
      current = 0;
    } else if (t.kind === "hundred" && t.value === 100 && current > 0 && current < 10) {
      current *= 100; // «تلات مية»
    } else {
      current += t.value;
    }
  }
  return total + current;
};

export function parseVoiceEntry(transcript: string): VoiceEntry {
  const tokens = normalize(transcript)
    .split(/\s+/)
    .filter(Boolean)
    .map(classify);

  const groups: { field: Field | null; value: number }[] = [];
  let currentField: Field | null = null;
  let group: Token[] = [];
  let groupField: Field | null = null;

  const flush = () => {
    if (group.length === 0) return;
    groups.push({ field: groupField, value: evaluateGroup(group) });
    group = [];
    groupField = null;
  };

  for (const token of tokens) {
    if (token.kind === "keyword") {
      flush();
      currentField = token.field ?? null;
      continue;
    }
    if (token.kind === "ton") {
      // «أربعة طن» = 4000 kg.
      if (group.length > 0) {
        const value = evaluateGroup(group);
        groups.push({ field: groupField, value: value < 100 ? value * 1000 : value });
        group = [];
        groupField = null;
      }
      continue;
    }
    if (!isNumberToken(token)) {
      flush();
      continue;
    }
    // A fresh 3+ digit token after a finished number starts the next
    // number («2435 3860» with no keyword between them).
    if (
      token.kind === "digits" && token.text.length >= 3 &&
      group.length > 0 && group.some((t) => t.kind === "digits" && t.text.length >= 3)
    ) {
      flush();
    }
    if (group.length === 0) groupField = currentField;
    group.push(token);
  }
  flush();

  const entry: VoiceEntry = { numbers: groups.map((g) => g.value) };
  const positional: Field[] = ["vehicle", "tare", "net"];
  let nextPositional = 0;
  for (const g of groups) {
    let field = g.field;
    if (!field) {
      field = positional[nextPositional] ?? "net";
      nextPositional += 1;
    } else {
      // Keep positional assignment after a keyworded field in step:
      // «عربية 2435 3860» — the bare number after the vehicle is the tare.
      const idx = positional.indexOf(field);
      if (idx >= nextPositional) nextPositional = idx + 1;
    }
    if (field === "vehicle") entry.vehicleNo = String(Math.round(g.value));
    else if (field === "tare") entry.tareWeight = g.value;
    else if (field === "net") entry.netWeight = g.value;
    else entry.grossWeight = g.value;
  }
  return entry;
}
