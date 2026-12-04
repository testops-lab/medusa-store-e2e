import { expect, test } from '@playwright/test';

test('[TC-11] 상품명 검색어와 사이즈 필터를 함께 적용하면 두 조건을 모두 만족하는 상품만 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈/카테고리 필터가 변경되는지 확인한다.', async ({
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

  // Then: 적용된 필터 목록에 선택한 사이즈 S가 표시된다.
  const appliedFilters = page.getByTestId('current-refinements');
  await expect(
    appliedFilters.getByText('적용된 필터', { exact: true }),
  ).toBeVisible();
  await expect(
    appliedFilters.getByRole('button', {
      name: 'Size: S 필터 해제',
      exact: true,
    }),
  ).toBeVisible();

  // Then: 기본 정렬은 신상품 순이며, S 옵션이 없거나 검색어가 일치하지 않는 상품은 제외된다.
  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();

  const expectedProducts = ['트레이닝 스웨트셔츠', '린넨 트레이닝 팬츠'];
  const productCards = page.getByTestId('product-wrapper');
  await expect(productCards).toHaveCount(expectedProducts.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedProducts,
  );

  // Then: 가격 슬라이더에 검색 결과의 최저가 27,000원과 최고가 37,000원이 표시된다.
  const minSlider = page.getByRole('slider', { name: '최소가격' });
  const maxSlider = page.getByRole('slider', { name: '최대가격' });
  await expect(minSlider).toBeVisible();
  await expect(maxSlider).toBeVisible();
  await expect(minSlider).toHaveAttribute('aria-valuenow', '27000');
  await expect(maxSlider).toHaveAttribute('aria-valuenow', '37000');

  // Then: 검색 결과 두 상품 모두 S가 있고, L과 XL은 각각 한 상품에 있다.
  const expectedSizes = ['S (2)', 'L (1)', 'XL (1)'];
  const sizeButtons = page.getByRole('button', {
    name: /^(S|M|L|XL) \(\d+\)$/,
  });
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
  await expect(sizeButtons).toHaveCount(expectedSizes.length);
  for (const name of expectedSizes) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  }

  // Then: 카테고리 필터에 스웨트셔츠와 팬츠가 각각 한 개로 표시된다.
  const expectedCategories = ['Sweatshirts (1)', 'Pants (1)'];
  await expect(page.getByText('카테고리', { exact: true })).toBeVisible();
  await expect(page.getByTestId('refinement-category')).toHaveCount(
    expectedCategories.length,
  );
  for (const name of expectedCategories) {
    await expect(
      page.getByRole('checkbox', { name, exact: true }),
    ).toBeVisible();
  }
});
