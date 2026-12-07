import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import { productImageUrl } from '@shared/constants';

test('[TC-02] 첫 진입 시 신상품 순으로 자동 정렬되어 표시되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: 검색어와 정렬을 지정하지 않은 상태에서 Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 상품 순서와 상품 카드를 확인한다.
  const productCards = page.getByTestId('product-wrapper');
  const expectedProducts = structuredClone(products).sort(
    (a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt),
  );

  // Then: 신상품순이 선택된 상태에서 상품 목록이 신상품 순으로 표시된다.
  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();

  // Then: 각 상품 카드의 상품명, 이미지, 가격이 표시된다.
  await expect(productCards).toHaveCount(expectedProducts.length);
  for (const [index, { title, variants }] of expectedProducts.entries()) {
    const card = productCards.nth(index);
    await expect(card.getByTestId('product-title')).toHaveText(title);
    const image = card.locator('img');
    await expect(image).toBeVisible();
    await expect(image).toHaveAttribute(
      'src',
      `${productImageUrl}/${encodeURIComponent(title)}.png`,
    );

    // 옵션 중 최종 판매가가 가장 낮은 가격이 표시된다.
    const minPrice = Math.min(...variants.map(({ price }) => price));
    const expectedPrice = minPrice.toLocaleString('ko-KR', {
      style: 'currency',
      currency: 'KRW',
    });
    await expect(card.getByTestId('price')).toHaveText(expectedPrice);
  }
});
