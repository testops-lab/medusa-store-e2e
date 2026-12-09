import { test as base } from '@playwright/test';
import {
  listProducts,
  type ProductDto,
} from '@api/store/products/list-products';

export const test = base.extend<
  Record<never, never>,
  { products: ProductDto[] }
>({
  products: [
    // Playwright requires object destructuring even when there are no fixture dependencies.
    // eslint-disable-next-line no-empty-pattern
    async ({}, use) => {
      await use(await listProducts());
    },
    { scope: 'worker' },
  ],
});
