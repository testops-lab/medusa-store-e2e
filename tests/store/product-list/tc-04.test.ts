import { expect, test } from '@playwright/test';

test('[TC-04] 낮은가격 순을 선택하면 상품이 가격 오름차순으로 표시되는지 확인한다.', async ({
  page,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 정렬 메뉴에서 낮은가격 순을 선택한다.
  await page.getByText('낮은가격순', { exact: true }).click();

  // Then: 상품 9개가 가격 오름차순으로 표시된다.
  const productCards = page.getByTestId('product-wrapper');
  const expectedProducts = [
    { name: '코튼 팬츠', price: '₩21,000' },
    { name: '트레이닝 스웨트셔츠', price: '₩27,000' },
    { name: '베이직 셔츠', price: '₩30,000' },
    { name: '라온 스웨트팬츠', price: '₩31,500' },
    { name: '트레이닝 스웨트팬츠', price: '₩33,000' },
    { name: '베이직 클래식 프리미엄 린넨 셔츠', price: '₩36,000' },
    { name: '린넨 트레이닝 팬츠', price: '₩37,000' },
    { name: '기모 스웨트팬츠', price: '₩39,000' },
    { name: '베이직 클래식 린넨 셔츠', price: '₩42,000' },
  ];

  await expect(page.getByLabel('낮은가격순', { exact: true })).toBeChecked();
  await expect(productCards).toHaveCount(expectedProducts.length);
  for (const [index, { name, price }] of expectedProducts.entries()) {
    const card = productCards.nth(index);
    await expect(card.getByTestId('product-title')).toHaveText(name);
    await expect(card.getByTestId('price')).toHaveText(price);
  }
});
