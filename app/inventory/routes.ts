import router from '@adonisjs/core/services/router';
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier';
import { middleware } from '#start/kernel';
import { receiptThrottle } from '#start/limiter';

const InventoryController = () => import('#app/inventory/controllers/inventory_controller');
const AddIngredientController = () => import('#app/inventory/controllers/add_ingredient_controller');
const FiledProductController = () => import('#app/inventory/controllers/filed_product_controller');
const UpdateIngredientController = () => import('#app/inventory/controllers/update_ingredient_controller');

const RemoveIngredientController = () => import('#app/inventory/controllers/remove_ingredient_controller');
const AddIngredientBatchController = () => import('#app/inventory/controllers/add_ingredient_batch_controller');
const RestoreIngredientBatchController = () => import('#app/inventory/controllers/restore_ingredient_batch_controller');
const AdjustIngredientBatchController = () => import('#app/inventory/controllers/adjust_ingredient_batch_controller');
const UpdateIngredientBatchController = () => import('#app/inventory/controllers/update_ingredient_batch_controller');
const RemoveIngredientBatchController = () => import('#app/inventory/controllers/remove_ingredient_batch_controller');
const UpdateExpiryWarningsController = () => import('#app/inventory/controllers/update_expiry_warnings_controller');

const ShoppingListController = () => import('#app/inventory/controllers/shopping_list_controller');
const AddShoppingItemController = () => import('#app/inventory/controllers/add_shopping_item_controller');
const UpdateShoppingItemController = () => import('#app/inventory/controllers/update_shopping_item_controller');
const MoveShoppingItemController = () => import('#app/inventory/controllers/move_shopping_item_controller');
const RemoveShoppingItemController = () => import('#app/inventory/controllers/remove_shopping_item_controller');
const RestoreShoppingItemController = () => import('#app/inventory/controllers/restore_shopping_item_controller');
const StoreTripItemController = () => import('#app/inventory/controllers/store_trip_item_controller');
const StorePurchasesController = () => import('#app/inventory/controllers/store_purchases_controller');
const MonthSpendingController = () => import('#app/inventory/controllers/month_spending_controller');
const YearSpendingController = () => import('#app/inventory/controllers/year_spending_controller');
const PurchasedProductsController = () => import('#app/inventory/controllers/purchased_products_controller');
const ShoppingTripsController = () => import('#app/inventory/controllers/shopping_trips_controller');
const ShoppingTripController = () => import('#app/inventory/controllers/shopping_trip_controller');
const SaveTripPaymentController = () => import('#app/inventory/controllers/save_trip_payment_controller');
const RemoveShoppingTripController = () => import('#app/inventory/controllers/remove_shopping_trip_controller');

const UpdateInventorySettingsController = () =>
	import('#app/inventory/controllers/update_inventory_settings_controller');

const PriceHistoryController = () => import('#app/inventory/controllers/price_history_controller');
const ReadReceiptController = () => import('#app/inventory/controllers/read_receipt_controller');
const ReceiptController = () => import('#app/inventory/controllers/receipt_controller');
const StoreReceiptController = () => import('#app/inventory/controllers/store_receipt_controller');
const DiscardReceiptController = () => import('#app/inventory/controllers/discard_receipt_controller');

router
	.group(() => {
		router.get('inventory', [InventoryController, 'render']).as('inventory.index');
		router.post('inventory', [AddIngredientController, 'execute']).as('inventory.store');
		router.get('inventory/filing', [FiledProductController, 'execute']).as('inventory.filing');
		router.patch('inventory/:id', [UpdateIngredientController, 'execute']).as('inventory.update');
		router.delete('inventory/:id', [RemoveIngredientController, 'execute']).as('inventory.destroy');
		router.post('inventory/:id/batches', [AddIngredientBatchController, 'execute']).as('inventory.batches.store');
		router
			.post('inventory/:id/batches/restore', [RestoreIngredientBatchController, 'execute'])
			.as('inventory.batches.restore');
		router
			.patch('inventory/:id/batches/:batchId', [UpdateIngredientBatchController, 'execute'])
			.as('inventory.batches.update');
		router
			.post('inventory/:id/batches/:batchId/adjust', [AdjustIngredientBatchController, 'execute'])
			.as('inventory.batches.adjust');
		router
			.delete('inventory/:id/batches/:batchId', [RemoveIngredientBatchController, 'execute'])
			.as('inventory.batches.destroy');
		router.put('inventory-settings', [UpdateInventorySettingsController, 'execute']).as('inventory.settings.update');
		router.put('expiry-warnings', [UpdateExpiryWarningsController, 'execute']).as('expiry_warnings.update');
		router.get('shopping', [ShoppingListController, 'render']).as('shopping.index');
		router.post('shopping', [AddShoppingItemController, 'execute']).as('shopping.store');
		router.post('shopping/purchases', [StorePurchasesController, 'execute']).as('shopping.purchases.store');
		router.post('shopping/restore', [RestoreShoppingItemController, 'execute']).as('shopping.restore');
		router.patch('shopping/:id', [UpdateShoppingItemController, 'execute']).as('shopping.update');
		router.put('shopping/:id/place', [MoveShoppingItemController, 'execute']).as('shopping.move');
		router.delete('shopping/:id', [RemoveShoppingItemController, 'execute']).as('shopping.destroy');
		router.get('shopping/prices', [PriceHistoryController, 'execute']).as('prices.show');
		router.get('shopping/spending', [MonthSpendingController, 'render']).as('spending.show');
		router.get('shopping/spending/year', [YearSpendingController, 'render']).as('spending.year');
		router.post('shopping/receipts', [ReadReceiptController, 'execute']).as('receipts.read').use(receiptThrottle);
		router.get('shopping/receipts/:id', [ReceiptController, 'render']).as('receipts.show');
		router.post('shopping/receipts/:id', [StoreReceiptController, 'execute']).as('receipts.store');
		router.delete('shopping/receipts/:id', [DiscardReceiptController, 'execute']).as('receipts.destroy');
		router.get('shopping/products', [PurchasedProductsController, 'render']).as('purchases.products');
		router.get('shopping/purchases', [ShoppingTripsController, 'render']).as('purchases.index');
		router.get('shopping/purchases/:id', [ShoppingTripController, 'render']).as('purchases.show');
		router.put('shopping/purchases/:id/payment', [SaveTripPaymentController, 'execute']).as('purchases.payment.update');
		router
			.post('shopping/purchases/:id/items/:itemId', [StoreTripItemController, 'execute'])
			.as('purchases.items.store');
		router.delete('shopping/purchases/:id', [RemoveShoppingTripController, 'execute']).as('purchases.destroy');
	})
	.prefix('households/:household')
	.where('household', HOUSEHOLD_ID_PATTERN)
	.use([middleware.auth(), middleware.verified(), middleware.household()]);
