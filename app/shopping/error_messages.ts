import { ingredientErrorMessages } from '#app/inventory/error_messages'

export const shoppingErrorMessages = {
  ...ingredientErrorMessages,
  invalid_purchase_quantity: 'La quantité à acheter doit être positive',
  incompatible_unit: "Cette unité ne se convertit pas dans celle de l'inventaire",
  shopping_item_not_found: 'Article introuvable dans la liste de courses',
  missing_expiry_date: 'Un produit frais demande une date de péremption, ou « Sans date »',
} as const
