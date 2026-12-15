# List what runs out in the stock change itself

A product that reaches zero or falls under its threshold joins the shopping list in the same transaction, through `StockWriter`, which every stock change goes through. Deriving the list from the pantry on each read would bring back an item the user removed, and never drop a product they stopped buying: only the crossing counts. A unique constraint keeps one item per ingredient; deleting the ingredient leaves the item standing alone.
