import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import {
  filterProductsBySize,
  getProductPriceRange,
  countProductsBySize,
  countProductsByCategory,
} from '@services/products/list-products';
import { Size, Category } from '@shared/enums';

test('[TC-08] 사이즈를 선택하면 해당 사이즈가 등록된 상품이 표시되는지 확인한다. 검색 조건에 맞게 가격 슬라이더, 사이즈/카테고리 필터가 변경되는지 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 처음 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // Then: 사이즈 필터가 표시된다.
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();

  for (const size of [Size.S, Size.M, Size.L, Size.XL]) {
    await test.step(`${size} 사이즈`, async () => {
      // Then: 사이즈 옆에 해당 옵션을 보유한 상품 수가 표시된다.
      const filteredProducts = filterProductsBySize(products, size);

      const sizeButton = page.getByRole('button', {
        name: `${size} (${filteredProducts.length})`,
        exact: true,
      });

      await expect(sizeButton).toBeVisible();

      // When: 사이즈를 선택한다.
      await sizeButton.click();

      // Then: 적용된 필터 목록에 선택한 사이즈가 표시된다.
      const appliedFilters = page.getByTestId('current-refinements');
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
      const titles = filteredProducts
        .sort((a, b) => Date.parse(b.createdAt) - Date.parse(a.createdAt))
        .map((product) => product.title);
      const productCards = page.getByTestId('product-wrapper');
      await expect(productCards).toHaveCount(titles.length);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        titles,
      );

      // Then: 가격 슬라이더에 선택한 사이즈 상품의 최저가와 최고가가 표시된다.
      const { min, max } = getProductPriceRange(filteredProducts);
      const minSlider = page.getByRole('slider', { name: '최소가격' });
      const maxSlider = page.getByRole('slider', { name: '최대가격' });
      await expect(minSlider).toBeVisible();
      await expect(maxSlider).toBeVisible();
      await expect(minSlider).toHaveAttribute('aria-valuenow', String(min));
      await expect(maxSlider).toHaveAttribute('aria-valuenow', String(max));

      // Then: 사이즈 버튼 옆에 현재 목록에서 그 사이즈로 구매할 수 있는 상품 수가 표시된다.
      await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
      const sizeButtons = page.getByRole('button', {
        name: /^(S|M|L|XL) \(\d+\)$/,
      });
      const visibleSizes = Object.values(Size)
        .map((option) => ({
          option,
          count: countProductsBySize(filteredProducts, option),
        }))
        .filter(({ count }) => count > 0)
        .map(({ option, count }) => `${option} (${count})`);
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
      const visibleCategories = Object.values(Category)
        .map((category) => ({
          category,
          count: countProductsByCategory(filteredProducts, category),
        }))
        .filter(({ count }) => count > 0)
        .map(({ category, count }) => `${category} (${count})`);
      await expect(categoryOptions).toHaveCount(visibleCategories.length);
      for (const name of visibleCategories) {
        await expect(
          page.getByRole('checkbox', { name, exact: true }),
        ).toBeVisible();
      }

      // 선택한 사이즈 필터를 해제한다.
      await sizeButton.click();
    });
  }
});
