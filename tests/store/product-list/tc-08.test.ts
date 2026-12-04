import { expect, test } from '@playwright/test';

test('[TC-08] 사이즈를 선택하면 해당 사이즈가 등록된 상품이 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈/카테고리 필터가 변경되는지 확인한다.', async ({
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
      visibleSizes: ['S (4)', 'M (1)', 'L (1)', 'XL (1)'],
      categories: ['Shirts (2)', 'Pants (1)', 'Sweatshirts (1)'],
      minPrice: '27000',
      maxPrice: '42000',
      products: [
        '트레이닝 스웨트셔츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 린넨 셔츠',
        '베이직 셔츠',
      ],
    },
    {
      size: 'M',
      visibleSizes: ['S (1)', 'M (3)', 'L (1)', 'XL (1)'],
      categories: ['Shirts (2)', 'Sweatpants (1)'],
      minPrice: '33000',
      maxPrice: '42000',
      products: [
        '트레이닝 스웨트팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
      ],
    },
    {
      size: 'L',
      visibleSizes: ['S (1)', 'M (1)', 'L (3)'],
      categories: ['Pants (1)', 'Shirts (1)', 'Sweatpants (1)'],
      minPrice: '36000',
      maxPrice: '39000',
      products: [
        '기모 스웨트팬츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
      ],
    },
    {
      size: 'XL',
      visibleSizes: ['S (1)', 'M (1)', 'XL (4)'],
      categories: ['Sweatpants (2)', 'Pants (1)', 'Sweatshirts (1)'],
      minPrice: '21000',
      maxPrice: '33000',
      products: [
        '라온 스웨트팬츠',
        '코튼 팬츠',
        '트레이닝 스웨트셔츠',
        '트레이닝 스웨트팬츠',
      ],
    },
  ];
  const productCards = page.getByTestId('product-wrapper');
  const minSlider = page.getByRole('slider', { name: '최소가격' });
  const maxSlider = page.getByRole('slider', { name: '최대가격' });
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();

  const appliedFilters = page.getByTestId('current-refinements');
  for (const {
    size,
    products,
    minPrice,
    maxPrice,
    categories,
    visibleSizes,
  } of sizeCases) {
    await test.step(`${size} 사이즈`, async () => {
      const sizeButton = page.getByRole('button', {
        name: `${size} (${products.length})`,
        exact: true,
      });
      // Then: 사이즈 옆에 해당 옵션을 보유한 상품 수가 표시된다.
      await expect(sizeButton).toBeVisible();
      await sizeButton.click();

      // Then: 적용된 필터 목록에 선택한 사이즈가 표시된다.
      await expect(
        appliedFilters.getByText('적용된 필터', { exact: true }),
      ).toBeVisible();
      await expect(
        appliedFilters.getByRole('button', {
          name: `Size: ${size} 필터 해제`,
          exact: true,
        }),
      ).toBeVisible();

      // Then: 해당 사이즈가 있는 상품만 신상품 순으로 표시된다.
      await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
      await expect(productCards).toHaveCount(products.length);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        products,
      );

      // Then: 가격 슬라이더에 선택한 사이즈 상품의 최저가와 최고가가 표시된다.
      await expect(minSlider).toBeVisible();
      await expect(maxSlider).toBeVisible();
      await expect(minSlider).toHaveAttribute('aria-valuenow', minPrice);
      await expect(maxSlider).toHaveAttribute('aria-valuenow', maxPrice);

      // Then: 사이즈 버튼 옆에 현재 목록에서 그 사이즈로 구매할 수 있는 상품 수가 표시된다.
      await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
      const sizeButtons = page.getByRole('button', {
        name: /^(S|M|L|XL) \(\d+\)$/,
      });
      await expect(sizeButtons).toHaveCount(visibleSizes.length);
      for (const name of visibleSizes) {
        await expect(
          page.getByRole('button', { name, exact: true }),
        ).toBeVisible();
      }

      // Then: 카테고리별 상품 수가 현재 검색 결과와 일치한다.
      await expect(page.getByText('카테고리', { exact: true })).toBeVisible();
      const categoryOptions = page.getByRole('checkbox', {
        name: /^(Shirts|Pants|Sweatshirts|Sweatpants) \(\d+\)$/,
      });
      await expect(categoryOptions).toHaveCount(categories.length);
      for (const name of categories) {
        await expect(
          page.getByRole('checkbox', { name, exact: true }),
        ).toBeVisible();
      }

      await sizeButton.click();
    });
  }
});
