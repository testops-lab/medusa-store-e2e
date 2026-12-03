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
  const expectedProducts = [
    '베이직 클래식 프리미엄 린넨 셔츠',
    '베이직 클래식 린넨 셔츠',
    '베이직 셔츠',
  ];
  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
  await expect(productCards).toHaveCount(expectedProducts.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedProducts,
  );

  // Then: 가격 슬라이더의 최솟값과 최댓값은 검색 결과의 최저가와 최고가이다.
  const priceRange = { min: '30000', max: '42000' };
  await expect(page.getByRole('slider', { name: '최소가격' })).toHaveAttribute(
    'aria-valuenow',
    priceRange.min,
  );
  await expect(page.getByRole('slider', { name: '최대가격' })).toHaveAttribute(
    'aria-valuenow',
    priceRange.max,
  );

  // Then: 검색 결과에 해당하는 사이즈 필터가 표시된다.
  const sizeCounts = [
    { size: 'L', count: 1 },
    { size: 'M', count: 2 },
    { size: 'S', count: 2 },
  ];
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
  for (const { size, count } of sizeCounts) {
    await test.step(`사이즈 필터: ${size} (${count})`, async () => {
      await expect(
        page.getByRole('button', { name: `${size} (${count})`, exact: true }),
      ).toBeVisible();
    });
  }

  // Then: 검색 결과의 카테고리 필터가 표시된다.
  await expect(
    page.getByRole('checkbox', { name: 'Shirts (3)', exact: true }),
  ).toBeVisible();
});
