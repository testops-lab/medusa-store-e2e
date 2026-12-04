import { expect, test } from '@playwright/test';

test('[TC-09] 카테고리를 선택하면 해당 카테고리에 등록된 상품이 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈필터가 변경되는지 확인한다.', async ({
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
      minPrice: '30000',
      maxPrice: '42000',
      visibleSizes: ['S (2)', 'M (2)', 'L (1)'],
      products: [
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
        '베이직 셔츠',
      ],
    },
    {
      category: 'Pants',
      minPrice: '21000',
      maxPrice: '37000',
      visibleSizes: ['S (1)', 'L (1)', 'XL (1)'],
      products: ['코튼 팬츠', '린넨 트레이닝 팬츠'],
    },
    {
      category: 'Sweatshirts',
      minPrice: '27000',
      maxPrice: '27000',
      visibleSizes: ['S (1)', 'XL (1)'],
      products: ['트레이닝 스웨트셔츠'],
    },
    {
      category: 'Sweatpants',
      minPrice: '31500',
      maxPrice: '39000',
      visibleSizes: ['M (1)', 'L (1)', 'XL (2)'],
      products: ['라온 스웨트팬츠', '기모 스웨트팬츠', '트레이닝 스웨트팬츠'],
    },
  ];
  const productCards = page.getByTestId('product-wrapper');

  const appliedFilters = page.getByTestId('current-refinements');
  const minSlider = page.getByRole('slider', { name: '최소가격' });
  const maxSlider = page.getByRole('slider', { name: '최대가격' });
  const sizeButtons = page.getByRole('button', {
    name: /^(S|M|L|XL) \(\d+\)$/,
  });
  const categoryOptions = page.getByTestId('refinement-category');

  for (const [index, categoryCase] of categoryCases.entries()) {
    const { category, products, minPrice, maxPrice, visibleSizes } =
      categoryCase;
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

      // Then: 적용된 필터 목록에 선택한 카테고리가 표시된다.
      await expect(
        appliedFilters.getByText('적용된 필터', { exact: true }),
      ).toBeVisible();
      await expect(
        appliedFilters.getByRole('button', {
          name: `카테고리: ${category} 필터 해제`,
          exact: true,
        }),
      ).toBeVisible();

      // Then: 최저가와 최고가가 같으면 가격 슬라이더를 숨기고, 다르면 두 가격을 표시한다.
      if (minPrice === maxPrice) {
        await expect(minSlider).toBeHidden();
        await expect(maxSlider).toBeHidden();
      } else {
        await expect(minSlider).toBeVisible();
        await expect(maxSlider).toBeVisible();
        await expect(minSlider).toHaveAttribute('aria-valuenow', minPrice);
        await expect(maxSlider).toHaveAttribute('aria-valuenow', maxPrice);
      }

      // Then: 사이즈 버튼 옆에 현재 카테고리에서 그 사이즈로 구매할 수 있는 상품 수가 표시된다.
      await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
      await expect(sizeButtons).toHaveCount(visibleSizes.length);
      for (const name of visibleSizes) {
        await expect(
          page.getByRole('button', { name, exact: true }),
        ).toBeVisible();
      }

      // Then: 카테고리를 선택한 뒤에도 네 카테고리 각각의 전체 상품 수가 표시된다.
      await expect(page.getByText('카테고리', { exact: true })).toBeVisible();
      await expect(categoryOptions).toHaveCount(categoryCases.length);
      for (const option of categoryCases) {
        const name = `${option.category} (${option.products.length})`;
        await expect(
          page.getByRole('checkbox', { name, exact: true }),
        ).toBeVisible();
      }

      await categoryCheckbox.uncheck();
    });
  }
});
