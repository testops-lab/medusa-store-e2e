import { expect, test } from '@playwright/test';

test('[TC-11] 상품명 검색어와 사이즈 필터를 함께 적용하면 두 조건을 모두 만족하는 상품만 표시되는지 확인한다.', async ({
  page,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store에서 상품명 검색어 '트레이닝'을 입력한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();
  const searchbox = page.getByRole('searchbox', { name: '상품검색' });
  await searchbox.fill('트레이닝');

  // When: 사이즈 S를 선택한다.
  await page.getByRole('button', { name: /^S \(\d+\)$/ }).click();

  // Then: 검색어 '트레이닝'과 사이즈 S가 유지된다.
  await expect(searchbox).toHaveValue('트레이닝');
  await expect(
    page.getByRole('button', { name: /^S \(\d+\)$/ }),
  ).toHaveAttribute('aria-pressed', 'true');
  await expect(
    page.getByRole('button', { name: 'Size: S 필터 해제', exact: true }),
  ).toBeVisible();

  // Then: 기본 정렬은 신상품 순이며, S 옵션이 없거나 검색어가 일치하지 않는 상품은 제외된다.
  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();

  const expectedProducts = ['트레이닝 스웨트셔츠', '린넨 트레이닝 팬츠'];
  const productCards = page.getByTestId('product-wrapper');
  await expect(productCards).toHaveCount(expectedProducts.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedProducts,
  );
});
