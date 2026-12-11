import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import {
  countProductsByCategory,
  countProductsBySize,
  filterProductsByCategory,
  getProductPriceRange,
} from '@services/products/list-products';
import { Category, Size } from '@shared/enums';

test('[TC-09] 카테고리를 선택하면 해당 카테고리에 등록된 상품이 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈필터가 변경되는지 확인한다.', async ({
  page,
  products,
}) => {
  test.setTimeout(15_000);

  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  const categories = [
    Category.Shirts,
    Category.Pants,
    Category.Sweatshirts,
    Category.Sweatpants,
  ];

  for (const [index, category] of categories.entries()) {
    await test.step(`${index + 1}/${categories.length} ${category}`, async () => {
      // When: 기본 신상품순에서 카테고리를 선택한다.
      const categoryCheckbox = page.getByRole('checkbox', {
        name: new RegExp(`^${category} \\(\\d+\\)$`),
      });
      await categoryCheckbox.check();

      // Then: 해당 카테고리의 상품만 신상품 순으로 표시된다.
      await expect(categoryCheckbox).toBeChecked();
      await expect(page.getByLabel('신상품순', { exact: true })).toBeChecked();
      const filteredProducts = filterProductsByCategory(products, category);
      const titles = filteredProducts
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map(({ title }) => title);
      const productCards = page.getByTestId('product-wrapper');
      await expect(productCards).toHaveCount(titles.length);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        titles,
      );

      // Then: 적용된 필터 목록에 선택한 카테고리가 표시된다.
      const appliedFilters = page.getByTestId('current-refinements');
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
      const { min, max } = getProductPriceRange(filteredProducts);
      const minSlider = page.getByRole('slider', { name: '최소가격' });
      const maxSlider = page.getByRole('slider', { name: '최대가격' });
      if (min === max) {
        await expect(minSlider).toBeHidden();
        await expect(maxSlider).toBeHidden();
      } else {
        await expect(minSlider).toBeVisible();
        await expect(maxSlider).toBeVisible();
        await expect(minSlider).toHaveAttribute('aria-valuenow', String(min));
        await expect(maxSlider).toHaveAttribute('aria-valuenow', String(max));
      }

      // Then: 사이즈 버튼 옆에 현재 카테고리에서 그 사이즈로 구매할 수 있는 상품 수가 표시된다.
      await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
      const visibleSizes = Object.values(Size)
        .map((size) => ({
          size,
          count: countProductsBySize(filteredProducts, size),
        }))
        .filter(({ count }) => count > 0)
        .map(({ size, count }) => `${size} (${count})`);
      const sizeButtons = page.getByRole('button', {
        name: /^(S|M|L|XL) \(\d+\)$/,
      });
      await expect(sizeButtons).toHaveCount(visibleSizes.length);
      for (const name of visibleSizes) {
        await expect(
          page.getByRole('button', { name, exact: true }),
        ).toBeVisible();
      }

      // Then: 카테고리를 선택한 뒤에도 네 카테고리 각각의 전체 상품 수가 표시된다.
      await expect(page.getByText('카테고리', { exact: true })).toBeVisible();
      const categoryOptions = page.getByTestId('refinement-category');
      await expect(categoryOptions).toHaveCount(categories.length);
      for (const option of categories) {
        const name = `${option} (${countProductsByCategory(products, option)})`;
        await expect(
          page.getByRole('checkbox', { name, exact: true }),
        ).toBeVisible();
      }

      // 선택한 카테고리 필터를 해제한다.
      await categoryCheckbox.uncheck();
      await expect(productCards).toHaveCount(products.length);
    });
  }
});
