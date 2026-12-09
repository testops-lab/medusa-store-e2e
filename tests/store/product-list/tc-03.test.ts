import { test } from '@fixtures/list-products';
import { expect } from '@playwright/test';
import {
  countProductsByCategory,
  countProductsBySize,
  filterProductsBySearchTerm,
  getProductPriceRange,
} from '@services/products/list-products';
import { Category, Size } from '@shared/enums';

test('[TC-03] 상품명 검색 결과가 신상품 순으로 자동 정렬되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 상품명 검색란에 베이직을 입력한다.
  await page.getByRole('searchbox', { name: '상품검색' }).fill('베이직');

  // When: 정렬 메뉴를 조작하지 않은 상태에서 결과를 확인한다.
  const productCards = page.getByTestId('product-wrapper');

  // Then: 상품명에 베이직을 포함하는 상품들이 신상품 순으로 표시되며, 나머지 상품은 제외된다.
  const filteredProducts = filterProductsBySearchTerm(products, '베이직');
  const orderedProducts = filteredProducts.sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
  await expect(productCards).toHaveCount(orderedProducts.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    orderedProducts.map(({ title }) => title),
  );

  // Then: 가격 슬라이더의 최솟값과 최댓값은 검색 결과의 최저가와 최고가이다.
  const priceRange = getProductPriceRange(filteredProducts);
  await expect(page.getByRole('slider', { name: '최소가격' })).toHaveAttribute(
    'aria-valuenow',
    String(priceRange.min),
  );
  await expect(page.getByRole('slider', { name: '최대가격' })).toHaveAttribute(
    'aria-valuenow',
    String(priceRange.max),
  );

  // Then: 검색 결과에 해당하는 사이즈 필터가 표시된다.
  const sizeCounts = Object.values(Size)
    .map((size) => ({
      size,
      count: countProductsBySize(filteredProducts, size),
    }))
    .filter(({ count }) => count > 0);
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
  for (const { size, count } of sizeCounts) {
    await test.step(`사이즈 필터: ${size} (${count})`, async () => {
      await expect(
        page.getByRole('button', { name: `${size} (${count})`, exact: true }),
      ).toBeVisible();
    });
  }

  // Then: 검색 결과의 카테고리 필터가 표시된다.
  const categoryCounts = Object.values(Category)
    .map((category) => ({
      category,
      count: countProductsByCategory(filteredProducts, category),
    }))
    .filter(({ count }) => count > 0);
  for (const { category, count } of categoryCounts) {
    await test.step(`카테고리 필터: ${category} (${count})`, async () => {
      await expect(
        page.getByRole('checkbox', {
          name: `${category} (${count})`,
          exact: true,
        }),
      ).toBeVisible();
    });
  }
});
