import type { ProductDto } from '@api/store/products/list-products';
import type { Category, Size } from '@shared/enums';

export function filterProductsBySearchTerm(
  products: ProductDto[],
  searchTerm: string,
): ProductDto[] {
  return products.filter((product) => product.title.includes(searchTerm));
}

export function filterProductsBySize(
  products: ProductDto[],
  size: Size,
): ProductDto[] {
  return products.filter((product) =>
    product.variants.some((variant) => variant.size === size),
  );
}

export function filterProductsByCategory(
  products: ProductDto[],
  category: Category,
): ProductDto[] {
  return products.filter((product) =>
    product.categories.some(({ name }) => name === category),
  );
}

export function getProductPriceRange(products: ProductDto[]): {
  min: number;
  max: number;
} {
  let min = Infinity;
  let max = -Infinity;

  for (const product of products) {
    for (const { price } of product.variants) {
      min = Math.min(min, price);
      max = Math.max(max, price);
    }
  }

  return { min, max };
}

export function countProductsBySize(
  products: ProductDto[],
  size: Size,
): number {
  return filterProductsBySize(products, size).length;
}

export function countProductsByCategory(
  products: ProductDto[],
  category: Category,
): number {
  return filterProductsByCategory(products, category).length;
}
