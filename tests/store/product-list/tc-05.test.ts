import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import { getProductPriceRange } from '@services/products/list-products';

test('[TC-05] 높은가격 순을 선택하면 상품이 가격 내림차순으로 표시되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 정렬 메뉴에서 높은가격 순을 선택한다.
  await page.getByText('높은가격순', { exact: true }).click();

  // Then: 상품 목록이 가격 내림차순으로 표시된다.
  const productCards = page.getByTestId('product-wrapper');
  const expectedProducts = structuredClone(products)
    .map((product) => ({
      title: product.title,
      price: getProductPriceRange([product]).min,
    }))
    .sort((a, b) => b.price - a.price);

  await expect(page.getByLabel('높은가격순', { exact: true })).toBeChecked();
  await expect(productCards).toHaveCount(expectedProducts.length);
  for (const [index, { title, price }] of expectedProducts.entries()) {
    await test.step(`상품 ${index + 1}: ${title}`, async () => {
      const card = productCards.nth(index);
      const expectedPrice = price.toLocaleString('ko-KR', {
        style: 'currency',
        currency: 'KRW',
      });
      await expect(card.getByTestId('product-title')).toHaveText(title);
      await expect(card.getByTestId('price')).toHaveText(expectedPrice);
    });
  }
});
