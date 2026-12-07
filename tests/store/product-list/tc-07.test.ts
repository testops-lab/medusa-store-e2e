import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';

test('[TC-07] 상품명 내림차순을 선택하면 상품이 가나다 역순으로 표시되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 정렬 메뉴에서 상품명 내림차순을 선택한다.
  await page.getByText('상품명 내림차순', { exact: true }).click();

  // Then: 상품 목록이 상품명 가나다 역순으로 표시된다.
  await expect(
    page.getByLabel('상품명 내림차순', { exact: true }),
  ).toBeChecked();

  const productCards = page.getByTestId('product-wrapper');
  const expectedProducts = structuredClone(products).sort((a, b) =>
    b.title.localeCompare(a.title, 'ko-KR'),
  );
  await expect(productCards).toHaveCount(expectedProducts.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedProducts.map(({ title }) => title),
  );
});
