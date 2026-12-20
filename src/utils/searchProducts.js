// Match complete catalogue words, including common English plural forms.
// Avoid substring matches such as "ring" in "spring" or "earrings".
const tokens = value => String(value ?? "").toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
function singular(word) {
  if (["jewelery", "jewellery", "jewelry"].includes(word)) return "jewelry";
  if (word.length > 4 && word.endsWith("ies")) return word.slice(0, -3) + "y";
  if (/(?:ches|shes|sses|xes|zes)$/.test(word)) return word.slice(0, -2);
  if (word.length > 3 && word.endsWith("s") && !/(?:ss|us|is)$/.test(word)) return word.slice(0, -1);
  return word;
}
const wordSet = value => new Set(tokens(value).map(singular));
export function searchProducts(products, query) {
  const terms = [...wordSet(query)];
  if (terms.length === 0) return products;
  return products
    .map(product => {
      const title = wordSet(product.title);
      const category = wordSet(product.category);
      const description = wordSet(product.description);
      let score = 0;
      for (const term of terms) {
        if (title.has(term)) score += 10;
        else if (category.has(term)) score += 5;
        else if (description.has(term)) score += 1;
        else return {product, score: 0};
      }
      return {product, score};
    })
    .filter(result => result.score > 0)
    .sort((a,b) => b.score - a.score)
    .map(result => result.product);
}
