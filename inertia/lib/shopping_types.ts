import { type Data } from '@generated/data';

export type ShoppingItem = Data.Inventory.ShoppingItem;

export type PantryProduct = Data.Inventory.PantryProduct;

export type RecipePantryIngredient = Data.Recipes.RecipePantry;

export type PlannedRecipe = Data.Recipes.PlannedRecipe;

export type InventorySettings = Data.Inventory.InventorySettings;

export type ShoppingTripSummary = Data.Inventory.ShoppingTripSummary;

export type Shop = NonNullable<ShoppingTripSummary['shop']>;

export type Receipt = Data.Inventory.Receipt;

export type ReceiptLine = Receipt['lines'][number];

export type BasketItem = Receipt['basket'][number];

export type ReceiptToCheck = Data.Inventory.ReceiptToCheck;
