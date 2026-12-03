import { expect, test } from '@playwright/test';

test('[TC-08] 사이즈를 선택하면 해당 사이즈가 등록된 상품이 표시되는지 확인한다.', async ({
  page,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: S, M, L, XL을 하나씩 선택해 상품을 확인한다.
  const sizeCases = [
    {
      size: 'S',
      products: [
        '트레이닝 스웨트셔츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 린넨 셔츠',
        '베이직 셔츠',
      ],
    },
    {
      size: 'M',
      products: [
        '트레이닝 스웨트팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
      ],
    },
    {
      size: 'L',
      products: [
        '기모 스웨트팬츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
      ],
    },
    {
      size: 'XL',
      products: [
        '라온 스웨트팬츠',
        '코튼 팬츠',
        '트레이닝 스웨트셔츠',
        '트레이닝 스웨트팬츠',
      ],
    },
  ];
  const productCards = page.getByTestId('product-wrapper');

  for (const { size, products } of sizeCases) {
    const sizeButton = page.getByRole('button', {
      name: `${size} (${products.length})`,
      exact: true,
    });
    await sizeButton.click();

    // Then: 해당 사이즈가 있는 상품만 신상품 순으로 표시된다.
    await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
    await expect(productCards).toHaveCount(products.length);
    await expect(productCards.getByTestId('product-title')).toHaveText(
      products,
    );

    await sizeButton.click();
  }
});
