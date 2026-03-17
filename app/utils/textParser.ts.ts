// // utils/textParser.ts

// // ✅ Parse giá
// export function parsePriceQuery(message: string) {
//   let maxPrice: number | null = null;
//   let minPrice: number | null = null;

//   const match = message.match(/(\d[\d\.]*)\s?(k|vnđ|₫)?/i);
//   if (match) {
//     const raw = match[1].replace(/\./g, "");
//     let value = parseInt(raw, 10);

//     if (match[2]?.toLowerCase() === "k") value = value * 1000;

//     if (/dưới/i.test(message)) {
//       maxPrice = value;
//     } else if (/trên/i.test(message)) {
//       minPrice = value;
//     } else {
//       maxPrice = value;
//     }
//   }

//   return { minPrice, maxPrice };
// }

// // ✅ Parse size & color
// export function parseSizeColorQuery(message: string) {
//   let size: string | null = null;
//   let color: string | null = null;

//   // Các size phổ biến
//   const sizeRegex = /\b(xs|s|m|l|xl|xxl|xxxl|\d{2})\b/i;
//   const sizeMatch = message.match(sizeRegex);
//   if (sizeMatch) size = sizeMatch[1].toUpperCase();

//   // Các màu cơ bản
//   const colors = [
//     "đen",
//     "trắng",
//     "xanh",
//     "đỏ",
//     "vàng",
//     "nâu",
//     "xám",
//     "hồng",
//     "be",
//     "tím",
//     "cam",
//     "xanh lá",
//     "xanh dương",
//   ];
//   for (const c of colors) {
//     if (message.toLowerCase().includes(c)) {
//       color = c;
//       break;
//     }
//   }

//   return { size, color };
// }

// utils/textParser.ts

export function parsePriceQuery(message: string) {
  const lower = message.toLowerCase();
  const priceRegex = /(\d+)[ ]?(k|nghìn|ngàn|triệu)?/gi;

  let minPrice = 0;
  let maxPrice = 0;

  const matches = [...lower.matchAll(priceRegex)];
  if (matches.length) {
    const val = parseInt(matches[0][1]);
    const unit = matches[0][2];

    let price = val;
    if (unit === "k" || unit === "nghìn" || unit === "ngàn") price *= 1000;
    if (unit === "triệu") price *= 1000000;

    if (lower.includes("dưới") || lower.includes("nhỏ hơn")) {
      maxPrice = price;
    } else if (lower.includes("trên") || lower.includes("lớn hơn") || lower.includes("trên")) {
      minPrice = price;
    } else {
      minPrice = price - 200000;
      maxPrice = price + 200000;
    }
  }

  return { minPrice, maxPrice };
}

export function parseSizeColorQuery(message: string) {
  let size = "";
  let color = "";

  // size có thể là số (28, 29, 30) hoặc chữ (S, M, L, XL)
  const sizeRegex = /\b(2[4-9]|3[0-9]|4[0-9]|s|m|l|xl|xxl)\b/gi;
  const sizeMatch = message.match(sizeRegex);
  if (sizeMatch) size = sizeMatch[0].toUpperCase();

  // màu (cơ bản)
  const colors = ["đen", "trắng", "đỏ", "xanh", "be", "nâu", "xám", "vàng", "hồng"];
  for (const c of colors) {
    if (message.toLowerCase().includes(c)) {
      color = c;
      break;
    }
  }

  return { size, color };
}
