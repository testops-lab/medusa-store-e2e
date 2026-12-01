import { expect, test } from '@playwright/test';
import { productImageUrl } from '../../shared/constants';

test('[TC-02] 첫 진입 시 신상품 순으로 자동 정렬되어 표시되는지 확인한다.', async ({
  page,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: 검색어와 정렬을 지정하지 않은 상태에서 Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 상품 순서와 상품 카드를 확인한다.
  const productCards = page.getByTestId('product-wrapper');
  const expectedProducts = [
    { name: '라온 스웨트팬츠', price: '₩31,500' },
    { name: '코튼 팬츠', price: '₩21,000' },
    { name: '기모 스웨트팬츠', price: '₩39,000' },
    { name: '트레이닝 스웨트셔츠', price: '₩27,000' },
    { name: '트레이닝 스웨트팬츠', price: '₩33,000' },
    { name: '린넨 트레이닝 팬츠', price: '₩37,000' },
    { name: '베이직 클래식 프리미엄 린넨 셔츠', price: '₩36,000' },
    { name: '베이직 클래식 린넨 셔츠', price: '₩42,000' },
    { name: '베이직 셔츠', price: '₩30,000' },
  ];

  // Then: 신상품순이 선택된 상태에서 상품 목록이 신상품 순으로 표시된다.
  await expect(
    page.locator('input[type="radio"][value="product/sort/created_at:desc"]'),
  ).toBeChecked();
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedProducts.map(({ name }) => name),
  );

  // Then: 각 상품 카드의 상품명, 이미지, 가격이 표시된다.
  for (const [index, { name, price }] of expectedProducts.entries()) {
    const card = productCards.nth(index);
    await expect(card.getByTestId('product-title')).toBeVisible();
    const image = card.locator('img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute(
      'src',
      `${productImageUrl}/${encodeURIComponent(name)}.png`,
    );
    await expect(card.getByTestId('price')).toHaveText(price);
  }
});
