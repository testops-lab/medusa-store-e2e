import { expect, test } from '@playwright/test';

test('[TC-09] 카테고리를 선택하면 해당 카테고리에 등록된 상품이 표시되는지 확인한다.', async ({
  page,
}) => {
  test.setTimeout(15_000);

  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 기본 신상품 순에서 셔츠, 팬츠, 스웨트셔츠, 스웨트팬츠를 하나씩 선택해 상품을 확인한다.
  const categoryCases = [
    {
      category: 'Shirts',
      products: [
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
        '베이직 셔츠',
      ],
    },
    {
      category: 'Pants',
      products: ['코튼 팬츠', '린넨 트레이닝 팬츠'],
    },
    {
      category: 'Sweatshirts',
      products: ['트레이닝 스웨트셔츠'],
    },
    {
      category: 'Sweatpants',
      products: ['라온 스웨트팬츠', '기모 스웨트팬츠', '트레이닝 스웨트팬츠'],
    },
  ];
  const productCards = page.getByTestId('product-wrapper');

  for (const [index, { category, products }] of categoryCases.entries()) {
    await test.step(`${index + 1}/${categoryCases.length} ${category}`, async () => {
      const categoryCheckbox = page.getByRole('checkbox', {
        name: new RegExp(`^${category} \\(\\d+\\)$`),
      });
      await categoryCheckbox.check();

      // Then: 해당 카테고리의 상품만 신상품 순으로 표시된다.
      await expect(categoryCheckbox).toBeChecked();
      await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
      await expect(productCards).toHaveCount(products.length);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        products,
      );

      await categoryCheckbox.uncheck();
    });
  }
});
