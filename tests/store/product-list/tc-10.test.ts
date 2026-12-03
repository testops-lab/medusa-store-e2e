import { expect, test } from '@playwright/test';

test('[TC-10] 상품명 검색어와 정렬이 함께 적용되고, 사용자가 선택한 정렬이 관련도 순보다 우선하는지 확인한다.', async ({
  page,
}) => {
  test.setTimeout(20_000);

  // Given: 검색어, 필터, 사용자 지정 정렬을 초기화한 상태에서 시작한다.
  await page.goto(process.env.STOREFRONT_PATH || '/');

  // When: Store에서 상품명 검색어 '린넨'을 입력한다.
  await page.getByRole('button', { name: 'Menu', exact: true }).click();
  await page.getByRole('link', { name: 'Store', exact: true }).click();
  const searchbox = page.getByRole('searchbox', { name: '상품검색' });
  await searchbox.fill('린넨');

  // When: 신상품 순, 낮은가격 순, 높은가격 순, 상품명 오름차순,
  // 상품명 내림차순, 관련도 순을 차례로 선택한다.
  const sortCases = [
    {
      label: '신상품순',
      products: [
        '린넨 트레이닝 팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
      ],
      prices: ['₩37,000', '₩36,000', '₩42,000'],
    },
    {
      label: '낮은가격순',
      products: [
        '베이직 클래식 프리미엄 린넨 셔츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 린넨 셔츠',
      ],
      prices: ['₩36,000', '₩37,000', '₩42,000'],
    },
    {
      label: '높은가격순',
      products: [
        '베이직 클래식 린넨 셔츠',
        '린넨 트레이닝 팬츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
      ],
      prices: ['₩42,000', '₩37,000', '₩36,000'],
    },
    {
      label: '상품명 오름차순',
      products: [
        '린넨 트레이닝 팬츠',
        '베이직 클래식 린넨 셔츠',
        '베이직 클래식 프리미엄 린넨 셔츠',
      ],
      prices: ['₩37,000', '₩42,000', '₩36,000'],
    },
    {
      label: '상품명 내림차순',
      products: [
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
        '린넨 트레이닝 팬츠',
      ],
      prices: ['₩36,000', '₩42,000', '₩37,000'],
    },
    {
      label: '관련도순',
      products: [
        '베이직 클래식 프리미엄 린넨 셔츠',
        '베이직 클래식 린넨 셔츠',
        '린넨 트레이닝 팬츠',
      ],
      prices: ['₩36,000', '₩42,000', '₩37,000'],
    },
  ];
  const productCards = page.getByTestId('product-wrapper');

  for (const [index, { label, products, prices }] of sortCases.entries()) {
    const caseName = `${index + 1}/${sortCases.length} ${label}`;
    await test.step(caseName, async () => {
      await page.getByText(label, { exact: true }).click();

      // Then: 검색어 '린넨'이 유지되며 일치하는 상품 3개만 선택한 기준으로 표시된다.
      await expect(searchbox, `${caseName}: 검색어`).toHaveValue('린넨');
      await expect(page.getByLabel(label, { exact: true })).toBeChecked();
      await expect(productCards, `${caseName}: 상품 수`).toHaveCount(3);
      await expect(productCards.getByTestId('product-title')).toHaveText(
        products,
      );
      await expect(productCards.getByTestId('price')).toHaveText(prices);
    });
  }
});
