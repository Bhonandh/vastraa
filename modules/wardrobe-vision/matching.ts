export type Label = { text: string; confidence: number };

const categories: Record<string, string> = {
  'shirt': 'Shirts', 'dress shirt': 'Shirts', 'button-down shirt': 'Shirts',
  't-shirt': 'T-shirts', 'tee shirt': 'T-shirts', 't shirt': 'T-shirts',
  'pants': 'Pants', 'trousers': 'Pants', 'jeans': 'Pants',
  'shorts': 'Shorts', 'shoe': 'Shoes', 'shoes': 'Shoes', 'sneaker': 'Shoes',
  'sneakers': 'Shoes', 'boot': 'Shoes', 'boots': 'Shoes',
  'watch': 'Watches', 'wristwatch': 'Watches',
  'handbag': 'Accessories', 'belt': 'Accessories', 'scarf': 'Accessories',
};

export function matchCategory(labels: Label[]): string | null {
  const found = new Set<string>();
  for (const label of labels) {
    if (label.confidence < 0.6) continue;
    for (const name of label.text.toLowerCase().split(',').map(part => part.trim())) {
      if (categories[name]) found.add(categories[name]);
    }
  }
  return found.size === 1 ? [...found][0] : null;
}

// Require a complete recognizable name, not a random OCR word or a substring.
const brandPattern = /(^|[^\p{L}\p{N}])(new balance|under armour|calvin klein|tommy hilfiger|ralph lauren|the north face|nike|adidas|reebok|puma|levis|levi['’]s|uniqlo|converse|vans|patagonia|lululemon)(?=$|[^\p{L}\p{N}])/iu;

export function matchBrand(lines: string[]): string | null {
  for (const line of lines) {
    const match = brandPattern.exec(line);
    if (match) return match[2];
  }
  return null;
}
