# Derive the ingredient quantity from its batches

Stock bought on different days has different expiry dates, so it lives in `ingredient_batches` and the quantity of an ingredient is the sum of its batches: a stored total would be an invariant Postgres cannot check. The batches belong to the `Ingredient` aggregate, rewritten as a whole under stable identifiers that the interface and assistants address. A decrease consumes the batches that expire first; an increase joins the latest one. A frozen product is a separate ingredient.
