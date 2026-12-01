import { expect, test } from '@playwright/test';

test('[TC-03] 상품명 검색 결과가 신상품 순으로 자동 정렬되는지 확인한다.', async ({
  page,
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
  await expect(
    page.locator('input[type="radio"][value="product/sort/created_at:desc"]'),
  ).toBeChecked();
  await expect(productCards.getByTestId('product-title')).toHaveText([
    '베이직 클래식 프리미엄 린넨 셔츠',
    '베이직 클래식 린넨 셔츠',
    '베이직 셔츠',
  ]);
});
