import router from '@adonisjs/core/services/router';
import { HOUSEHOLD_ID_PATTERN } from '#households/domain/household_identifier';
import { middleware } from '#start/kernel';

const RecipeLibraryController = () => import('#app/recipes/controllers/recipe_library_controller');
const RecipeController = () => import('#app/recipes/controllers/recipe_controller');
const NewRecipeController = () => import('#app/recipes/controllers/new_recipe_controller');
const AddRecipeController = () => import('#app/recipes/controllers/add_recipe_controller');
const EditRecipeController = () => import('#app/recipes/controllers/edit_recipe_controller');
const UpdateRecipeController = () => import('#app/recipes/controllers/update_recipe_controller');
const DeleteRecipeController = () => import('#app/recipes/controllers/delete_recipe_controller');

const TakeOutRecipeController = () => import('#app/recipes/controllers/take_out_recipe_controller');
const LinkRecipeIngredientsController = () => import('#app/recipes/controllers/link_recipe_ingredients_controller');

const AddRecipeToShoppingListController = () =>
	import('#app/recipes/controllers/add_recipe_to_shopping_list_controller');

router
	.group(() => {
		router.get('recipes', [RecipeLibraryController, 'render']).as('recipes.index');
		router.get('recipes/new', [NewRecipeController, 'render']).as('recipes.create');
		router.post('recipes', [AddRecipeController, 'execute']).as('recipes.store');
		router.get('recipes/:id', [RecipeController, 'render']).as('recipes.show');
		router.get('recipes/:id/edit', [EditRecipeController, 'render']).as('recipes.edit');
		router.put('recipes/:id', [UpdateRecipeController, 'execute']).as('recipes.update');
		router.delete('recipes/:id', [DeleteRecipeController, 'execute']).as('recipes.destroy');
		router.post('recipes/:id/shopping', [AddRecipeToShoppingListController, 'execute']).as('recipes.shopping.store');
		router.put('recipes/:id/links', [LinkRecipeIngredientsController, 'execute']).as('recipes.links.update');
		router.post('recipes/:id/take-out', [TakeOutRecipeController, 'execute']).as('recipes.take_out');
	})
	.prefix('households/:household')
	.where('household', HOUSEHOLD_ID_PATTERN)
	.use([middleware.auth(), middleware.verified(), middleware.household()]);
