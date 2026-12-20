import router from '@adonisjs/core/services/router'
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier'
import { middleware } from '#start/kernel'

const InventoryController = () => import('#app/inventory/controllers/inventory_controller')
const AddIngredientController = () => import('#app/inventory/controllers/add_ingredient_controller')
const UpdateIngredientController = () =>
  import('#app/inventory/controllers/update_ingredient_controller')
const AdjustIngredientQuantityController = () =>
  import('#app/inventory/controllers/adjust_ingredient_quantity_controller')
const RemoveIngredientController = () =>
  import('#app/inventory/controllers/remove_ingredient_controller')
const AddIngredientBatchController = () =>
  import('#app/inventory/controllers/add_ingredient_batch_controller')
const UpdateIngredientBatchController = () =>
  import('#app/inventory/controllers/update_ingredient_batch_controller')
const RemoveIngredientBatchController = () =>
  import('#app/inventory/controllers/remove_ingredient_batch_controller')
const InventoryMarkdownController = () =>
  import('#app/inventory/controllers/inventory_markdown_controller')
const UpdateExpiryWarningsController = () =>
  import('#app/inventory/controllers/update_expiry_warnings_controller')

const ShoppingListController = () => import('#app/inventory/controllers/shopping_list_controller')
const AddShoppingItemController = () =>
  import('#app/inventory/controllers/add_shopping_item_controller')
const UpdateShoppingItemController = () =>
  import('#app/inventory/controllers/update_shopping_item_controller')
const RemoveShoppingItemController = () =>
  import('#app/inventory/controllers/remove_shopping_item_controller')
const RestoreShoppingItemController = () =>
  import('#app/inventory/controllers/restore_shopping_item_controller')
const StorePurchasesController = () =>
  import('#app/inventory/controllers/store_purchases_controller')

router
  .group(() => {
    router.get('inventory', [InventoryController, 'render']).as('inventory.index')
    router.post('inventory', [AddIngredientController, 'execute']).as('inventory.store')
    router
      .get('inventory/markdown', [InventoryMarkdownController, 'execute'])
      .as('inventory.markdown')
    router.patch('inventory/:id', [UpdateIngredientController, 'execute']).as('inventory.update')
    router
      .post('inventory/:id/adjust', [AdjustIngredientQuantityController, 'execute'])
      .as('inventory.adjust')
    router.delete('inventory/:id', [RemoveIngredientController, 'execute']).as('inventory.destroy')
    router
      .post('inventory/:id/batches', [AddIngredientBatchController, 'execute'])
      .as('inventory.batches.store')
    router
      .patch('inventory/:id/batches/:batchId', [UpdateIngredientBatchController, 'execute'])
      .as('inventory.batches.update')
    router
      .delete('inventory/:id/batches/:batchId', [RemoveIngredientBatchController, 'execute'])
      .as('inventory.batches.destroy')
    router
      .put('expiry-warnings', [UpdateExpiryWarningsController, 'execute'])
      .as('expiry_warnings.update')
    router.get('shopping', [ShoppingListController, 'render']).as('shopping.index')
    router.post('shopping', [AddShoppingItemController, 'execute']).as('shopping.store')
    router
      .post('shopping/purchases', [StorePurchasesController, 'execute'])
      .as('shopping.purchases.store')
    router
      .post('shopping/restore', [RestoreShoppingItemController, 'execute'])
      .as('shopping.restore')
    router.patch('shopping/:id', [UpdateShoppingItemController, 'execute']).as('shopping.update')
    router.delete('shopping/:id', [RemoveShoppingItemController, 'execute']).as('shopping.destroy')
  })
  .prefix('households/:household')
  .where('household', HOUSEHOLD_ID_PATTERN)
  .use([middleware.auth(), middleware.verified(), middleware.household()])
