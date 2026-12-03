import { expect, test } from '@playwright/test';

test('[TC-07] 상품명 내림차순을 선택하면 상품이 가나다 역순으로 표시되는지 확인한다.', async ({
  page,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 정렬 메뉴에서 상품명 내림차순을 선택한다.
  await page.getByText('상품명 내림차순', { exact: true }).click();

  // Then: 상품 9개가 상품명 가나다 역순으로 표시된다.
  await expect(
    page.getByLabel('상품명 내림차순', { exact: true }),
  ).toBeChecked();

  const productCards = page.getByTestId('product-wrapper');
  await expect(productCards).toHaveCount(9);
  await expect(productCards.getByTestId('product-title')).toHaveText([
    '트레이닝 스웨트팬츠',
    '트레이닝 스웨트셔츠',
    '코튼 팬츠',
    '베이직 클래식 프리미엄 린넨 셔츠',
    '베이직 클래식 린넨 셔츠',
    '베이직 셔츠',
    '린넨 트레이닝 팬츠',
    '라온 스웨트팬츠',
    '기모 스웨트팬츠',
  ]);
});
