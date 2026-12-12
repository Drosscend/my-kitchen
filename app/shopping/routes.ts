import router from '@adonisjs/core/services/router'
import { middleware } from '#start/kernel'

const ShoppingListController = () => import('#app/shopping/controllers/shopping_list_controller')
const AddShoppingItemController = () =>
  import('#app/shopping/controllers/add_shopping_item_controller')
const UpdateShoppingItemController = () =>
  import('#app/shopping/controllers/update_shopping_item_controller')
const RemoveShoppingItemController = () =>
  import('#app/shopping/controllers/remove_shopping_item_controller')
const StorePurchasesController = () =>
  import('#app/shopping/controllers/store_purchases_controller')
const AddRecipeToShoppingListController = () =>
  import('#app/shopping/controllers/add_recipe_to_shopping_list_controller')

router
  .group(() => {
    router.get('shopping', [ShoppingListController, 'render']).as('shopping.index')
    router.post('shopping', [AddShoppingItemController, 'execute']).as('shopping.store')
    router
      .post('shopping/purchases', [StorePurchasesController, 'execute'])
      .as('shopping.purchases.store')
    router.patch('shopping/:id', [UpdateShoppingItemController, 'execute']).as('shopping.update')
    router.delete('shopping/:id', [RemoveShoppingItemController, 'execute']).as('shopping.destroy')
    router
      .post('recipes/:id/shopping', [AddRecipeToShoppingListController, 'execute'])
      .as('recipes.shopping.store')
  })
  .use([middleware.auth(), middleware.verified()])
