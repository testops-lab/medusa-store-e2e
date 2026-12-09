import { adminApiClient } from '../api-client';

export type InventoryItemDto = {
  inventoryItemId: string;
  stockedQuantity: number;
  locationId: string;
};

type InventoryItem = {
  id: string;
  stocked_quantity: number;
  location_levels: { location_id: string; stocked_quantity: number }[];
};

export async function getInventoryItem(sku: string): Promise<InventoryItemDto> {
  const url = new URL('/admin/inventory-items', process.env.MEDUSA_BACKEND_URL);
  url.searchParams.set('sku', sku);
  const response = await adminApiClient.request(url, {
    method: 'GET',
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(
      `Unexpected Response: url=${url} status=${response.status} body=${body}`,
    );
    throw new Error(
      `Inventory lookup failed for SKU ${sku} (HTTP ${response.status})`,
    );
  }

  const { inventory_items }: { inventory_items: InventoryItem[] } =
    await response.json();
  const item = inventory_items[0];
  if (!item) throw new Error(`No inventory item for SKU ${sku}`);
  const location = item.location_levels[0];
  if (!location) throw new Error(`No inventory location for SKU ${sku}`);

  return {
    inventoryItemId: item.id,
    stockedQuantity: item.stocked_quantity,
    locationId: location.location_id,
  };
}

export async function updateInventoryLevel({
  inventoryItemId,
  locationId,
  stockedQuantity,
}: InventoryItemDto): Promise<void> {
  const url = new URL(
    `/admin/inventory-items/${inventoryItemId}/location-levels/${locationId}`,
    process.env.MEDUSA_BACKEND_URL,
  );
  const response = await adminApiClient.request(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ stocked_quantity: stockedQuantity }),
  });
  if (!response.ok) {
    const body = await response.text();
    console.error(
      `Unexpected Response: url=${url} status=${response.status} body=${body}`,
    );
    throw new Error(
      `Inventory update failed for item ${inventoryItemId} at location ${locationId} (HTTP ${response.status})`,
    );
  }
}
