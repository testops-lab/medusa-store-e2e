import {
  getInventoryItem,
  InventoryItemDto,
  updateInventoryLevel,
} from '@api/admin/products/inventories';
import { expect, test } from '@playwright/test';
import { Size } from '@shared/enums';

test.describe('[TC-24]', { lock: '-exclusive-' }, () => {
  const sku = 'basic-classic-linen-shirt-m';
  let original: InventoryItemDto | undefined;

  test.afterEach('tearDown', async () => {
    if (original) {
      await updateInventoryLevel(original);
      original = undefined;
    }
  });

  test('선택한 옵션이 품절임을 확인할 수 있는지 검증한다.', async ({
    page,
  }) => {
    // Given: 공개 상품 베이직 클래식 린넨 셔츠의 S는 재고가 있고 M은 품절이다.
    original = await getInventoryItem(sku);
    await updateInventoryLevel({ ...original, stockedQuantity: 0 });

    // When: 상품 상세 페이지에 접속한다.
    const storefrontPath = (process.env.STOREFRONT_PATH || '/').replace(
      /\/$/,
      '',
    );
    await page.goto(`${storefrontPath}/products/basic-classic-linen-shirt`);

    // Then: 상품 상세 페이지가 표시된다.
    await expect(
      page.getByRole('heading', {
        name: '베이직 클래식 린넨 셔츠',
        exact: true,
      }),
    ).toBeVisible();

    // Given: S를 선택해 장바구니에 담을 수 있는 상태인지 확인한다.
    const options = page.getByTestId('product-options');
    await options.getByRole('button', { name: Size.S, exact: true }).click();
    const cartButton = page.getByTestId('add-product-button');
    await expect(cartButton).toHaveAccessibleName('장바구니 담기');
    await expect(cartButton).toBeEnabled();

    // When: 사이즈 옵션 M을 선택하고 화면을 확인한다.
    await options.getByRole('button', { name: Size.M, exact: true }).click();

    // Then: 선택한 M이 품절로 표시되고 장바구니 담기 버튼이 비활성화된다.
    await expect(cartButton).toBeVisible();
    await expect(cartButton).toHaveText('품절');
    await expect(cartButton).toBeDisabled();
  });
});
