import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import {
  countProductsByCategory,
  countProductsBySize,
  getProductPriceRange,
} from '@services/products/list-products';
import { Category, Size } from '@shared/enums';

test('[TC-01] Store에서 제공하는 정렬 및 필터를 확인한다.', async ({
  page,
  products,
}) => {
  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // Then: 관련도 순, 신상품 순, 낮은가격 순, 높은가격 순,
  // 상품명 오름차순, 상품명 내림차순이 표시된다.
  const sortOptions = [
    '관련도순',
    '신상품순',
    '낮은가격순',
    '높은가격순',
    '상품명 오름차순',
    '상품명 내림차순',
  ];
  for (const label of sortOptions) {
    await test.step(`정렬 기준: ${label}`, async () => {
      await expect(page.getByText(label, { exact: true })).toBeVisible();
    });
  }

  // Then: 가격 슬라이더가 표시된다. 가격 슬라이더의 최솟값은 전체 상품 목록에서 제일 저렴한 상품의 가격이고, 최댓값은 제일 비싼 상품의 가격으로 표시된다.
  const priceRange = getProductPriceRange(products);
  await expect(page.getByRole('slider', { name: '최소가격' })).toHaveAttribute(
    'aria-valuenow',
    String(priceRange.min),
  );
  await expect(page.getByRole('slider', { name: '최대가격' })).toHaveAttribute(
    'aria-valuenow',
    String(priceRange.max),
  );

  // Then: 사이즈 필터가 표시된다. 사이즈 필터와 각 사이즈 옵션을 보유한 상품의 개수가 표시된다.
  await expect(page.getByRole('heading', { name: /사이즈/ })).toBeVisible();
  for (const size of Object.values(Size)) {
    const count = countProductsBySize(products, size);
    await test.step(`사이즈 필터: ${size} (${count})`, async () => {
      await expect(
        page.getByRole('button', { name: `${size} (${count})`, exact: true }),
      ).toBeVisible();
    });
  }

  // Then: 카테고리 필터와 각 카테고리에 소속된 상품의 개수가 표시된다.
  for (const category of Object.values(Category)) {
    const count = countProductsByCategory(products, category);
    await test.step(`카테고리 필터: ${category} (${count})`, async () => {
      await expect(
        page.getByRole('checkbox', {
          name: `${category} (${count})`,
          exact: true,
        }),
      ).toBeVisible();
    });
  }
});
