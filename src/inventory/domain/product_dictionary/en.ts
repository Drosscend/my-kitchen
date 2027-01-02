import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const englishProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Asparagus', quantity: 250, unit: 'g' },
			{ name: 'Aubergine', quantity: 1, unit: 'piece', aliases: ['eggplant', 'aubergines'] },
			{ name: 'Avocados', quantity: 2, unit: 'piece' },
			{ name: 'Beetroot', quantity: 4, unit: 'piece', aliases: ['beet', 'beets'] },
			{ name: 'Bok choy', quantity: 2, unit: 'piece', aliases: ['pak choi'] },
			{ name: 'Broccoli', quantity: 1, unit: 'piece' },
			{ name: 'Brussels sprouts', quantity: 500, unit: 'g' },
			{ name: 'Butternut squash', quantity: 1, unit: 'piece', aliases: ['squash'] },
			{ name: 'Cabbage', quantity: 1, unit: 'piece' },
			{ name: 'Carrots', quantity: 1000, unit: 'g' },
			{ name: 'Cauliflower', quantity: 1, unit: 'piece' },
			{ name: 'Celery', quantity: 1, unit: 'piece' },
			{ name: 'Cherry tomatoes', quantity: 250, unit: 'g' },
			{ name: 'Chestnut mushrooms', quantity: 250, unit: 'g' },
			{ name: 'Corn on the cob', quantity: 2, unit: 'piece' },
			{ name: 'Courgettes', quantity: 3, unit: 'piece', aliases: ['zucchini'] },
			{ name: 'Cucumber', quantity: 1, unit: 'piece' },
			{ name: 'Fennel', quantity: 1, unit: 'piece' },
			{ name: 'Frozen mixed vegetables', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Frozen peas', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen', aliases: ['peas'] },
			{ name: 'Frozen spinach', quantity: 500, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Garlic', quantity: 1, unit: 'piece' },
			{ name: 'Green beans', quantity: 200, unit: 'g' },
			{ name: 'Iceberg lettuce', quantity: 1, unit: 'piece' },
			{ name: 'Kale', quantity: 200, unit: 'g' },
			{ name: 'Leeks', quantity: 3, unit: 'piece' },
			{ name: 'Lettuce', quantity: 1, unit: 'piece', aliases: ['salad'] },
			{ name: 'Mushrooms', quantity: 250, unit: 'g' },
			{ name: 'Onions', quantity: 3, unit: 'piece', aliases: ['brown onions'] },
			{ name: 'Parsnips', quantity: 500, unit: 'g' },
			{ name: 'Peppers', quantity: 3, unit: 'piece', aliases: ['bell peppers'] },
			{ name: 'Potatoes', quantity: 1000, unit: 'g' },
			{ name: 'Pumpkin', quantity: 1, unit: 'piece' },
			{ name: 'Radishes', quantity: 1, unit: 'piece' },
			{ name: 'Red cabbage', quantity: 1, unit: 'piece' },
			{ name: 'Red onions', quantity: 3, unit: 'piece' },
			{ name: 'Rocket', quantity: 60, unit: 'g', aliases: ['arugula'] },
			{ name: 'Salad leaves', quantity: 120, unit: 'g', aliases: ['mixed salad'] },
			{ name: 'Shallots', quantity: 3, unit: 'piece' },
			{ name: 'Spinach', quantity: 250, unit: 'g' },
			{ name: 'Spring onions', quantity: 1, unit: 'piece', aliases: ['scallions'] },
			{ name: 'Swede', quantity: 1, unit: 'piece', aliases: ['rutabaga'] },
			{ name: 'Sweet potatoes', quantity: 2, unit: 'piece' },
			{ name: 'Tomatoes', quantity: 500, unit: 'g' },
			{ name: 'Turnips', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				artichokes
				baby carrots
				baby spinach
				baking potatoes
				bean sprouts
				beansprouts
				beef tomatoes
				button mushrooms
				cavolo nero
				celeriac
				chard
				charlotte potatoes
				chicory
				chillies
				cos lettuce
				daikon
				french beans
				fresh peas
				garlic bulb
				green chilli
				green peppers
				jerusalem artichokes
				king edward potatoes
				kohlrabi
				ladies fingers
				little gem lettuce
				mangetout
				maris piper potatoes
				mixed salad leaves
				new potatoes
				okra
				oyster mushrooms
				plum tomatoes
				portobello mushrooms
				purple sprouting broccoli
				radicchio
				red chilli
				red peppers
				romaine lettuce
				runner beans
				salad bag
				salad potatoes
				samphire
				savoy cabbage
				shiitake mushrooms
				spaghetti squash
				sprouts
				sugar snap peas
				swiss chard
				tenderstem broccoli
				vine tomatoes
				watercress
				white cabbage
				white onions
				yams
				yellow pepper
			`,
			frozen: `
				frozen broccoli
				frozen carrots
				frozen cauliflower
				frozen green beans
				frozen leeks
				frozen mixed peppers
				frozen mushrooms
				frozen okra
				frozen onions
				frozen peppers
				frozen sprouts
				frozen stir fry vegetables
				frozen sweetcorn
			`,
		},
		examples: {
			fresh: `
				1 bulb of garlic
				aubergene
				avacado
				bag of onions 1kg
				brocoli
				brocolli
				carots
				cauliflour
				cauliflower rice
				celary
				courgete
				courgetti
				garlick
				half a cabbage
				head of broccoli
				head of cauliflower
				head of lettuce
				lettuse
				musrooms
				onnions
				punnet of cherry tomatoes
				spinnach
				veg noodles
				veggie noodles
				x2 onions
			`,
			frozen: `
				1kg frozen veg
				edamame
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Apples', quantity: 4, unit: 'piece' },
			{ name: 'Apricots', quantity: 500, unit: 'g' },
			{ name: 'Bananas', quantity: 5, unit: 'piece' },
			{ name: 'Blackberries', quantity: 150, unit: 'g' },
			{ name: 'Blueberries', quantity: 150, unit: 'g' },
			{ name: 'Cherries', quantity: 300, unit: 'g' },
			{ name: 'Clementines', quantity: 600, unit: 'g', aliases: ['mandarins', 'satsumas', 'tangerines'] },
			{ name: 'Dates', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Dried apricots', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Figs', quantity: 4, unit: 'piece' },
			{ name: 'Frozen berries', quantity: 500, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Grapefruit', quantity: 1, unit: 'piece' },
			{ name: 'Grapes', quantity: 500, unit: 'g' },
			{ name: 'Kiwis', quantity: 6, unit: 'piece', aliases: ['kiwi fruit'] },
			{ name: 'Lemons', quantity: 3, unit: 'piece' },
			{ name: 'Limes', quantity: 3, unit: 'piece' },
			{ name: 'Lychees', quantity: 300, unit: 'g' },
			{ name: 'Mango', quantity: 1, unit: 'piece' },
			{ name: 'Melon', quantity: 1, unit: 'piece' },
			{ name: 'Nectarines', quantity: 4, unit: 'piece' },
			{ name: 'Oranges', quantity: 4, unit: 'piece' },
			{ name: 'Passion fruit', quantity: 3, unit: 'piece' },
			{ name: 'Peaches', quantity: 4, unit: 'piece' },
			{ name: 'Pears', quantity: 4, unit: 'piece' },
			{ name: 'Pineapple', quantity: 1, unit: 'piece' },
			{ name: 'Plums', quantity: 400, unit: 'g' },
			{ name: 'Pomegranate', quantity: 1, unit: 'piece' },
			{ name: 'Raisins', quantity: 500, unit: 'g', container: 'packet', state: 'dry', aliases: ['sultanas'] },
			{ name: 'Raspberries', quantity: 150, unit: 'g' },
			{ name: 'Rhubarb', quantity: 400, unit: 'g' },
			{ name: 'Strawberries', quantity: 400, unit: 'g' },
			{ name: 'Watermelon', quantity: 1, unit: 'piece' },
		],
		names: {
			fresh: `
				braeburn apples
				cantaloupe melon
				coconut
				conference pears
				cranberries
				dragon fruit
				gala apples
				gooseberries
				green grapes
				greengages
				honeydew melon
				nashi pear
				papaya
				persimmon
				physalis
				plantain
				pomelo
				quince
				red grapes
				redcurrants
				star fruit
			`,
			frozen: `
				frozen blackcurrants
				frozen blueberries
				frozen cherries
				frozen mango chunks
				frozen mixed berries
				frozen pineapple
				frozen raspberries
				frozen strawberries
				frozen summer fruits
			`,
			dry: `
				banana chips
				currants
				dried apple rings
				dried cranberries
				dried dates
				dried figs
				dried mango
				dried pineapple
				goji berries
				medjool dates
				mixed dried fruit
				prunes
			`,
		},
		examples: {
			fresh: `
				appels
				bananna
				pinapple
				punnet of raspberries
				punnet of strawberries
				rasberries
				strawbery
				x3 apples
			`,
			dry: `
				rasins
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Bacon', quantity: 200, unit: 'g', aliases: ['streaky bacon'] },
			{ name: 'Beef joint', quantity: 1000, unit: 'g', aliases: ['roast beef'] },
			{ name: 'Burgers', quantity: 4, unit: 'piece', aliases: ['beef burgers'] },
			{ name: 'Chicken breasts', quantity: 400, unit: 'g', aliases: ['chicken'] },
			{ name: 'Chicken drumsticks', quantity: 4, unit: 'piece' },
			{ name: 'Chicken thighs', quantity: 500, unit: 'g' },
			{ name: 'Chicken wings', quantity: 500, unit: 'g' },
			{ name: 'Chorizo', quantity: 200, unit: 'g' },
			{ name: 'Cooked ham', quantity: 120, unit: 'g', aliases: ['ham'] },
			{ name: 'Diced beef', quantity: 400, unit: 'g', aliases: ['stewing beef'] },
			{ name: 'Duck breasts', quantity: 2, unit: 'piece' },
			{ name: 'Frozen burgers', quantity: 8, unit: 'piece', state: 'frozen' },
			{ name: 'Lamb chops', quantity: 4, unit: 'piece' },
			{ name: 'Leg of lamb', quantity: 2000, unit: 'g' },
			{ name: 'Minced beef', quantity: 500, unit: 'g', aliases: ['ground beef', 'mince'] },
			{ name: 'Minced turkey', quantity: 500, unit: 'g', aliases: ['ground turkey'] },
			{ name: 'Pancetta', quantity: 150, unit: 'g' },
			{ name: 'Pork belly', quantity: 500, unit: 'g' },
			{ name: 'Pork chops', quantity: 2, unit: 'piece' },
			{ name: 'Pork joint', quantity: 1000, unit: 'g', aliases: ['roast pork'] },
			{ name: 'Pork tenderloin', quantity: 500, unit: 'g', aliases: ['pork fillet'] },
			{ name: 'Prosciutto', quantity: 80, unit: 'g', aliases: ['parma ham'] },
			{ name: 'Pulled pork', quantity: 400, unit: 'g' },
			{ name: 'Salami', quantity: 100, unit: 'g' },
			{ name: 'Sausages', quantity: 6, unit: 'piece' },
			{ name: 'Sliced chicken', quantity: 150, unit: 'g' },
			{ name: 'Sliced turkey', quantity: 120, unit: 'g', aliases: ['turkey'] },
			{ name: 'Steaks', quantity: 2, unit: 'piece', aliases: ['steak', 'sirloin steak', 'rump steak'] },
			{ name: 'Whole chicken', quantity: 1, unit: 'piece' },
		],
		names: {
			fresh: `
				back bacon
				bacon rashers
				beef brisket
				beef mince
				beef sausages
				beef shin
				black pudding
				braising steak
				bresaola
				chicken escalopes
				chicken fillets
				chicken legs
				chicken liver pate
				chicken mince
				chicken slices
				chicken thigh fillets
				chipolatas
				confit duck
				cooking chorizo
				coppa
				cumberland sausages
				diced chicken
				diced lamb
				duck legs
				faggots
				fillet steak
				flank steak
				foie gras
				frankfurters
				gammon
				gammon steaks
				guinea fowl
				haggis
				honey roast ham
				hot dogs
				kidneys
				lamb leg
				lamb mince
				lamb neck fillet
				lamb shanks
				lamb shoulder
				lambs liver
				lardons
				lean beef mince
				liver
				mortadella
				nduja
				ox cheeks
				oxtail
				pastrami
				pate
				pepperoni
				pork loin
				pork mince
				pork ribs
				pork sausages
				pork shoulder
				quail
				rabbit
				ribeye steak
				salt beef
				serrano ham
				silverside
				sliced ham
				smoked bacon
				spare ribs
				speck
				spicy sausages
				stewing steak
				topside
				toulouse sausages
				tripe
				turkey breast
				turkey crown
				turkey mince
				turkey slices
				venison
				wafer thin ham
				white pudding
				wiener sausages
			`,
			frozen: `
				frozen bacon
				frozen beef mince
				frozen chicken
				frozen chicken breasts
				frozen lamb
				frozen mince
				frozen sausages
				frozen steak
				frozen turkey
			`,
		},
		examples: {
			fresh: `
				1kg lamb
				brisket
				chicen breast
				chiken breast
				chix breast
				chix thighs
				chorizo slices
				corned beef slices
				duck
				goose
				leftover roast chicken
				Mattessons
				Peperami
				pheasant
				pigs in blankets
				Richmond sausages
				roast chicken
				spatchcock chicken
				x4 chicken breasts
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Cod', quantity: 300, unit: 'g' },
			{ name: 'Crab sticks', quantity: 250, unit: 'g' },
			{ name: 'Frozen fish fillets', quantity: 400, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Frozen prawns', quantity: 300, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Haddock', quantity: 300, unit: 'g' },
			{ name: 'Mackerel', quantity: 300, unit: 'g' },
			{ name: 'Mussels', quantity: 1000, unit: 'g' },
			{ name: 'Prawns', quantity: 200, unit: 'g', aliases: ['shrimp'] },
			{ name: 'Salmon', quantity: 250, unit: 'g', aliases: ['salmon fillets'] },
			{ name: 'Scallops', quantity: 200, unit: 'g' },
			{ name: 'Sea bass', quantity: 200, unit: 'g' },
			{ name: 'Smoked mackerel', quantity: 200, unit: 'g' },
			{ name: 'Smoked salmon', quantity: 100, unit: 'g' },
			{ name: 'Trout', quantity: 250, unit: 'g' },
			{ name: 'Tuna steaks', quantity: 250, unit: 'g' },
		],
		names: {
			fresh: `
				calamari
				clams
				cockles
				cod fillet
				cod loin
				crab
				crab meat
				hake
				halibut
				king prawns
				kippers
				langoustines
				lobster
				lumpfish caviar
				monkfish
				octopus
				oysters
				plaice
				pollock
				potted shrimp
				raw prawns
				salmon steaks
				sea bream
				skate
				smoked haddock
				smoked trout
				snails
				squid
				swordfish
				tiger prawns
				undyed smoked haddock
				whelks
				whitebait
			`,
			frozen: `
				frozen cod
				frozen cod fillets
				frozen haddock
				frozen hake
				frozen king prawns
				frozen mussels
				frozen salmon
				frozen sea bass
				frozen seafood mix
				frozen squid
				frozen tiger prawns
			`,
		},
		examples: {
			fresh: `
				catfish
				caviar
				crayfish
				cuttlefish
				eel
				haddok
				lemon sole
				mackrel
				musels
				prwns
				rollmops
				salmon fillit
				sardines fresh
				seafood sticks
				tilapia
				turbot
			`,
			frozen: `
				battered cod
				breaded haddock
				scampi
				Young’s scampi
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Almond milk', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Blue cheese', quantity: 150, unit: 'g', aliases: ['stilton'] },
			{ name: 'Brie', quantity: 200, unit: 'g' },
			{ name: 'Butter', quantity: 250, unit: 'g', container: 'packet', aliases: ['salted butter'] },
			{ name: 'Camembert', quantity: 1, unit: 'piece' },
			{ name: 'Cheddar', quantity: 350, unit: 'g', aliases: ['cheese', 'cheddar cheese'] },
			{ name: 'Coconut milk', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Cottage cheese', quantity: 300, unit: 'g' },
			{ name: 'Cream cheese', quantity: 200, unit: 'g' },
			{ name: 'Crème fraîche', quantity: 300, unit: 'g' },
			{ name: 'Double cream', quantity: 300, unit: 'mL', container: 'carton', aliases: ['cream', 'heavy cream'] },
			{ name: 'Eggs', quantity: 6, unit: 'piece' },
			{ name: 'Feta', quantity: 200, unit: 'g' },
			{ name: 'Goat’s cheese', quantity: 150, unit: 'g' },
			{ name: 'Grated cheese', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Greek yoghurt', quantity: 500, unit: 'g', aliases: ['greek yogurt'] },
			{ name: 'Halloumi', quantity: 225, unit: 'g' },
			{ name: 'Kefir', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Margarine', quantity: 500, unit: 'g', aliases: ['spread'] },
			{ name: 'Mascarpone', quantity: 250, unit: 'g' },
			{
				name: 'Milk',
				quantity: 2000,
				unit: 'mL',
				container: 'bottle',
				aliases: ['semi-skimmed milk', 'whole milk', 'skimmed milk'],
			},
			{ name: 'Mozzarella', quantity: 125, unit: 'g' },
			{ name: 'Oat milk', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Parmesan', quantity: 200, unit: 'g' },
			{ name: 'Ricotta', quantity: 250, unit: 'g' },
			{ name: 'Single cream', quantity: 300, unit: 'mL', container: 'carton' },
			{ name: 'Skyr', quantity: 450, unit: 'g' },
			{ name: 'Sour cream', quantity: 300, unit: 'mL', container: 'carton', aliases: ['soured cream'] },
			{ name: 'Soy milk', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry', aliases: ['soya milk'] },
			{ name: 'UHT milk', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry', aliases: ['long-life milk'] },
			{ name: 'Unsalted butter', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Yoghurts', quantity: 4, unit: 'piece', aliases: ['yogurt', 'yoghurt', 'yogurts'] },
		],
		names: {
			fresh: `
				babybel
				buffalo mozzarella
				burrata
				cathedral city
				cheese slices
				cheese string
				clotted cream
				creme caramel
				custard
				dairy free spread
				dairylea
				drinking yogurt
				edam
				emmental
				extra mature cheddar
				feta cheese
				flora
				free range eggs
				fresh custard
				fresh milk
				fromage frais
				full fat milk
				goats cheese
				gorgonzola
				gouda
				grated cheddar
				grated mozzarella
				grated parmesan
				gruyere
				kerrygold
				large eggs
				low fat yogurt
				lurpak
				manchego
				mature cheddar
				medium eggs
				mild cheddar
				muller corner
				natural yoghurt
				natural yogurt
				organic eggs
				panna cotta
				parmigiano reggiano
				pecorino
				philadelphia
				plant based yogurt
				quail eggs
				red leicester
				scamorza
				soya dessert
				spreadable butter
				stork
				stracciatella cheese
				strawberry yogurt
				strong cheddar
				vanilla yogurt
				vegan butter
				vegan cheese
				wensleydale
				whipped cream
				whipping cream
				yakult
			`,
			dry: `
				condensed milk
				evaporated milk
				oat drink
				rice milk
				rice pudding tin
				tinned coconut milk
				tinned custard
				tinned rice pudding
			`,
		},
		examples: {
			fresh: `
				1 block of cheddar
				Actimel
				activia
				alpro
				anchor butter
				apricot yogurt
				Babybel Light
				Boursin
				butta
				cheddr
				cheestrings
				chocolate custard
				coconut yogurt
				dairy lea
				Danette
				Danone
				dozen eggs
				frubes
				Galbani
				garlic butter
				granola pot
				granola yogurt
				greek yoghourt
				half dozen eggs
				half pint milk
				herb butter
				i can’t believe it’s not butter
				Kiri
				La Vache qui rit
				laughing cow
				Leerdammer
				lurpak spreadable
				margerine
				mini babybels
				mozz
				mozzerella
				muller
				Oikos
				paneer
				parm
				parmesen
				Petits Filous
				philly
				pint of milk
				Président Camembert
				rice pudding
				Saint Agur
				squirty cream
				The Laughing Cow
				x6 eggs
				yeo valley
				yoghourt
				yoghurt pot
			`,
			dry: `
				Ambrosia custard
				Aptamil
				Carnation
				clarified butter
				coconut cream
				Cow & Gate
				Cravendale UHT
				ghee
				growing up milk
				Nido
				oatly
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Bagels', quantity: 5, unit: 'piece' },
			{ name: 'Baguette', quantity: 1, unit: 'piece' },
			{ name: 'Baking powder', quantity: 170, unit: 'g', container: 'box', state: 'dry' },
			{
				name: 'Bicarbonate of soda',
				quantity: 200,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['baking soda'],
			},
			{ name: 'Bread', quantity: 1, unit: 'piece', aliases: ['sliced bread', 'loaf'] },
			{ name: 'Brioche', quantity: 1, unit: 'piece' },
			{ name: 'Brown sugar', quantity: 500, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Burger buns', quantity: 4, unit: 'piece', aliases: ['buns'] },
			{ name: 'Caster sugar', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['sugar'] },
			{ name: 'Cocoa powder', quantity: 250, unit: 'g', container: 'box', state: 'dry', aliases: ['cocoa'] },
			{ name: 'Cornflour', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['cornstarch'] },
			{ name: 'Croissants', quantity: 4, unit: 'piece' },
			{ name: 'Crumpets', quantity: 6, unit: 'piece' },
			{ name: 'Dried yeast', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['yeast'] },
			{ name: 'English muffins', quantity: 4, unit: 'piece' },
			{ name: 'Ground almonds', quantity: 150, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Hot cross buns', quantity: 4, unit: 'piece' },
			{ name: 'Hot dog rolls', quantity: 6, unit: 'piece' },
			{ name: 'Icing sugar', quantity: 500, unit: 'g', container: 'packet', state: 'dry', aliases: ['powdered sugar'] },
			{ name: 'Naan bread', quantity: 2, unit: 'piece', aliases: ['naan'] },
			{ name: 'Pains au chocolat', quantity: 4, unit: 'piece' },
			{ name: 'Pitta bread', quantity: 6, unit: 'piece', aliases: ['pita', 'pitta'] },
			{
				name: 'Plain flour',
				quantity: 1500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['flour', 'all-purpose flour'],
			},
			{ name: 'Rolls', quantity: 6, unit: 'piece', aliases: ['bread rolls'] },
			{ name: 'Rye bread', quantity: 1, unit: 'piece' },
			{ name: 'Self-raising flour', quantity: 1500, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Sourdough', quantity: 1, unit: 'piece' },
			{
				name: 'Strong bread flour',
				quantity: 1500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['bread flour'],
			},
			{ name: 'Tortilla wraps', quantity: 8, unit: 'piece', aliases: ['tortillas', 'wraps'] },
			{ name: 'Vanilla extract', quantity: 40, unit: 'mL', container: 'bottle', state: 'dry' },
			{ name: 'Wholemeal bread', quantity: 1, unit: 'piece', aliases: ['brown bread'] },
			{ name: 'Wholemeal flour', quantity: 1500, unit: 'g', container: 'packet', state: 'dry' },
		],
		names: {
			fresh: `
				babka
				blinis
				bloomer
				brioche buns
				ciabatta
				cob loaf
				crusty rolls
				flatbread
				focaccia
				fresh yeast
				granary bread
				muffins
				multiseed bread
				pancakes
				pita bread
				pizza base
				potato farls
				rustic loaf
				scones
				seeded bread
				sliced brown bread
				sliced white bread
				soda bread
				soft wraps
				sourdough loaf
				teacakes
				white bread
				wholemeal sliced bread
			`,
			frozen: `
				frozen bagels
				frozen bread
				frozen croissants
				frozen naan
			`,
			dry: `
				agar agar
				almond flour
				besan
				bicarb
				bicarbonate
				chickpea flour
				coconut flour
				corn flour
				cream of tartar
				crispbread
				custard powder
				dark brown sugar
				demerara sugar
				desiccated coconut
				flaked almonds
				food colouring
				gelatin
				gelatine
				gluten free flour
				gram flour
				granulated sugar
				hundreds and thousands
				icing
				instant yeast
				light brown sugar
				marzipan
				muscovado sugar
				pandoro
				pizza flour
				ready to roll icing
				rice flour
				rusks
				rye flour
				ryvita
				soft brown sugar
				sourdough starter
				spelt flour
				sprinkles
				stevia
				sugar cubes
				vanilla essence
				vanilla pod
				wholewheat flour
				xanthan gum
			`,
		},
		examples: {
			fresh: `
				apple danish
				apple turnover
				banana bread
				banana muffins
				blueberry muffins
				chapatis
				choc chip muffins
				cinnamon buns
				cinnamon rolls
				cinnamon swirls
				croissant aux amandes
				doughnuts
				eccles cakes
				garlic naan
				hovis
				jam doughnuts
				kingsmill
				malt loaf
				New York Bakery bagels
				pain aux raisins
				paratha
				potato bread
				Soreen
				tiger bread
				warburtons
				x6 bagels
			`,
			dry: `
				1kg strong white flour
				500g strong flour
				bread mix
				brownie mix
				cake mix
				caster suger
				Dr. Oetker
				Homepride flour
				melba toast
				muffin mix
				pancake mix
				panettone
				pizza base mix
				plain flour bag
				ryvita thins
				self raising flour bag
				Silver Spoon
				suet
				sugr
				Tate & Lyle
				yorkshire pudding mix
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Chicken nuggets', quantity: 300, unit: 'g' },
			{ name: 'Coleslaw', quantity: 300, unit: 'g' },
			{ name: 'Falafel', quantity: 200, unit: 'g' },
			{ name: 'Fish fingers', quantity: 10, unit: 'piece', state: 'frozen', aliases: ['fish sticks'] },
			{ name: 'Fresh soup', quantity: 600, unit: 'g', aliases: ['soup'] },
			{ name: 'Frozen pizza', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Frozen ready meal', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Lasagne', quantity: 400, unit: 'g' },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza dough', quantity: 1, unit: 'piece' },
			{ name: 'Puff pastry', quantity: 1, unit: 'piece', aliases: ['pastry'] },
			{ name: 'Quiche', quantity: 1, unit: 'piece' },
			{ name: 'Ready meal', quantity: 1, unit: 'piece' },
			{ name: 'Sandwich', quantity: 1, unit: 'piece' },
			{ name: 'Sausage rolls', quantity: 4, unit: 'piece' },
			{ name: 'Shortcrust pastry', quantity: 1, unit: 'piece' },
			{ name: 'Spring rolls', quantity: 4, unit: 'piece' },
			{ name: 'Sushi', quantity: 1, unit: 'piece' },
			{ name: 'Tofu', quantity: 300, unit: 'g' },
		],
		names: {
			fresh: `
				canapes
				cookie dough
				filo pastry
				fresh pizza
				pie crust
				pierogi
				ready to roll pastry
				seitan
				stuffed vine leaves
				tapas
				vegan burgers
				vegetarian sausages
			`,
			frozen: `
				frozen garlic bread
				frozen puff pastry
				frozen shortcrust pastry
			`,
		},
		examples: {
			fresh: `
				aloo gobi
				bacon butty
				bangers and mash
				banh mi
				beans on toast
				beef and dumplings
				beef bourguignon
				beef casserole
				beef stew
				beef stir fry
				beef tacos
				bibimbap
				boiled eggs
				bolognese
				bolognese leftovers
				bombay potatoes
				bread and dripping
				broccoli and stilton soup
				bubble and squeak
				bulgogi
				burrito
				butternut squash soup
				caesar salad
				california roll
				calzone
				cannelloni
				carrot and coriander soup
				cauliflower cheese
				chana masala
				cheese and onion pie
				cheese on toast
				chicken and mushroom pie
				chicken balti
				chicken biryani
				chicken burrito
				chicken casserole
				chicken curry
				chicken fajitas
				chicken fried rice
				chicken jalfrezi
				chicken korma
				chicken madras
				chicken noodle soup
				chicken pie
				chicken pilaf
				chicken quesadilla
				chicken satay
				chicken shawarma
				chicken soup leftover
				chicken souvlaki
				chicken stir fry
				chicken tagine
				chicken tikka masala
				chicken tikka wrap
				chicken wrap
				chickpea curry
				chilli con carne
				chilli sin carne
				chocolate spread sandwich
				chow mein
				chunky vegetable soup
				coconut rice
				cold pasta
				cooked rice
				coq au vin
				cornish pasty
				coronation chicken
				cottage pie
				crispy duck
				croque monsieur
				dal
				dal makhani
				dhal
				dim sum
				doner kebab
				egg fried rice
				egg noodle stir fry
				eggs benedict
				firm tofu
				fish cakes
				fish chowder
				fish pie
				fish pie ready meal
				french onion soup
				frittata
				full english
				garlic bread
				gazpacho
				Ginsters pasty
				greek salad
				gyoza
				hot and sour soup
				irish stew
				jam sandwich
				jambalaya
				katsu curry
				laksa
				lamb bhuna
				lamb kofta
				lamb rogan josh
				lamb stew
				lamb tagine
				lasagne ready meal
				leek and potato soup
				leftover curry
				leftover lasagne
				leftover rice
				lentil dhal
				lentil soup
				lobster bisque
				mac n cheese
				macaroni cheese
				massaman curry
				minestrone
				miso soup
				moussaka
				mulligatawny
				mushroom risotto
				mushroom soup
				nasi goreng
				noodle stir fry
				nut roast
				nutella toast
				okonomiyaki
				onion bhajis
				overnight oats
				pad see ew
				pad thai
				pakora
				palak paneer
				panini
				pasta bake
				pasta salad
				pastry sheets
				pea and ham soup
				pea and potato curry
				pepperoni pizza
				pesto pasta
				pho
				ploughman’s lunch
				poke bowl
				pork pie
				pork pies snack pack
				potato salad
				prawn curry
				prawn toast
				quiche lorraine
				quorn mince
				ramen
				ready made pastry
				ready meal curry
				rendang
				roast dinner
				roast potatoes
				sag paneer
				samosas
				scotch broth
				scotch egg
				scrambled eggs
				seafood paella
				shakshuka
				shepherd’s pie
				silken tofu
				singapore noodles
				smoked tofu
				soup and bread
				soup pot
				spag bol
				spaghetti bolognese
				spaghetti carbonara
				steak and kidney pie
				stir fry
				stir fry kit
				sunday roast
				sweet and sour chicken
				sweet and sour pork
				tabbouleh
				tacos
				tandoori chicken
				tempeh
				tempura
				teriyaki chicken
				thai green curry
				thai red curry
				toad in the hole
				toast with honey
				toastie
				tom yum soup
				tonkatsu
				tortilla espanola
				vegan sausages
				vegetable curry
				vegetable lasagne
				vegetable pilaf
				vegetable stir fry kit
				vegetarian chilli
				veggie burgers
				wonton soup
				yakitori
				yorkshire puddings
			`,
			frozen: `
				Birds Eye fish fingers
				fishfingers
				frozen dumplings
				frozen falafel
				frozen fish fingers
				frozen lasagne
				frozen pepperoni pizza
				frozen samosas
				frozen sausage rolls
				frozen spring rolls
				frozen veggie burgers
			`,
			dry: `
				baby food pouch
				cup a soup
				cup noodles
				Ella’s Kitchen
				fajita kit
				instant noodles
				mug shot
				pastry case
				pot noodle
				risotto kit
				soup kit
				Super Noodles
				taco kit
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Arborio rice', quantity: 500, unit: 'g', container: 'packet', aliases: ['risotto rice'] },
			{ name: 'Basmati rice', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Brown rice', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Bulgur wheat', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Couscous', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Dried chickpeas', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Egg noodles', quantity: 250, unit: 'g', container: 'packet', aliases: ['noodles'] },
			{ name: 'Fresh gnocchi', quantity: 500, unit: 'g', container: 'packet', state: 'fresh', aliases: ['gnocchi'] },
			{ name: 'Fresh pasta', quantity: 300, unit: 'g', container: 'packet', state: 'fresh' },
			{
				name: 'Frozen chips',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['french fries', 'oven chips'],
			},
			{ name: 'Fusilli', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
			{ name: 'Lasagne sheets', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Macaroni', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
			{ name: 'Mashed potato mix', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Pasta', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
			{ name: 'Polenta', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Porridge oats', quantity: 1000, unit: 'g', container: 'packet', aliases: ['oats', 'rolled oats'] },
			{ name: 'Quinoa', quantity: 300, unit: 'g', container: 'packet' },
			{ name: 'Red lentils', quantity: 500, unit: 'g', container: 'packet', aliases: ['lentils'] },
			{ name: 'Rice', quantity: 1000, unit: 'g', container: 'packet', aliases: ['long grain rice', 'white rice'] },
			{ name: 'Rice noodles', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Spaghetti', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
			{ name: 'Split peas', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Tagliatelle', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
		],
		names: {
			fresh: `
				fresh tagliatelle
				tortellini
			`,
			frozen: `
				chips
				fries
				frozen fries
				frozen gnocchi
				frozen mash
				frozen mixed grains
				frozen rice
				frozen wedges
				hash browns
				potato waffles
				potato wedges
			`,
			dry: `
				aduki beans
				amaranth
				barley
				black eyed beans
				black eyed peas
				brown lentils
				buckwheat
				bulgar wheat
				cannelloni tubes
				conchiglie
				cornmeal
				dried black beans
				dried borlotti beans
				dried butter beans
				dried haricot beans
				dried kidney beans
				dried potato flakes
				easy cook rice
				farfalle
				farro
				fonio
				freekeh
				glass noodles
				green lentils
				instant mash
				jasmine rice
				jumbo oats
				konjac noodles
				linguine
				mashed potato powder
				microwave rice
				millet
				mung beans
				oat bran
				oat flakes
				orzo
				pearl barley
				pearl couscous
				pilau rice
				puy lentils
				ramen noodles
				ready brek
				rice pudding rice
				rigatoni
				semolina
				soba noodles
				spelt
				split red lentils
				sushi rice
				udon noodles
				wheat bran
				wholegrain rice
				wild rice
				yellow split peas
			`,
		},
		examples: {
			fresh: `
				creamy mash
				fresh ravioli
				mashed potato
				stir fry noodles
			`,
			dry: `
				Barilla
				Ben’s Original
				De Cecco
				Garofalo
				instant porridge
				oatmeal
				Panzani
				porridge
				porridge pot
				porridge sachets
				Quaker oats
				Rummo
				sticky rice
				tapioca pearls
				textured soya protein
				Tilda rice
				Tipiak
				Uncle Ben’s
				uncle bens
			`,
		},
	},
	canned: {
		usual: [
			{ name: 'Baked beans', quantity: 1, unit: 'piece', container: 'box', aliases: ['beans'] },
			{ name: 'Black beans', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Butter beans', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Chickpeas', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Chopped tomatoes',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['tinned tomatoes', 'canned tomatoes'],
			},
			{ name: 'Kidney beans', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Lentils in water', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Passata', quantity: 500, unit: 'g', container: 'carton' },
			{ name: 'Peeled plum tomatoes', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Sweetcorn', quantity: 1, unit: 'piece', container: 'box', aliases: ['corn'] },
			{ name: 'Tinned mackerel', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tinned mushrooms', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tinned peas', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tinned sardines', quantity: 1, unit: 'piece', container: 'box', aliases: ['sardines'] },
			{ name: 'Tinned soup', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tinned tuna', quantity: 1, unit: 'piece', container: 'box', aliases: ['tuna', 'tuna chunks'] },
			{ name: 'Tomato purée', quantity: 200, unit: 'g', aliases: ['tomato paste'] },
		],
		names: {
			dry: `
				anchovies
				artichoke hearts
				bamboo shoots
				cannellini beans
				chilli con carne tin
				chopped tomatoes tin
				cod liver
				corned beef
				flageolet beans
				haricot beans
				heinz baked beans
				jackfruit
				jarred roasted red peppers
				mixed beans
				mushy peas
				new potatoes tinned
				palm hearts
				peas tinned
				peppers in brine
				pilchards
				plum tomatoes tin
				processed peas
				ravioli in tin
				red kidney beans
				roasted peppers in jar
				sardines in oil
				sardines in tomato sauce
				spaghetti hoops
				spaghetti in tomato sauce
				sweetcorn tin
				tinned beetroot
				tinned chickpeas
				tinned chilli
				tinned chopped tomatoes
				tinned hominy
				tinned potatoes
				tinned ravioli
				tinned salmon
				tinned spaghetti
				tinned sweetcorn
				tomatoes tinned
				tuna in brine
				tuna in oil
				water chestnuts
			`,
		},
		examples: {
			dry: `
				cream of tomato soup
				Green Giant sweetcorn
				heinz beans
				John West
				oxtail soup
				passatta
				Princes tuna
				refried beans
				Spam
				tom puree
				tomato soup
				tunna
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Balsamic vinegar', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Barbecue sauce', quantity: 450, unit: 'g', container: 'bottle', aliases: ['bbq sauce'] },
			{ name: 'Basil', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Bay leaves', quantity: 5, unit: 'g', container: 'jar' },
			{ name: 'Black pepper', quantity: 50, unit: 'g', container: 'jar', aliases: ['pepper'] },
			{ name: 'Breadcrumbs', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Brown sauce', quantity: 450, unit: 'g', container: 'bottle' },
			{ name: 'Capers', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Chilli flakes', quantity: 30, unit: 'g', container: 'jar', aliases: ['chilli'] },
			{ name: 'Chives', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Chutney', quantity: 300, unit: 'g', container: 'jar' },
			{ name: 'Cider vinegar', quantity: 350, unit: 'mL', container: 'bottle' },
			{ name: 'Cinnamon', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Cloves', quantity: 30, unit: 'g', container: 'jar' },
			{ name: 'Coriander', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['cilantro'] },
			{ name: 'Cumin', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Curry powder', quantity: 80, unit: 'g', container: 'jar', aliases: ['curry'] },
			{ name: 'Dill', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Garlic powder', quantity: 50, unit: 'g', container: 'jar' },
			{ name: 'Gherkins', quantity: 340, unit: 'g', container: 'jar', aliases: ['pickles'] },
			{ name: 'Ginger', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Gravy granules', quantity: 200, unit: 'g', container: 'jar', aliases: ['gravy'] },
			{ name: 'Ground ginger', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Horseradish sauce', quantity: 180, unit: 'g', container: 'jar' },
			{ name: 'Hot sauce', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Ketchup', quantity: 460, unit: 'g', container: 'bottle', aliases: ['tomato ketchup'] },
			{ name: 'Malt vinegar', quantity: 350, unit: 'mL', container: 'bottle' },
			{ name: 'Mayonnaise', quantity: 400, unit: 'g', container: 'jar', aliases: ['mayo'] },
			{ name: 'Mint', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Mixed herbs', quantity: 20, unit: 'g', container: 'jar' },
			{ name: 'Mustard', quantity: 200, unit: 'g', container: 'jar' },
			{ name: 'Nutmeg', quantity: 30, unit: 'g', container: 'jar' },
			{ name: 'Olive oil', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Oregano', quantity: 20, unit: 'g', container: 'jar' },
			{ name: 'Paprika', quantity: 40, unit: 'g', container: 'jar', aliases: ['smoked paprika'] },
			{ name: 'Parsley', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Pasta sauce', quantity: 500, unit: 'g', container: 'jar', aliases: ['tomato sauce'] },
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar' },
			{ name: 'Rapeseed oil', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['canola oil'] },
			{ name: 'Rosemary', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Sage', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Salad dressing', quantity: 250, unit: 'mL', container: 'bottle', aliases: ['dressing'] },
			{ name: 'Salt', quantity: 750, unit: 'g', container: 'packet' },
			{ name: 'Sesame oil', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Soy sauce', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Stock cubes', quantity: 8, unit: 'piece', aliases: ['stock', 'bouillon cubes'] },
			{ name: 'Sun-dried tomatoes', quantity: 280, unit: 'g', container: 'jar' },
			{ name: 'Sunflower oil', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Tahini', quantity: 300, unit: 'g', container: 'jar' },
			{ name: 'Thyme', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Turmeric', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Vegetable oil', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['oil'] },
			{ name: 'White wine vinegar', quantity: 350, unit: 'mL', container: 'bottle', aliases: ['vinegar'] },
			{ name: 'Worcestershire sauce', quantity: 150, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				basil pot
				bay leaf plant
				coriander pot
				fresh basil
				fresh chives
				fresh coriander
				fresh dill
				fresh mint
				fresh parsley
				fresh rosemary
				fresh sage
				fresh thyme
				ginger root
				herb pot
				lemongrass
				mint pot
				parsley pot
				tarragon
			`,
			dry: `
				allspice
				american mustard
				apple cider vinegar
				apple sauce
				bbq rub
				beef stock
				beef stock cubes
				beetroot in vinegar
				bisto
				bolognese sauce
				bouillon
				bovril
				branston pickle
				cajun seasoning
				carbonara sauce
				cardamom
				cardamom pods
				cayenne pepper
				celery salt
				chicken broth
				chicken stock
				chicken stock cubes
				chilli powder
				chilli sauce
				chilli seasoning
				chinese five spice
				cinnamon sticks
				coconut oil
				cooking oil
				coriander seeds
				cranberry sauce
				crispy fried onions
				cumin seeds
				curry paste
				dark soy sauce
				dijon mustard
				dried basil
				dried bay leaves
				dried breadcrumbs
				dried chilli
				dried dill
				dried mint
				dried mixed herbs
				dried oregano
				dried parsley
				dried rosemary
				dried sage
				dried thyme
				english mustard
				extra virgin olive oil
				fajita seasoning
				fennel seeds
				fig chutney
				fish sauce
				five spice
				flaky sea salt
				garam masala
				ginger powder
				granulated garlic
				green pesto
				ground cinnamon
				ground cloves
				ground coriander
				ground cumin
				ground turmeric
				groundnut oil
				harissa
				hellmanns
				hoisin sauce
				horseradish
				hot curry powder
				hp
				hp sauce
				italian seasoning
				jerk seasoning
				korma paste
				light olive oil
				light soy sauce
				mango chutney
				marinara sauce
				marmite
				mild curry powder
				mint sauce
				mixed spice
				mustard seeds
				nutritional yeast
				onion powder
				oxo
				oyster sauce
				panko
				panko breadcrumbs
				peppercorns
				piccalilli
				pickled onions
				pizza sauce
				preserved lemons
				ras el hanout
				red pesto
				red wine vinegar
				relish
				rice vinegar
				rock salt
				saffron
				salad cream
				sea salt
				sriracha
				stock pots
				stuffing mix
				sumac
				sundried tomatoes
				sundried tomatoes in oil
				sweet chilli sauce
				tabasco
				table salt
				taco seasoning
				teriyaki sauce
				tikka masala paste
				tikka masala sauce
				truffle oil
				vegemite
				vegetable stock
				vegetable stock cubes
				wasabi
				white pepper
				wholegrain mustard
				worcester sauce
				za’atar
			`,
		},
		examples: {
			fresh: `
				bechamel sauce
				corriander
				dripping
				garlic aioli
				hollandaise sauce
				kimchi
				lard
				parsly
				rosemery
				tub of pesto
			`,
			dry: `
				arrabbiata sauce
				avocado oil
				baking spray
				balsamic glaze
				black bean sauce
				branston
				burger sauce
				caesar dressing
				caynne pepper
				chili flakes
				chilli oil
				chilli powdr
				chimichurri
				cinamon
				Colman’s
				cooking spray
				cummin
				dolmio
				fenugreek
				Filippo Berio
				frylight
				heinz ketchup
				heinz salad cream
				Hellmann’s
				kechup
				Kikkoman
				knorr
				Lea & Perrins
				lea and perrins
				liquid smoke
				Maggi
				Maille
				mayonaise
				miso paste
				musterd
				Nando’s sauce
				nigella seeds
				oil spray
				oilve oil
				oregeno
				parsley sauce
				Patak’s
				pataks
				peanut oil
				ragu sauce
				ranch dressing
				Reggae Reggae
				Sarson’s
				satay sauce
				Saxa salt
				Schwartz
				Sharwood’s
				sharwoods
				spaghetti sauce
				Sriracha Huy Fong
				stir fry sauce
				sweet and sour sauce
				tartare sauce
				thousand island
				tumeric
				Viandox
				vinager
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Biscuits', quantity: 1, unit: 'piece', container: 'packet', aliases: ['cookies'] },
			{ name: 'Cake', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Cereal', quantity: 500, unit: 'g', container: 'packet', aliases: ['muesli', 'granola'] },
			{ name: 'Cereal bars', quantity: 6, unit: 'piece' },
			{ name: 'Chocolate chips', quantity: 100, unit: 'g', container: 'packet' },
			{ name: 'Chocolate spread', quantity: 400, unit: 'g', container: 'jar', aliases: ['nutella'] },
			{ name: 'Cooking chocolate', quantity: 150, unit: 'g' },
			{ name: 'Dark chocolate', quantity: 100, unit: 'g', aliases: ['chocolate'] },
			{ name: 'Honey', quantity: 340, unit: 'g', container: 'jar' },
			{ name: 'Ice cream', quantity: 900, unit: 'mL', state: 'frozen' },
			{ name: 'Jam', quantity: 370, unit: 'g', container: 'jar', aliases: ['strawberry jam'] },
			{ name: 'Maple syrup', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Marmalade', quantity: 450, unit: 'g', container: 'jar' },
			{ name: 'Milk chocolate', quantity: 100, unit: 'g' },
			{ name: 'Peanut butter', quantity: 340, unit: 'g', container: 'jar' },
			{ name: 'Sweets', quantity: 200, unit: 'g', container: 'packet', aliases: ['candy'] },
			{ name: 'Tinned peaches', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tinned pineapple', quantity: 1, unit: 'piece', container: 'box' },
		],
		names: {
			fresh: `
				banana cake
				carrot cake
				cheesecake
				chocolate cake
				cream cakes
				cupcakes
				lemon drizzle cake
				millefeuille
				victoria sponge
			`,
			frozen: `
				arctic roll
				choc ice
				chocolate ice cream
				cornetto
				frozen dessert
				frozen yogurt
				gelato
				ice cream tub
				ice lollies
				ice lolly
				lemon sorbet
				magnum
				mochi ice cream
				sorbet
				strawberry ice cream
				vanilla ice cream
			`,
			dry: `
				agave syrup
				all bran
				almond butter
				apricot jam
				baklava
				black treacle
				blackcurrant jam
				bounty
				bourbon biscuits
				bourbons
				bournville
				bran flakes
				brownies
				bubble gum
				cadbury
				cadbury dairy milk
				candy canes
				cashew butter
				cheerios
				chewing gum
				chocolate buttons
				chocolate chip cookies
				christmas cake
				clear honey
				coco pops
				corn flakes
				cornflakes
				crunchy peanut butter
				custard creams
				dairy milk
				dessert jelly
				digestive biscuits
				digestives
				energy bars
				extra strong mints
				ferrero rocher
				fig rolls
				flapjacks
				fox’s glacier mints
				fruit cake
				fruit cocktail
				fruit pastilles
				fudge
				galaxy
				garibaldi
				ginger nuts
				gingernut biscuits
				golden syrup
				granola bars
				gummy bears
				halva
				haribo
				hazelnut spread
				hobnobs
				jaffa cakes
				jelly
				jelly beans
				jelly crystals
				jelly sweets
				kit kat
				kitkat
				lemon curd
				lime marmalade
				lincoln biscuits
				lindt
				liquorice
				liquorice allsorts
				lollipops
				lychees in syrup
				macaroons
				madeira cake
				malted milk biscuits
				maltesers
				mandarin segments
				manuka honey
				marrons glacés
				mars bar
				marshmallows
				milk chocolate bar
				nice biscuits
				nougat
				orange marmalade
				oreos
				party rings
				peach halves
				pear halves
				pineapple chunks
				plain chocolate
				polo mints
				protein bars
				raspberry jam
				rhubarb and custard sweets
				rice krispies
				rich tea
				rich tea biscuits
				runny honey
				sherbet
				sherbet lemons
				shortbread
				shortbread fingers
				shreddies
				smooth peanut butter
				snickers
				special k
				sugared almonds
				swiss roll
				tinned fruit
				toblerone
				toffee
				treacle
				turkish delight
				twix
				weetabix
				wheat biscuits
				white chocolate
				white chocolate chips
				wine gums
			`,
		},
		examples: {
			fresh: `
				apple crumble
				bakewell tart
				banoffee pie
				black forest gateau
				cheesecake pot
				cherry bakewell
				chocolate mousse
				chocolate tart
				coffee and walnut cake
				cream slice
				custard slice
				custard tart
				eclairs
				energy balls
				eton mess
				fruit flan
				fruit salad pot
				fruit tart
				key lime pie
				lemon curd tart
				lemon drizzle
				lemon meringue pie
				lemon tart
				mini cheesecakes
				pavlova
				profiteroles
				protein balls
				red velvet cake
				rhubarb crumble
				spotted dick
				sticky toffee pudding
				tiramisu
				trifle
			`,
			frozen: `
				ben & jerry’s
				ben and jerrys
				calippo
				carte d’or
				choc ice cream
				cookies and cream ice cream
				feast ice cream
				frozen waffles
				haagen dazs
				icecream
				solero
				tub of ice cream
			`,
			dry: `
				advent calendar
				aero
				After Eight
				Alpen
				amaretti
				angel delight
				angel slices
				apple pie filling
				bar of dark chocolate
				Belvita
				biscotti
				bounty bar
				caramac
				Celebrations
				cherry pie filling
				choc chips
				Chocapic
				chocolate brownie
				chocolate coins
				chocolate eggs
				chocolate fingers
				chocolate orange
				christmas pudding
				Chupa Chups
				Club biscuits
				coconut macaroons
				cola bottles
				Côte d’Or
				creme eggs
				crunchie
				Crunchy Nut
				dark chocolate chips
				double decker
				dulce de leche
				easter eggs
				fizzy cola bottles
				fizzy sweets
				flake
				Fox’s biscuits
				Frosties
				fruit gums
				fruit winders
				Fruittella
				ginger biscuits
				haribo starmix
				Hershey’s
				Hollywood chewing-gum
				honney
				Jelly Babies
				jelly tots
				kellogg’s
				Kinder
				Kinder Bueno
				Kinder Maxi
				Kinder Surprise
				kit kat chunky
				Knoppers
				Lindor
				Lotus Speculoos
				Lucky Charms
				M&M’s
				macarons
				marmelade
				mars
				mcvitie’s
				mcvities
				mcvities digestives
				Mentos
				Merci
				meringue nests
				Milka
				Milky Way
				mince pie
				mini eggs
				mini rolls
				Mon Chéri
				Mr Kipling
				Nature Valley
				nutela
				oat cookies
				peanut brittle
				peanut butter biscuits
				Penguin bars
				pick and mix
				pick n mix
				picnic bar
				pizzelle
				Pop-Tarts
				protein powder
				Quality Street
				Raffaello
				Reese’s
				Ricola
				ripple
				rocky road
				salted caramel sauce
				selection box
				Skittles
				Smarties
				sour sweets
				sponge fingers
				Starburst
				starmix
				stollen
				sweet jar
				Tic Tac
				topic
				weetbix
				Werther’s Original
				wispa
				yorkie
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Almonds', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Black olives', quantity: 330, unit: 'g', container: 'jar' },
			{ name: 'Cashews', quantity: 200, unit: 'g', container: 'packet', aliases: ['cashew nuts'] },
			{ name: 'Crackers', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Crisps', quantity: 1, unit: 'piece', container: 'packet', aliases: ['potato chips'] },
			{ name: 'Green olives', quantity: 330, unit: 'g', container: 'jar', aliases: ['olives'] },
			{ name: 'Guacamole', quantity: 200, unit: 'g', state: 'fresh' },
			{ name: 'Hazelnuts', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh', aliases: ['houmous'] },
			{ name: 'Peanuts', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Popcorn', quantity: 90, unit: 'g', container: 'packet' },
			{ name: 'Rice cakes', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Walnuts', quantity: 200, unit: 'g', container: 'packet' },
		],
		names: {
			dry: `
				beef jerky
				brazil nuts
				breadsticks
				cheese and onion crisps
				chia seeds
				coconut chips
				doritos
				dried fruit and nut mix
				flaxseeds
				garlic crisps
				grissini
				kalamata olives
				kettle chips
				linseeds
				lupin beans
				macadamia nuts
				mixed fruit and nut
				mixed nuts
				monster munch
				nachos
				oatcakes
				onion crisps
				pecans
				pine nuts
				pistachios
				poppadoms
				poppy seeds
				pork scratchings
				pretzels
				pringles
				pumpkin seeds
				quavers
				ready salted crisps
				rice crackers
				salt and vinegar crisps
				salted peanuts
				seaweed snacks
				sesame seeds
				sunflower seeds
				sweet popcorn
				tortilla chips
				trail mix
				walkers
				walkers crisps
				wotsits
			`,
		},
		examples: {
			fresh: `
				baba ganoush
				pico de gallo
				taramasalata
				tub of houmous
				tzatziki
			`,
			dry: `
				3D Bugles
				Bombay mix
				cheese puffs
				cheese straws
				Cheetos
				frisps
				hula hoops
				Jacob’s crackers
				jacob’s cream crackers
				Lay’s
				Mini Cheddars
				pom bears
				Popchips
				prawn crackers
				ritz
				Skips crisps
				toffee popcorn
				triscuits
				Tuc
				Twiglets
				Tyrrells
				water biscuits
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Apple juice', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Beer', quantity: 6, unit: 'piece', container: 'bottle', aliases: ['lager'] },
			{ name: 'Cider', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Coffee beans', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Coffee pods', quantity: 10, unit: 'piece', aliases: ['coffee capsules'] },
			{ name: 'Cola', quantity: 2000, unit: 'mL', container: 'bottle', aliases: ['coke', 'soda'] },
			{ name: 'Cordial', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['squash drink'] },
			{ name: 'Ground coffee', quantity: 250, unit: 'g', container: 'packet', aliases: ['coffee'] },
			{ name: 'Herbal tea', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Hot chocolate', quantity: 300, unit: 'g', container: 'jar', aliases: ['drinking chocolate'] },
			{ name: 'Instant coffee', quantity: 200, unit: 'g', container: 'jar' },
			{ name: 'Lemonade', quantity: 2000, unit: 'mL', container: 'bottle' },
			{ name: 'Orange juice', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Red wine', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['wine'] },
			{ name: 'Rosé wine', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Sparkling water', quantity: 1500, unit: 'mL', container: 'bottle' },
			{ name: 'Still water', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['water'] },
			{ name: 'Tea bags', quantity: 1, unit: 'piece', container: 'packet', aliases: ['tea'] },
			{ name: 'Tonic water', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'White wine', quantity: 750, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				smoothie
			`,
			dry: `
				7up
				ale
				armagnac
				bitter
				blackcurrant cordial
				bottled water
				brandy
				camomile tea
				cava
				chamomile tea
				champagne
				chocolate milk
				coca cola
				coconut water
				coke zero
				cranberry juice
				decaf coffee
				diet coke
				earl grey
				elderflower cordial
				energy drink
				english breakfast tea
				espresso
				fanta
				fruit juice
				gin
				ginger ale
				ginger beer
				grape juice
				green tea
				grenadine
				horlicks
				irn bru
				isotonic drink
				kenco
				kombucha
				kombucha drink
				lemon syrup
				lime cordial
				limoncello
				lucozade
				malted drink
				matcha tea
				mead
				mineral water
				mojito
				monster energy
				nescafe
				orange squash
				ovaltine
				peppermint tea
				pepsi
				pepsi max
				pg tips
				pina colada
				pineapple juice
				port
				prosecco
				red bull
				redbush tea
				ribena
				robinsons
				rooibos
				rooibos tea
				root beer
				rose syrup
				rum
				sake
				sangria
				sherry
				soda water
				sparkling lemonade
				spring water
				sprite
				spritz
				stout
				tango
				teabags
				tequila
				tetley
				tomato juice
				tonic
				twinings
				vermouth
				vimto
				vodka
				whiskey
				whisky
				yorkshire tea
			`,
		},
		examples: {
			fresh: `
				Innocent
				innocent smoothie
				strawberry milkshake
				Tropicana
			`,
			dry: `
				Absolut
				alcohol free beer
				Amaretto
				Aperol
				Appletiser
				Bacardi
				baileys
				Ballantine’s
				barley water
				Bombay Sapphire
				Budweiser
				Buxton water
				Cabernet Sauvignon
				Cadbury hot chocolate
				Campari
				Capri-Sun
				Captain Morgan
				Carling
				Carlsberg
				chai
				champers
				Chardonnay
				Chianti
				Coca
				Coca Zero
				Coca-Cola Light
				cofee
				Cointreau
				Corona
				Desperados
				Dolce Gusto
				Douwe Egberts
				Dr Pepper
				earl grey tea
				Evian
				fever tree
				Foster’s
				Fuze Tea
				Gatorade
				Get 27
				Gewurztraminer
				ginger tea
				Gordon’s
				Gordon’s pink gin
				gordons gin
				Grand Marnier
				greentea
				guinness
				hard seltzer
				Havana Club
				Heineken
				Highland Spring
				iced coffee
				Illy
				instant cofee
				Jack Daniel’s
				jack daniels
				Jägermeister
				John Smith’s
				Johnnie Walker
				Kopparberg
				Kronenbourg
				Kusmi Tea
				Lambrusco
				Lavazza
				Leffe
				lemon tea
				lemonde
				lipton
				Lipton Ice Tea
				lucozade sport
				Magners
				malibu
				Martini
				Merlot
				Mogu Mogu
				Mountain Dew
				nescafe gold
				Nespresso
				nespresso pods
				nesquik
				Nestea
				Oasis drink
				oj
				Ovomaltine
				pale ale
				Passoã
				peroni
				Perrier
				Pimm’s
				Pinot grigio
				Pinot noir
				Porto
				Powerade
				Ramune
				ribena squash
				Riesling
				Rioja
				robinsons squash
				San Pellegrino
				Sauvignon
				schweppes
				Senseo
				Smirnoff
				sparklin water
				Starbucks
				stella artois
				strongbow
				Syrah
				tango orange
				Tassimo
				typhoo
				Vittel
				vodkka
				Volvic
				wiskey
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Bin bags', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bin liners', 'trash bags'] },
			{ name: 'Cling film', quantity: 1, unit: 'piece', container: 'roll', aliases: ['plastic wrap'] },
			{ name: 'Dishwasher tablets', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Foil', quantity: 1, unit: 'piece', container: 'roll', aliases: ['aluminium foil'] },
			{ name: 'Kitchen roll', quantity: 1, unit: 'piece', container: 'roll', aliases: ['paper towels'] },
			{ name: 'Laundry detergent', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['washing powder'] },
			{ name: 'Soap', quantity: 1, unit: 'piece', aliases: ['hand soap'] },
			{ name: 'Sponges', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Toilet roll', quantity: 1, unit: 'piece', container: 'roll', aliases: ['toilet paper'] },
			{ name: 'Toothpaste', quantity: 1, unit: 'piece' },
			{ name: 'Washing-up liquid', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['dish soap'] },
		],
		names: {
			dry: `
				air freshener
				allergy tablets
				antibacterial spray
				aspirin
				baby bottles
				baby powder
				baking paper
				balloons
				ballpoint pens
				bandages
				bath mat
				bath towels
				batteries
				bed linen
				bird seed
				birthday candles
				birthday card
				bleach
				blinds cleaner
				blister plasters
				blusher
				body lotion
				breast pads
				breathalyser
				bubble bath
				bunch of flowers
				calculator
				candles
				car air freshener
				cat food
				cat litter
				charcoal
				charger
				chest rub
				christmas crackers
				christmas tree
				cigarettes
				citronella candles
				clingfilm
				clothes pegs
				coat hangers
				compost
				conditioner
				condoms
				contact lens solution
				contact lenses
				cotton buds
				cotton pads
				cough syrup
				de-icer
				deodorant
				dishcloths
				dishwasher powder
				dishwasher salt
				disposable cutlery
				dog food
				dog lead
				dog treats
				duvet
				earphones
				engine oil
				envelopes
				epilator wax
				essential oils
				extension lead
				eye drops
				eyeliner
				eyeshadow
				fabric conditioner
				face cream
				fairy
				fairy liquid
				false eyelashes
				fertiliser
				firelighters
				firewood
				fish food
				flea collar
				floor cleaner
				flowers
				fly spray
				food bags
				food supplements
				foundation
				freezer bags
				frying pan
				gift wrap
				glass cleaner
				glue
				grass seed
				greaseproof paper
				hair bobbles
				hair dye
				hair gel
				hair removal cream
				hand cream
				hand wash
				hay
				hot water bottle
				ibuprofen
				incontinence pads
				insect repellent
				kitchen towel
				light bulbs
				lighter
				limescale remover
				lip balm
				lipstick
				magnesium tablets
				make-up
				mascara
				massage oil
				matches
				memory card
				menstrual cup
				microfibre cloths
				moisturiser
				moth balls
				mouse traps
				mouthwash
				multipurpose cleaner
				nail polish
				nail polish remover
				napkins
				nappies
				nappy cream
				nasal drops
				nipple cream
				notebook
				oven cleaner
				paper cups
				paper plates
				paper straws
				paracetamol
				pencils
				perfume
				period pants
				pet shampoo
				pillow
				plant pot
				plasters
				potting soil
				pregnancy test
				printer ink
				printer paper
				razor blades
				rinse aid
				sandwich bags
				sanitary towels
				scissors
				scourers
				screen wash
				screws
				sealant
				self tan
				shampoo
				shaving foam
				shoe polish
				shower gel
				slug pellets
				socks
				soda crystals
				stamps
				sticky tape
				string
				string lights
				sun cream
				sunglasses
				super glue
				surface spray
				t-shirt
				tea towels
				teething gel
				thermometer
				throat lozenges
				tights
				tissues
				tomato seeds
				toothbrush
				toy
				umbrella
				underwear
				usb stick
				vitamins
				wall plugs
				washing liquid
				water filter
				weedkiller
				wet wipes
				windscreen wipers
				wood pellets
				wrapping paper
				zip lock bags
			`,
		},
		examples: {
			dry: `
				aa batteries
				aftershave
				air purifier
				Air Wick
				alarm clock
				Ambi Pur
				andrex
				apron
				Aquafresh
				aquarium
				ariel
				ashtray
				Avène
				Axe
				baby monitor
				backpack
				Bakers dog food
				baking tray
				Barbie
				Baygon
				Bepanthen
				bibs
				Bic
				bin
				blanket
				blender
				blood pressure monitor
				Blu Tack
				board game
				body scrub
				Bodyform
				Bold
				Bonjela
				book
				Bounty kitchen roll
				bowls
				boxers
				bra
				briefs
				brita filter
				bucket
				cake tin
				Calgon
				calpol
				Carmex
				casserole dish
				cat litre
				CeraVe
				chopping board
				cif
				cillit bang
				clock
				clothes airer
				coat
				colander
				colgate
				colouring book
				comb
				Comfort softener
				correction fluid
				Corsodyl
				curtains
				Cushelle
				cushion
				cutlery
				Dash
				Daz
				dehumidifier
				descaler
				dettol
				Dettol spray
				diary
				dog bed
				dog bowl
				dog fod
				doll
				domestos
				dress
				dressing gown
				drill
				dry shampoo
				Duck toilet
				dummies
				Duracell
				dustpan and brush
				duvet cover
				Elastoplast
				Elmex
				Elseve
				Energizer
				eraser
				Eucerin
				exfoliating scrub
				extension cable
				face mask
				fairy liq
				false nails
				fan
				febreze
				felix
				filler
				Finish
				finish tablets
				fitted sheet
				Flash cleaner
				flask
				folder
				food storage containers
				Garnier
				Gaviscon
				geraniums
				gift card
				gillette
				gloves
				hair mask
				hair spray
				hairbrush
				hammer
				harpic
				hat
				Head & Shoulders
				heater
				Herbal Essences
				highlighters
				hoodie
				hooks
				hose
				Hot Wheels
				Huggies
				Iams
				Imperial Leather
				incense
				insoles
				iPhone
				iron
				ironing board
				jacket
				jeans
				jigsaw puzzle
				Johnson’s baby
				jumper
				kettle
				kleenex
				knee support
				knickers
				knives
				Kotex
				L’Oréal
				La Roche-Posay
				labels
				lamp
				laundry basket
				led bulbs
				leggings
				Lego
				Lemsip
				lilies
				Listerine
				loo roll
				lubricant
				Lynx
				magazine
				marker pens
				masking tape
				mattress
				Maybelline
				mirror
				mr muscle
				Mr. Proper
				mug
				nail varnish
				nails
				Nana
				nappys
				nurofen
				oven gloves
				paint
				paint brush
				pampers
				panadol
				Pantene
				paper clips
				Parodontax
				Pattex
				pedigree
				pencil sharpener
				persil
				Persil washing powder
				pet food
				Philips Hue
				photo frame
				pill box
				pillowcase
				placemats
				plant food
				plasters box
				plates
				play dough
				playing cards
				Playmobil
				Plenty
				plug adaptor
				post-it
				pot plant
				Pritt
				puppy pads
				pyjamas
				Radox
				Raid
				rawhide chews
				reading glasses
				reed diffuser
				Rennie
				Rexona
				ribbon
				Right Guard
				roses
				ruler
				salad bowl
				sandals
				Sanex
				saucepan
				Savlon
				scarf
				school bag
				scratching post
				secateurs
				sellotape
				Sensodyne
				serum
				sewing kit
				shampo
				Sharpie
				shirt
				shoe laces
				shoes
				shorts
				Signal
				Simple face wipes
				Skip
				skirt
				slippers
				soft toy
				Spontex
				Stabilo
				stain remover
				stapler
				step ladder
				Strepsils
				Sudocrem
				suitcase
				superglue
				Sure deodorant
				Surf
				swimsuit
				tablecloth
				Tena Lady
				throw
				timer
				Timotei
				tinfoil
				tissue paper
				toaster
				toner
				toothpast
				torch
				trainers
				TRESemmé
				trousers
				tupperware
				tylenol
				vanish
				Varta
				Veet
				Viakal
				vibrator
				Vichy
				Vicks
				wallet
				water bottle
				WD-40
				whiskas
				Wilkinson
				wine glasses
				Yankee Candle
				Ziploc
				Zoflora
			`,
		},
	},
};
