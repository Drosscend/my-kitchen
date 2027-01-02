# Glossary

The words of the domain, as the code and the interface use them. The kitchen belongs to a household: its pantry, shopping list, warning days, recipes and cooking sessions. Every user has a household of their own ([ADR 0016](docs/adr/0016-households-own-the-data.md)).

## Identity

**User**: a person with an account, identified by a confirmed e-mail address, or by a linked Google account.

**First name** ("Prénom"): what the app calls a user, required at signup. Google gives it, or it is read from the start of the address, "kevin.veronesi@" giving "Kevin".

**Avatar**: the food drawn for a user, seen by the members of their households. Drawn at random at signup, changed from the account page. Two people may have the same one.

**Session**: a browser signed in to an account. It ends when the user signs out of it, from there or from another device, when their password changes on another device, or after thirty days without use. Never the cooking session, which needs no account.

**E-mail code**: six digits mailed at sign-up, valid for an hour, that confirm the address and open the application ([ADR 0025](docs/adr/0025-confirm-an-address-with-a-code.md)).

**Address change link**: a single use link mailed to the new address of an account, which takes it once the link is opened.

**Password reset token**: a single use, hashed link mailed to a user who forgot their password. A change of password or address ends it.

**Phone sign-in code**: a single use, hashed link shown as a QR code on a signed-in device ("Connecter un téléphone"), valid two minutes, which signs a phone in to the same account once its user confirms. A new code, a new password or a device signed out ends it ([ADR 0023](docs/adr/0023-sign-a-phone-in-with-a-code.md)).

**Welcome** ("Accueil"): the steps an account goes through once, before its pantry opens for the first time: who it is, what would help the most, what the application does, who shares the kitchen, its assistant, and its phone. It is over once the step of the phone is reached, or when it is skipped. What is chosen there is saved at once. Its examples come from a made-up kitchen, never from a household ([ADR 0024](docs/adr/0024-welcome-with-the-components-of-the-application.md)).

**Connected application**: an assistant the user authorized on the consent page to call the MCP endpoint, an OAuth connection in the code. Revoked from the account page.

## Households

**Household** ("Foyer"): the people who share a kitchen, with its pantry, shopping list and recipes. Every account has one of its own from its sign-up, named after its first name and renamed with it, until its creator names it.

**Own household**: the one an account opened at sign-up, listed first wherever the user picks a household. The assistant works on every household of its user and asks which one when a request does not say.

**Remembered household**: the household a device opened last, where the short address of a section (`/inventory`, `/shopping`, `/recipes`) and the account page lead; the own household when the device remembers none.

**Member**: a user who belongs to a household. A person may belong to several. A member leaves, or is removed by the creator, taking nothing: what they added stays with the household, and the last one out deletes it. Once removed, they only come back with a new invitation.

**Creator**: the member who created a household, who manages it and is never removed from it: its name, its invitations, its warning days, and whether it follows dates and prices. A household whose creator deleted their account has none, and nobody manages it.

**Guest** ("invité"): in the welcome, somebody who already belongs to a household besides their own. They are told who created it, and are offered neither its settings nor to invite, which are for its creator.

**Invitation**: a link its creator makes to join a household, open seven days to whoever holds it, mailed to an address or handed out. One mailed also waits at the top of the bell of its address, and is pushed to its devices, until that address joins or declines it. Once expired, it is deleted the next night, with the address it holds. Removing a member ends the links and the invitation of their address. Joining needs a confirmed address.

## Inventory

**Pantry** ("Garde-manger"): the food a household keeps at home, in the fridge, the freezer and the cupboards, and its household products.

**Ingredient** ("Produit" on its own sheet): an item of the pantry, with a name, a unit, a category, a state, a low stock threshold and its batches. Its quantity is the sum of its batches, in grams, millilitres or pieces: grams or millilitres as soon as every batch has a weight or a volume.

**Category**: what an ingredient is, such as a vegetable, a drink or a cooked meal. What stands in a can or a jar belongs to "Conserves", even a vegetable or a fish, but jam, compote and fruit in syrup go with "Produits sucrés", and sauces, oils, salt, spices, gherkins and what is pickled in vinegar with "Condiments et épices". Eggs, plant milks and coconut milk go with dairy, what one bakes with, baking soda and sweeteners included, goes with bread, and crisps, nuts and olives with "Apéritif". What nobody eats or drinks goes to "Maison", and "Autres" holds what fits nowhere else.

**Household product** ("Maison"): what nobody eats or drinks, such as toilet paper, detergent, medicine, stationery or pet food. It is always dry, has no warning days, and has an aisle of its own. It shows no date: one said before, under another category, is kept and comes back with it, in the usual state of that category. It reaches the pantry unless a member leaves it out.

**State** ("Conservation"): how an ingredient is kept: fresh, frozen or dry ("Longue conservation"). Dry means kept long outside the fridge, a can or a bottle of oil as well as pasta.

**Batch** ("Lot", or "Achat" when it is edited): a part of the stock of an ingredient sharing one expiry date, or none. One added by hand to a fresh product needs its date, or the explicit choice of none. Its sheet gives each batch its own "−" and "+", and "J’en ai racheté" adds one. "Fini", offered only once its date is short or past, takes the whole of it out; "Retirer", in its form, does so at any time. Both can be undone for a moment.

**Container** ("Contenant"): what a batch comes in: a jar, a packet, a box, a bottle, a carton or a roll, or none ("vrac" for a loose weight). Its **size** ("Taille") is what one of them holds, when it is known: 840 g in jars of 420 g are two jars, and the pantry says so ("2 pots", "de 420 g"). Once one is opened, or two sizes differ, it says the weight first ("600 g", "dont 1 pot entamé"). A pack of 12 rolls of toilet paper is 12 rolls. The same product keeps one ingredient, whatever the sizes.

**Expiry date**: a use by date (DLC), a safety limit, or a best before date (DDM), a quality one. A calendar day, reached by the clock of each member.

**Expiring soon**: a batch whose date is past or falls within the warning days of its category. A past best before date reads "to check". An ingredient takes the status of its most urgent batch; freezing suspends expiry.

**Warning days**: how many days before its date a batch is expiring soon, set per category, for perishable batches and for the others. The creator of a household may override them for it ("Délais avant la date").

**Followed dates** ("Suivre les dates"): whether a household follows its expiry dates, on by default. Only the creator changes it. Off, the application asks and shows no date and alerts nobody. The dates said so far are kept, and come back with it.

**Perishable**: a fresh ingredient of a category that spoils. A frozen or dry ingredient never is.

**Low stock**: an ingredient whose quantity is under its threshold. A zero threshold never triggers. The threshold is kept in the unit of the ingredient, all its containers together; its sheet counts it in one of those in stock ("4 boîtes de 400 g") when it fills a whole number of them.

**Catalog**: the fixed categories, units, states and expiry kinds, with the defaults of each category. Constants of the code.

**Product dictionary**: the names of each language, each with its category and state. The most usual ones also have the amount people buy, in the container it comes in ("1 bouteille de 1 L"), and are suggested with the basic products while somebody types; dishes, brands and slips only teach where such a name goes. A name goes where the household already files it, else where the dictionary does, a number, a container or a portion before it aside, "Boîte de 6 œufs". A household product is known in the language of any member, unless its name is food in another one.

**Guess**: the category and state of a name the dictionary does not hold, given by the names that look the most like it. The form of the pantry shows it for the person to check. A name that looks like none goes to "Autres".

## Shopping list

Part of the inventory capability.

**Shopping item** ("Article"): something to buy. An item linked to an ingredient takes its name, its category and its state from it; an ingredient has one item at most. A member renames any other, unless a planned recipe needs it. The new name links the item to the ingredient that bears it, gives way to an item already on the list, and brings the category and state of a product somebody knows, unless a member chose others. An item written by hand is linked in turn once its product reaches the pantry.

**Wanted quantity** ("voulu"): how much to buy. What a member says stands, and is at least what the planned recipes need, unless the member says less knowing it. Until then, the list fills it in: the shortage of a low stock, one usual purchase otherwise, unless the recipes need more. Each time the stock goes down, a quantity said that is less than the shortage gives way to it. What the list fills in is computed on each read, and never stored.

**Last purchase**: the pack of the latest batch in stock, whatever corrects it. Once nothing is left, the pack of the last batch there was.

**Usual purchase**: one of the last purchase, 500 g or 500 mL of what is sold loose, or one piece. For a product the pantry does not know, the amount of the dictionary, or one piece.

**Shortage**: what a low stock lacks to be back at its threshold, in whole containers of the last purchase. It follows the stock and is never stored. A product without a threshold has none.

**Need** ("Pour …"): what the planned recipes lack together, the stock deducted. It is bought in whole containers of the usual purchase. It follows the stock. An item only they need leaves the list with them, unless it is in the basket.

**Declined item**: one a member took off the list although a planned recipe needs it. It stays off until the recipes need more, or somebody asks for it.

**Taken quantity** ("pris"): what went in the basket, which may differ from what was wanted.

**Running out**: an ingredient reaching zero or falling under its threshold. It then joins the list, wanted for its shortage.

**Asker**: who put an item on the list, a member or the pantry. What the pantry put there, or raised to the shortage, leaves once the stock is back at its threshold; naming a quantity makes the item that of a member, adding it again without one does not while the stock is low.

**Restock**: stock coming in, by a purchase, by a correction of the count, or by an undo that puts a removed batch back. A purchase is deducted in whole containers or pieces from what a member asked for, a correction only answers it when it covers the whole quantity, and an undo never does: it takes off only the item the removal had listed. What is in the basket waits for the purchases to be put away. Once bought, an item leaves the list, unless whole containers or pieces are left of what a member said, or, when nobody said how much, the stock is still low. A loose weight never falls right: it leaves. What the recipes still lack stays too.

**Aisle** ("Rayon"): where an item is found in a shop, from its category and state, until a member moves it to another one. Its items are grouped by category, until a member places them otherwise.

**Place**: the aisle where the household finds a product and its rank there, for every member and every shop. It is kept by name once the item is bought. A product renamed, on the list or in the pantry, stays where it is, even if its new name had another place; one whose category sends it to another aisle loses it. A product nobody placed comes after the last one of its category. Moving a product leaves its category as it is, except for one of no known category, which takes the category of its closest neighbour.

**Basket** ("Panier"): the items taken in the shop, still on the list.

**Storing the purchases** ("Ranger"): turning the basket into batches of the pantry, at once unless something is left to say, such as a date. What is no food is stored too, unless a member leaves it out. A fresh product may be stored without a date.

**Shopping trip** ("Passage en magasin"): the purchases stored in one go, with their day, and what never reached the pantry. What is no food may still join the pantry later, from the trip. A member may add the shop and what it cost. Removing it changes nothing in the pantry.

**Shop** ("Magasin"): a chain and the town or district it stands in ("Ville ou quartier"), known from the receipt or a member. Two shops of a chain are two shops: their prices are not compared as one. One without a town stands apart from those that have one.

**Receipt** ("Ticket"): what a shop printed, read by the application from a file, from one photo or several of a long one, or by an assistant. It has the last word on what was bought and paid. A member chooses its lines that go to the pantry: the food, what the list wanted and what the pantry already knows are chosen first. A line may be an item of the basket under another name, "EMMENTAL 3X70G" for "Râpé": the reading links them when it is sure, a member otherwise, and the product keeps the name of the list. The lines of one product are shown as one when their amounts add up, but stored one by one. What it names leaves the list, stored or not. An old one, of more than three days, has no line chosen first, and only takes off the list what is stored. One of the same chain, day and total as a trip is refused: it would count twice. Its lines are stored with their printed text: on the next receipt of the chain, the same text takes the name, the category and the product a member last stored it under, and needs no check, unless the basket holds it under another one. When one receipt had several products under the same text, the shop prints them alike: the line takes the product the basket holds when there are as many of them as lines, a single line only when the reading agrees, and a member chooses otherwise, among those stored before. The shops of a group, such as Carrefour, Carrefour Market and Carrefour City, count as one chain for this, never for prices.

**Receipt to check** ("Ticket à vérifier"): a receipt read, waiting for a member to store it or to throw it away. A line the reading is not sure of comes first.

**Non-food** ("Le reste"): the part of a total that is not food. The rest of the total is food. A receipt gives it from its lines.

**Price** ("Prix"): what a kilogram, a litre, a piece or a container of a product cost, from the receipts. Only purchases that count alike are compared.

**Purchased product** ("Produits"): a product found in a shopping trip, still in the pantry or not, with its last price. Its purchases go together by the ingredient they fed, else by their name.

**Rise** ("Plus cher qu’avant"): a product that costs at least a tenth more than the time before in the same shop.

**Best shop** ("au meilleur prix"): among the shops where a product was bought over the last twelve months, the one whose last price is the lowest. It takes two shops to have one.

**Chosen shop** ("Magasin"): the shop a member says they are in, which splits the list in two: what to get here ("À prendre ici"), at its best price or with nothing to compare, and what is cheaper in another shop ("Mieux ailleurs"). Offered once the household knows two shops.

**Good price** ("Bon prix"): a product of the pantry that is not on the list and costs at least a tenth less in the chosen shop than in any other.

**Usual price** ("D’habitude"): the middle price of a product over the last twelve months, once three purchases tell it. The last price is a low one ("Prix bas") when it is noticeably under it.

**Best season** ("Meilleure saison"): the months in a row when a fruit or a vegetable costs the least, on average over the years. It takes purchases over two years and in half of the months.

**Year of purchases** ("Année"): what a year cost beside the one before, up to the same day while it is not over, with the part the prices explain: the products bought both years, at their average price.

**Cost of a recipe** ("Coût de la recette"): its ingredients at their last price. Spoons, pinches and products without a price are left out and named.

**Followed prices** ("Suivre les prix"): whether a household follows its prices, on by default, with its currency. Only the creator changes them. Off, the application asks and shows no price, and still remembers the trips.

## Recipes

**Recipe**: a title, a description, base servings, notes, ingredients and steps, owned by a household and edited by any of its members. Nobody is credited for it.

**Ref**: the short key of a recipe ingredient or step, kept when the ingredient is renamed. A step mentions an ingredient as `{ref}` and its timer as `{timer}`.

**Linked ingredient** ("Relier au garde-manger"): the product of the pantry an ingredient of a recipe stands for, confirmed by a member. The application suggests one by a close name. The link holds while the ingredient keeps its ref and its name, and goes with the product.

**Planned recipe** ("Recette prévue"): a recipe the household means to cook, with no day. It ends when the recipe is taken out of the pantry, or when a member takes it off the shopping list.

**Taking out** ("Mettre à jour le garde-manger"): what a cooked recipe used leaves the pantry, once a member has checked the quantities, from its page or at the end of a cooking session, once per session. Spoons and pinches never count. The portions kept for later may join the pantry as boxes, some in the fridge and others in the freezer.

**Recipe document**: the JSON assistants send to the MCP tools, in camelCase, with `id` as the ref.

## Cooking

**Cooking session**: a frozen copy of a recipe of a household under a six digit code, open to whoever holds the code, valid six hours after its last change, or after the end of its last running timer when that comes later. It remembers the member who started it; the demo session has no household.

**Ongoing session** ("En cours"): a cooking session of a household that nobody closed, listed on its recipe library so the devices of its members open it without the code, with the first name of the member who started it when it is someone else.

**Synced timer**: a timer every device derives from the server clock: a running one stores when it started, a paused one what is left.

## Notifications

**Notification**: something the application tells a user, kept thirty days under the bell of the header whatever the channels they chose, and also sent to their devices unless they turned that alert off. It holds facts, put into words in the language its reader has when they open the bell.

**Bell**: the panel of the header with the notifications of a user, counting those they have not seen and the invitations they have not answered. In the application installed on a phone, it also offers to turn the notifications on until its user lets the browser know. Opening it marks them all as read; one that arrives meanwhile stays unread.

**Expiry digest** ("Point du matin"): the morning mail, push and notification listing the batches of the households a user follows that became expiring soon, expired or to check since the previous one, named by household once there are several. The bell holds one for each household.

**Followed household**: a household whose expiry alerts, household cooking alerts and household news reach a member, every one until they mute it from its page ("Notifications de ce foyer"), which offers it only when one of these alerts can arrive. Leaving it forgets the choice, and its notifications.

**Expiry notice**: the memory that a batch was notified to a user with a given status and date. Each member is told once; when the push left and the mail failed, the next digest sends the mail alone.

**Notification settings**: the channels, mail and push, a user chose for each alert. Security mails cannot be turned off.

**Cooking alert** ("Mes recettes lancées"): the push a recipe started on one device sends to the other devices of the account, dropped when it cannot arrive within fifteen minutes.

**Household cooking alert** ("Recettes lancées par le foyer"): what a recipe started by a member tells the other members of the household. The bell shows it while the cooking session is open. The push, off by default and offered once a household is shared, lasts fifteen minutes too.

**Household news** ("Vie du foyer"): what tells the members of a household that somebody joined it, left it or was removed from it, all but whoever did it. The one removed is told too, even without following the household. Nobody is told of a member who deleted their account.

**Announcement**: news of the application or an information, such as a maintenance, told to every account that existed when it was published, in its language. It stays thirty days under the bell, where it opens in full, and is pushed once unless it says otherwise. It is written in the database, never in the application.

**Device** ("Appareil"): a session as the account page shows it ("Mes appareils"), named after its browser and system, with its last use. Notifications are turned on from the device itself, and stopped from any. Signing it out stops them. Signing in there again brings them back, unless its user signed out from the device itself.
