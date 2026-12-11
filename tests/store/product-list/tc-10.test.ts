import { expect } from '@playwright/test';
import { test } from '@fixtures/list-products';
import {
  filterProductsBySearchTerm,
  getProductPriceRange,
} from '@services/products/list-products';

test('[TC-10] 상품명 검색어와 정렬이 함께 적용되고, 사용자가 선택한 정렬이 관련도 순보다 우선하는지 확인한다.', async ({
  page,
  products,
}) => {
  test.setTimeout(20_000);

  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store 메뉴에 접속한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();

  // When: 상품명 검색란에 린넨을 입력한다.
  const searchbox = page.getByRole('searchbox', { name: '상품검색' });
  const searchTerm = '린넨';
  await searchbox.fill(searchTerm);

  const matches = filterProductsBySearchTerm(products, searchTerm).map(
    (product) => ({
      title: product.title,
      createdAt: Date.parse(product.createdAt),
      price: getProductPriceRange([product]).min,
    }),
  );
  const sortCases = [
    {
      label: '신상품순',
      ordered: [...matches].sort((a, b) => b.createdAt - a.createdAt),
    },
    {
      label: '낮은가격순',
      ordered: [...matches].sort((a, b) => a.price - b.price),
    },
    {
      label: '높은가격순',
      ordered: [...matches].sort((a, b) => b.price - a.price),
    },
    {
      label: '상품명 오름차순',
      ordered: [...matches].sort((a, b) =>
        a.title.localeCompare(b.title, 'ko-KR'),
      ),
    },
    {
      label: '상품명 내림차순',
      ordered: [...matches].sort((a, b) =>
        b.title.localeCompare(a.title, 'ko-KR'),
      ),
    },
  ];
  // 관련도 순위는 검색 엔진이 결정하므로 이 검색어의 기대 순서를 명시한다.
  const relevanceTitles = [
    '베이직 클래식 프리미엄 린넨 셔츠',
    '베이직 클래식 린넨 셔츠',
    '린넨 트레이닝 팬츠',
  ];
  sortCases.push({
    label: '관련도순',
    ordered: [...matches].sort(
      (a, b) =>
        relevanceTitles.indexOf(a.title) - relevanceTitles.indexOf(b.title),
    ),
  });

  for (const [index, { label, ordered }] of sortCases.entries()) {
    const caseName = `${index + 1}/${sortCases.length} ${label}`;
    await test.step(caseName, async () => {
      // When: 정렬 기준을 선택한다.
      await page.getByText(label, { exact: true }).click();

      // Then: 검색어 '린넨'이 유지되며 일치하는 상품만 선택한 기준으로 표시된다.
      await expect(searchbox).toHaveValue(searchTerm);
      await expect(page.getByLabel(label, { exact: true })).toBeChecked();
      const productCards = page.getByTestId('product-wrapper');
      await expect(productCards).toHaveCount(matches.length);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        label === '관련도순'
          ? relevanceTitles
          : ordered.map(({ title }) => title),
      );
      // Then: 각 상품 카드에 옵션 최저가가 원화로 표시된다.
      const won = new Intl.NumberFormat('ko-KR', {
        style: 'currency',
        currency: 'KRW',
      });
      await expect(productCards.getByTestId('price')).toHaveText(
        ordered.map(({ price }) => won.format(price)),
      );
    });
  }
});
