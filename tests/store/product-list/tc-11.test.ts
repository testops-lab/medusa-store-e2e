import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import {
  countProductsByCategory,
  countProductsBySize,
  filterProductsBySearchTerm,
  filterProductsBySize,
  getProductPriceRange,
} from '@services/products/list-products';
import { Category, Size } from '@shared/enums';

test('[TC-11] 상품명 검색어와 사이즈 필터를 함께 적용하면 두 조건을 모두 만족하는 상품만 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈/카테고리 필터가 변경되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store에서 상품명 검색어 '트레이닝'을 입력한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();
  const searchbox = page.getByRole('searchbox', { name: '상품검색' });
  const searchTerm = '트레이닝';
  await searchbox.fill(searchTerm);

  // When: 사이즈 S를 선택한다.
  const selectedSize = Size.S;
  const matches = filterProductsBySearchTerm(products, searchTerm);
  const filteredProducts = filterProductsBySize(matches, selectedSize);
  const sizeButton = page.getByRole('button', {
    name: `${selectedSize} (${filteredProducts.length})`,
    exact: true,
  });
  await sizeButton.click();

  // Then: 검색어와 선택한 사이즈가 유지된다.
  await expect(searchbox).toHaveValue(searchTerm);
  await expect(sizeButton).toHaveAttribute('aria-pressed', 'true');

  // Then: 적용된 필터 목록에 선택한 사이즈 S가 표시된다.
  const appliedFilters = page.getByTestId('current-refinements');
  await expect(
    appliedFilters.getByText('적용된 필터', { exact: true }),
  ).toBeVisible();
  await expect(
    appliedFilters.getByRole('button', {
      name: `Size: ${selectedSize} 필터 해제`,
      exact: true,
    }),
  ).toBeVisible();

  // Then: 기본 정렬은 신상품 순이며, S 옵션이 없거나 검색어가 일치하지 않는 상품은 제외된다.
  await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();

  const expectedTitles = [...filteredProducts]
    .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
    .map(({ title }) => title);
  const productCards = page.getByTestId('product-wrapper');
  await expect(productCards).toHaveCount(expectedTitles.length);
  await expect(productCards.getByTestId('product-title')).toHaveText(
    expectedTitles,
  );

  // Then: 가격 슬라이더에 검색 결과의 최저가와 최고가가 표시된다.
  const { min, max } = getProductPriceRange(filteredProducts);
  const minSlider = page.getByRole('slider', { name: '최소가격' });
  const maxSlider = page.getByRole('slider', { name: '최대가격' });
  await expect(minSlider).toBeVisible();
  await expect(maxSlider).toBeVisible();
  await expect(minSlider).toHaveAttribute('aria-valuenow', String(min));
  await expect(maxSlider).toHaveAttribute('aria-valuenow', String(max));

  // Then: 검색 결과에 있는 사이즈와 사이즈별 상품 수가 표시된다.
  const expectedSizes = Object.values(Size)
    .map((size) => ({
      size,
      count: countProductsBySize(filteredProducts, size),
    }))
    .filter(({ count }) => count > 0)
    .map(({ size, count }) => `${size} (${count})`);
  const sizeButtons = page.getByRole('button', {
    name: /^(S|M|L|XL) \(\d+\)$/,
  });
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
  await expect(sizeButtons).toHaveCount(expectedSizes.length);
  for (const name of expectedSizes) {
    await expect(page.getByRole('button', { name, exact: true })).toBeVisible();
  }

  // Then: 검색 결과에 있는 카테고리와 카테고리별 상품 수가 표시된다.
  const expectedCategories = Object.values(Category)
    .map((category) => ({
      category,
      count: countProductsByCategory(filteredProducts, category),
    }))
    .filter(({ count }) => count > 0)
    .map(({ category, count }) => `${category} (${count})`);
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
