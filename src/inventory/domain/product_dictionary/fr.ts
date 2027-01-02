import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const frenchProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Ail', quantity: 1, unit: 'piece' },
			{ name: 'Artichauts', quantity: 1, unit: 'piece' },
			{ name: 'Asperges', quantity: 500, unit: 'g' },
			{ name: 'Aubergines', quantity: 1, unit: 'piece' },
			{ name: 'Avocats', quantity: 2, unit: 'piece' },
			{ name: 'Betteraves', quantity: 2, unit: 'piece' },
			{ name: 'Blettes', quantity: 1, unit: 'piece' },
			{ name: 'Brocoli', quantity: 1, unit: 'piece' },
			{ name: 'Carottes', quantity: 1000, unit: 'g' },
			{ name: 'Céleri branche', quantity: 1, unit: 'piece', aliases: ['céleri'] },
			{ name: 'Céleri-rave', quantity: 1, unit: 'piece' },
			{ name: 'Cèpes', quantity: 250, unit: 'g' },
			{ name: 'Champignons de Paris', quantity: 250, unit: 'g', aliases: ['champignons'] },
			{
				name: 'Champignons surgelés',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['champignons émincés'],
			},
			{ name: 'Chou blanc', quantity: 1, unit: 'piece', aliases: ['chou'] },
			{ name: 'Chou kale', quantity: 200, unit: 'g' },
			{ name: 'Chou rouge', quantity: 1, unit: 'piece' },
			{ name: 'Chou-fleur', quantity: 1, unit: 'piece' },
			{ name: 'Choux de Bruxelles', quantity: 500, unit: 'g' },
			{ name: 'Concombre', quantity: 1, unit: 'piece' },
			{ name: 'Courge butternut', quantity: 1, unit: 'piece', aliases: ['doubeurre'] },
			{ name: 'Courgettes', quantity: 3, unit: 'piece' },
			{ name: 'Échalotes', quantity: 3, unit: 'piece' },
			{ name: 'Endives', quantity: 500, unit: 'g' },
			{ name: 'Épinards', quantity: 500, unit: 'g' },
			{ name: 'Épinards surgelés', quantity: 600, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Fenouil', quantity: 1, unit: 'piece' },
			{ name: 'Haricots verts', quantity: 500, unit: 'g' },
			{ name: 'Haricots verts surgelés', quantity: 600, unit: 'g', container: 'packet', state: 'frozen' },
			{
				name: 'Julienne de légumes surgelée',
				quantity: 750,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['julienne de légumes'],
			},
			{ name: 'Laitue', quantity: 1, unit: 'piece', aliases: ['salade'] },
			{
				name: 'Légumes pour potage surgelés',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['légumes pour potage'],
			},
			{ name: 'Légumes pour wok surgelés', quantity: 600, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Mâche', quantity: 100, unit: 'g', aliases: ['salade'] },
			{ name: 'Maïs en épi', quantity: 1, unit: 'piece' },
			{ name: 'Navets', quantity: 500, unit: 'g' },
			{ name: 'Oignons', quantity: 3, unit: 'piece', aliases: ['oignons jaunes'] },
			{ name: 'Oignons nouveaux', quantity: 1, unit: 'piece', aliases: ['cébette'] },
			{ name: 'Oignons rouges', quantity: 3, unit: 'piece' },
			{ name: 'Panais', quantity: 1, unit: 'piece' },
			{ name: 'Patates douces', quantity: 2, unit: 'piece' },
			{
				name: 'Petits pois surgelés',
				quantity: 600,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['petits pois'],
			},
			{ name: 'Poêlée de légumes surgelée', quantity: 600, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Poireaux', quantity: 3, unit: 'piece' },
			{ name: 'Poivrons', quantity: 3, unit: 'piece' },
			{ name: 'Pommes de terre', quantity: 1000, unit: 'g', aliases: ['patates'] },
			{ name: 'Potimarron', quantity: 1, unit: 'piece' },
			{ name: 'Potiron', quantity: 1000, unit: 'g', aliases: ['citrouille'] },
			{ name: 'Radis', quantity: 1, unit: 'piece' },
			{ name: 'Roquette', quantity: 50, unit: 'g', aliases: ['salade'] },
			{ name: 'Salade verte', quantity: 1, unit: 'piece' },
			{ name: 'Tomates', quantity: 500, unit: 'g' },
			{ name: 'Tomates cerises', quantity: 250, unit: 'g' },
		],
		names: {
			fresh: `
				ail rose
				asperges blanches
				asperges vertes
				batavia
				betterave crue
				betteraves cuites
				bimi
				blanc de poireau
				butternut
				carottes nouvelles
				carottes râpées
				champignons bruns
				chanterelles
				chou chinois
				chou frisé
				chou romanesco
				chou vert
				chou-rave
				christophine
				courge
				courge spaghetti
				courgette ronde
				cresson
				daikon
				épinards frais
				épis de maïs
				feuille de chêne
				fèves fraîches
				frisée
				germes de soja
				girolles
				gombos
				haricots beurre
				haricots plats
				igname
				jeunes pousses
				légumes pour soupe
				maïs frais
				manioc
				mesclun
				morilles
				navets boule d’or
				oignons blancs
				oignons grelots
				oseille
				pak choï
				pâtisson
				petits pois frais
				piment frais
				piment oiseau frais
				piments verts
				pissenlit
				pleurotes
				pois gourmands
				poivron jaune
				poivron rouge
				poivron vert
				pommes de terre à frites
				pommes de terre à purée
				pommes de terre grenaille
				pommes de terre nouvelles
				pousses de soja
				radis noir
				romaine
				rutabaga
				salicorne
				salsifis frais
				scarole
				shiitakes
				sucrine
				tomates anciennes
				tomates cœur de bœuf
				tomates grappe
				tomates roma
				topinambours
				trompettes de la mort
			`,
			frozen: `
				ail surgelé haché
				aubergines grillées surgelées
				brocolis surgelés
				carottes en rondelles surgelées
				champignons émincés surgelés
				chou-fleur en fleurettes surgelé
				cœurs d’artichaut surgelés
				courge en cubes surgelée
				courgettes en rondelles surgelées
				échalotes surgelées
				edamame
				épinards en branches surgelés
				épinards hachés surgelés
				fèves surgelées
				jardinière de légumes surgelée
				légumes pour couscous surgelés
				légumes pour ratatouille surgelés
				macédoine de légumes surgelée
				oignons émincés surgelés
				oignons frits surgelés
				poêlée de champignons surgelée
				poêlée paysanne
				poireaux émincés surgelés
				poivrons en lanières surgelés
			`,
		},
		examples: {
			fresh: `
				aubergne
				avocats mûrs
				brocolis frais
				champignon de paris frais
				coeur de sucrine
				courgete
				jeunes pousses d’épinards
				laitue iceberg
				légumes à pot au feu
				légumes pour couscous
				mélange de salades
				mélange wok
				patates nouvelles
				pdt
				pied de céleri
				poivrons tricolores
				salade en sachet
				salade romaine
				un chou-fleur
			`,
			frozen: `
				ail haché surgelé
				brocolis surgelés Picard
				herbes surgelées
				macédoine surgelée
				McCain légumes
				mélange de champignons surgelés
				Picard légumes
				poêlée champêtre
				poêlée de légumes
				poêlée méridionale
				ratatouille surgelée
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Abricots', quantity: 500, unit: 'g' },
			{ name: 'Abricots secs', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Ananas', quantity: 1, unit: 'piece' },
			{ name: 'Bananes', quantity: 5, unit: 'piece' },
			{ name: 'Cerises', quantity: 500, unit: 'g' },
			{ name: 'Citrons', quantity: 3, unit: 'piece' },
			{ name: 'Citrons verts', quantity: 3, unit: 'piece', aliases: ['lime'] },
			{ name: 'Clémentines', quantity: 1000, unit: 'g', aliases: ['mandarines'] },
			{ name: 'Cranberries séchées', quantity: 125, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Dattes', quantity: 200, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Figues', quantity: 4, unit: 'piece' },
			{ name: 'Fraises', quantity: 250, unit: 'g' },
			{ name: 'Framboises', quantity: 125, unit: 'g' },
			{ name: 'Fruits rouges surgelés', quantity: 500, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Grenade', quantity: 1, unit: 'piece' },
			{ name: 'Kiwis', quantity: 6, unit: 'piece' },
			{ name: 'Litchis', quantity: 500, unit: 'g' },
			{ name: 'Mangue', quantity: 1, unit: 'piece' },
			{ name: 'Melon', quantity: 1, unit: 'piece' },
			{ name: 'Mûres', quantity: 125, unit: 'g' },
			{ name: 'Myrtilles', quantity: 125, unit: 'g' },
			{ name: 'Nectarines', quantity: 4, unit: 'piece', aliases: ['brugnons'] },
			{ name: 'Oranges', quantity: 4, unit: 'piece' },
			{ name: 'Pamplemousse', quantity: 1, unit: 'piece' },
			{ name: 'Pastèque', quantity: 1, unit: 'piece' },
			{ name: 'Pêches', quantity: 4, unit: 'piece' },
			{ name: 'Poires', quantity: 4, unit: 'piece' },
			{ name: 'Pommes', quantity: 4, unit: 'piece' },
			{ name: 'Pruneaux', quantity: 400, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Prunes', quantity: 500, unit: 'g' },
			{ name: 'Raisin', quantity: 500, unit: 'g' },
			{ name: 'Raisins secs', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Rhubarbe', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				ananas frais
				bananes plantains
				caramboles
				cassis
				châtaignes
				citron jaune
				citrons bio
				coings
				combava
				fruit du dragon
				fruits de la passion
				goyave
				groseilles
				kakis
				kiwis jaunes
				kumquats
				litchis frais
				mirabelles
				nashi
				nèfles
				noix de coco
				noix de coco fraîche
				oranges à jus
				oranges sanguines
				papaye
				pêches plates
				physalis
				pitaya
				poires conférence
				poires williams
				pomelo
				pommes à cuire
				pommes gala
				pommes golden
				pommes granny smith
				pommes pink lady
				pommes reinette
				quetsches
				raisin blanc
				raisin noir
				régime de bananes
				reines-claudes
				yuzu
			`,
			frozen: `
				cerises surgelées
				fraises surgelées
				framboises surgelées
				griottes surgelées
				mangue surgelée en cubes
				myrtilles surgelées
				rhubarbe surgelée
			`,
			dry: `
				abricots moelleux
				ananas séché
				baies de goji
				bananes séchées
				canneberges
				dattes medjool
				figues sèches
				mangue séchée
				mélange de fruits secs
				pommes séchées
				pruneaux dénoyautés
				raisins sultanines
			`,
		},
		examples: {
			fresh: `
				ananas Victoria
				grappe de raisin
				un kilo de pommes
			`,
			frozen: `
				mangue en morceaux surgelée
				mangue surgelée
				mélange de fruits exotiques surgelés
				mélange de fruits rouges surgelés
				myrtilles congelées
			`,
			dry: `
				figues séchées
				pruneaux d’Agen
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Ailes de poulet', quantity: 500, unit: 'g' },
			{ name: 'Bacon', quantity: 150, unit: 'g' },
			{ name: 'Blanc de dinde', quantity: 180, unit: 'g', aliases: ['dinde'] },
			{ name: 'Blancs de poulet', quantity: 400, unit: 'g' },
			{ name: 'Bœuf haché', quantity: 350, unit: 'g', aliases: ['viande hachée'] },
			{ name: 'Boudin noir', quantity: 2, unit: 'piece' },
			{ name: 'Chapon', quantity: 1, unit: 'piece' },
			{ name: 'Chipolatas', quantity: 6, unit: 'piece', aliases: ['saucisses'] },
			{ name: 'Chorizo', quantity: 100, unit: 'g' },
			{ name: 'Côtelettes d’agneau', quantity: 4, unit: 'piece' },
			{ name: 'Côtes de porc', quantity: 2, unit: 'piece', aliases: ['côtelettes de porc'] },
			{ name: 'Cuisses de poulet', quantity: 4, unit: 'piece' },
			{ name: 'Escalopes de dinde', quantity: 2, unit: 'piece' },
			{ name: 'Escalopes de poulet', quantity: 2, unit: 'piece' },
			{ name: 'Escalopes de veau', quantity: 2, unit: 'piece' },
			{ name: 'Filet mignon de porc', quantity: 500, unit: 'g' },
			{ name: 'Foie gras', quantity: 200, unit: 'g' },
			{ name: 'Gigot d’agneau', quantity: 2000, unit: 'g' },
			{ name: 'Jambon blanc', quantity: 200, unit: 'g', aliases: ['jambon'] },
			{ name: 'Jambon cru', quantity: 100, unit: 'g' },
			{ name: 'Knacks', quantity: 10, unit: 'piece', aliases: ['saucisses de Strasbourg'] },
			{ name: 'Lardons', quantity: 200, unit: 'g', aliases: ['allumettes de porc'] },
			{ name: 'Magret de canard', quantity: 1, unit: 'piece' },
			{ name: 'Merguez', quantity: 6, unit: 'piece', aliases: ['saucisses'] },
			{ name: 'Pâté', quantity: 180, unit: 'g' },
			{ name: 'Pilons de poulet', quantity: 6, unit: 'piece' },
			{ name: 'Poulet entier', quantity: 1, unit: 'piece', aliases: ['poulet', 'poulet fermier'] },
			{ name: 'Rillettes', quantity: 180, unit: 'g' },
			{ name: 'Rôti de bœuf', quantity: 800, unit: 'g' },
			{ name: 'Rôti de porc', quantity: 800, unit: 'g' },
			{ name: 'Saucisses de Toulouse', quantity: 4, unit: 'piece' },
			{ name: 'Saucisson', quantity: 1, unit: 'piece', state: 'dry' },
			{ name: 'Steaks', quantity: 2, unit: 'piece' },
			{ name: 'Steaks hachés', quantity: 2, unit: 'piece' },
			{ name: 'Steaks hachés surgelés', quantity: 10, unit: 'piece', state: 'frozen' },
		],
		names: {
			fresh: `
				agneau
				aiguillettes de canard
				aiguillettes de poulet
				andouille
				andouillette
				bavette
				bifteck
				blanc de dinde en tranches
				blanquette de veau morceaux
				bœuf
				bœuf à bourguignon
				bœuf haché 5%
				boudin blanc
				bresaola
				brochettes de bœuf
				brochettes de poulet
				caille
				canard
				carpaccio de bœuf
				carré d’agneau
				cervelas
				chair à saucisse
				chorizo en tranches
				collier d’agneau
				confit de canard
				coppa
				coquelet
				côte de bœuf
				côtes de veau
				cuisse de dinde
				cuisses de canard
				cuisses de lapin
				échine de porc
				émincé de bœuf
				émincé de dinde
				émincé de porc
				émincé de poulet
				entrecôte
				épaule d’agneau
				faux-filet
				figatelli
				filet mignon
				foie de veau
				foies de volaille
				fromage de tête
				fuet
				gésiers
				grattons
				guanciale
				haché de bœuf
				hampe
				hauts de cuisse de poulet
				jambon cuit
				jambon de Bayonne
				jambon de dinde
				jambon de Parme
				jambon de poulet
				jambon fumé
				jambon sans couenne
				jambon serrano
				jarret de bœuf
				jarret de porc
				jarret de veau
				joue de bœuf
				kebab émincé
				lapin
				lardons fumés
				lomo
				manchons de poulet
				mortadelle
				mousse de foie
				oie
				onglet
				osso buco
				paleron
				pancetta
				pâté de campagne
				paupiettes de dinde
				paupiettes de veau
				pepperoni
				pintade
				plat de côtes
				poitrine de porc
				poitrine fumée
				poitrine salée
				porc
				pot-au-feu viande
				poulet haché
				poulet rôti
				prosciutto
				queue de bœuf
				râble de lapin
				ribs
				rillettes de porc
				rillettes de poulet
				ris de veau
				rognons
				rosbif
				rosette
				rôti de dinde
				rôti de veau
				rumsteck
				salami
				saucisse de Montbéliard
				saucisse de Morteau
				saucisses cocktail
				saucisses de Francfort
				saucisses de volaille
				saucisses fumées
				saucisson à l’ail
				sauté d’agneau
				sauté de porc
				sauté de veau
				sot-l’y-laisse
				souris d’agneau
				speck
				talon de jambon
				tartare de bœuf
				terrine
				travers de porc
				tripes
				veau
				viande des Grisons
			`,
			frozen: `
				filets de poulet surgelés
			`,
			dry: `
				saucisson sec
			`,
		},
		examples: {
			fresh: `
				allumettes de jambon
				Aoste
				araignée de porc
				assortiment de charcuterie
				autruche
				basse côte
				Bâton de Berger
				bison
				blanc de dinde fumé
				blancs de poulet x2
				boudin noir aux pommes
				brochettes marinées
				cerf
				cervelle
				Charal
				cheval
				chevreuil
				chipolatas aux herbes
				Cochonou
				dinde de Noël
				farce de veau
				Fleury Michon
				gésiers confits
				haché de poulet
				Herta
				jambon 4 tranches
				jambon Fleury Michon
				jambonneau
				Justin Bridou
				knacki
				knackis Herta
				langue de bœuf
				lapin découpé
				Le Gaulois
				Loué
				macreuse
				magret fumé
				merguez x6
				museau
				pâté en croûte
				Père Dodu
				plateau de charcuterie
				poire de bœuf
				rillettes du Mans
				rouelle de porc
				saindoux
				sanglier
				saucisses aux herbes
				tende de tranche
				terrine de campagne
				travers de porc marinés
				viande hachée 5%
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Bâtonnets de surimi', quantity: 150, unit: 'g' },
			{ name: 'Cabillaud', quantity: 300, unit: 'g', aliases: ['morue'] },
			{ name: 'Colin', quantity: 300, unit: 'g' },
			{ name: 'Crevettes', quantity: 250, unit: 'g' },
			{ name: 'Crevettes surgelées', quantity: 300, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Filets de poisson surgelés', quantity: 400, unit: 'g', container: 'packet', state: 'frozen' },
			{
				name: 'Fruits de mer surgelés',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['mélange de fruits de mer'],
			},
			{ name: 'Moules', quantity: 1000, unit: 'g' },
			{ name: 'Noix de Saint-Jacques', quantity: 300, unit: 'g', aliases: ['coquilles Saint-Jacques'] },
			{ name: 'Saumon', quantity: 300, unit: 'g' },
			{ name: 'Saumon fumé', quantity: 100, unit: 'g' },
			{ name: 'Saumon surgelé', quantity: 400, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Thon frais', quantity: 300, unit: 'g' },
			{ name: 'Truite fumée', quantity: 100, unit: 'g' },
		],
		names: {
			fresh: `
				anchois frais
				anchois marinés
				anguille fumée
				anneaux de calamar
				bar
				bigorneaux
				brochet
				bulots
				calamars
				cocktail de fruits de mer
				coques
				crabe frais
				crevettes décortiquées
				crevettes grises
				crevettes roses
				cuisses de grenouille
				daurade royale
				dorade
				dos de cabillaud
				écrevisses
				églefin
				encornets
				escargots
				escargots de Bourgogne
				espadon
				gambas
				haddock fumé
				hareng fumé
				homard
				huîtres
				julienne de poisson
				langouste
				langoustines
				lieu jaune
				lieu noir
				limande
				lotte
				loup de mer
				maquereau fumé
				maquereaux frais
				merlan
				merlu
				miettes de surimi
				moules de bouchot
				œufs de lompe
				œufs de lump
				œufs de saumon
				œufs de truite
				palourdes
				panga
				perche
				plie
				poulpe
				queue de lotte
				raie
				rollmops
				sandre
				sardines fraîches
				saumon frais
				sébaste
				seiche
				sole
				steak de thon
				surimi
				tilapia
				tourteau
				truite
				turbot
			`,
			frozen: `
				calamars frits
				filets de cabillaud surgelés
				filets de colin surgelés
				noix de Saint-Jacques surgelées
				poisson blanc surgelé
			`,
		},
		examples: {
			fresh: `
				anguille
				anneaux d’encornet
				antipasti de la mer
				araignée de mer
				carpe
				caviar
				congre
				couteaux de mer
				flétan
				gambas marinées à l’ail
				grondin
				Labeyrie saumon
				mérou
				omble chevalier
				oursins
				pagre
				pétoncles
				poutargue
				praires
				queues de crevettes
				rougets
				saint-pierre
				saumon fumé 4 tranches
				saumon gravlax
				surimi Fleury Michon
				vieille
			`,
			frozen: `
				poêlée de fruits de mer
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Beurre demi-sel', quantity: 250, unit: 'g' },
			{ name: 'Beurre doux', quantity: 250, unit: 'g', aliases: ['beurre'] },
			{ name: 'Bleu', quantity: 125, unit: 'g', aliases: ['roquefort'] },
			{ name: 'Brie', quantity: 200, unit: 'g' },
			{ name: 'Camembert', quantity: 1, unit: 'piece' },
			{ name: 'Cheddar', quantity: 200, unit: 'g' },
			{ name: 'Comté', quantity: 200, unit: 'g' },
			{ name: 'Crème de coco', quantity: 200, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Crème dessert', quantity: 4, unit: 'piece' },
			{ name: 'Crème fraîche', quantity: 500, unit: 'g', container: 'jar' },
			{ name: 'Crème liquide', quantity: 200, unit: 'mL', container: 'carton' },
			{
				name: 'Crème semi-épaisse',
				quantity: 200,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['crème UHT semi-épaisse', 'crème légère'],
			},
			{ name: 'Emmental', quantity: 200, unit: 'g' },
			{ name: 'Faisselle', quantity: 500, unit: 'g', container: 'jar' },
			{ name: 'Feta', quantity: 200, unit: 'g' },
			{ name: 'Fromage blanc', quantity: 500, unit: 'g', container: 'jar' },
			{ name: 'Fromage de chèvre', quantity: 200, unit: 'g' },
			{ name: 'Fromage frais', quantity: 180, unit: 'g', container: 'jar' },
			{ name: 'Fromage râpé', quantity: 200, unit: 'g', container: 'packet', aliases: ['gruyère râpé'] },
			{ name: 'Gruyère', quantity: 200, unit: 'g' },
			{ name: 'Lait', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Lait concentré', quantity: 1, unit: 'piece', container: 'box', state: 'dry' },
			{ name: 'Lait d’amande', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Lait d’avoine', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Lait de coco', quantity: 450, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Lait de soja', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Lait demi-écrémé', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry', aliases: ['lait'] },
			{ name: 'Lait écrémé', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Lait entier', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Margarine', quantity: 250, unit: 'g' },
			{ name: 'Mascarpone', quantity: 250, unit: 'g', container: 'jar' },
			{ name: 'Mimolette', quantity: 150, unit: 'g' },
			{ name: 'Mozzarella', quantity: 125, unit: 'g' },
			{ name: 'Œufs', quantity: 6, unit: 'piece' },
			{ name: 'Parmesan', quantity: 140, unit: 'g' },
			{ name: 'Petits-suisses', quantity: 6, unit: 'piece' },
			{ name: 'Raclette', quantity: 400, unit: 'g' },
			{ name: 'Reblochon', quantity: 1, unit: 'piece' },
			{ name: 'Ricotta', quantity: 250, unit: 'g', container: 'jar' },
			{ name: 'Skyr', quantity: 450, unit: 'g', container: 'jar' },
			{ name: 'Yaourts aux fruits', quantity: 4, unit: 'piece' },
			{ name: 'Yaourts nature', quantity: 4, unit: 'piece', aliases: ['yogourts', 'yaourts'] },
		],
		names: {
			fresh: `
				abondance
				Babybel
				beaufort
				beurre allégé
				beurre salé
				billes de mozzarella
				blancs d’œufs en bouteille
				bleu d’Auvergne
				boursin
				brillat-savarin
				bûche de chèvre
				burrata
				cabécou
				cancoillotte
				cantal
				Caprice des Dieux
				chantilly en bombe
				chaource
				chèvre frais
				copeaux de parmesan
				cottage cheese
				coulommiers
				crème allégée
				crème brûlée
				crème caramel
				crème dessert chocolat
				crème entière liquide
				crème fleurette
				crème fraîche épaisse
				crèmes à la vanille
				crottins de chèvre
				Danette
				edam
				emmental râpé
				époisses
				flan
				fondue savoyarde
				fontina
				fourme d’Ambert
				fromage
				fromage à raclette en tranches
				fromage ail et fines herbes
				fromage aux herbes
				fromage fondu
				fromage frais à tartiner
				gorgonzola
				gouda
				grana padano
				gros œufs
				halloumi
				havarti
				kéfir
				Kiri
				laguiole
				lait fermenté
				lait frais
				lait ribot
				langres
				leerdammer
				liégeois
				livarot
				maasdam
				manchego
				maroilles
				mont d’or
				morbier
				mousse au chocolat
				mozzarella râpée
				munster
				neufchâtel
				œufs bio
				œufs de caille
				œufs plein air
				ossau-iraty
				panna cotta
				parmesan râpé
				pecorino
				Philadelphia
				plaquette de beurre
				pont-l’évêque
				provolone
				riz au lait
				rocamadour
				saint-marcellin
				saint-nectaire
				salers
				scamorza
				semoule au lait
				St Môret
				stracciatella
				tiramisu
				tomme de brebis
				tomme de Savoie
				Vache qui rit
				yaourt grec
				yaourts à boire
				yaourts à la grecque
				yaourts à la vanille
				yaourts au soja
				yaourts brassés
			`,
			dry: `
				boisson à l’avoine
				crème d’avoine
				crème de soja
				lait concentré non sucré
				lait concentré sucré
				lait de chèvre
				lait de noisette
				lait de riz
				lait en poudre
				lait infantile
				lait sans lactose
			`,
		},
		examples: {
			fresh: `
				Actimel
				Activia
				Activia pruneaux
				Alpro
				Apérivrais
				bac de crème glacée à la vanille fraîche
				beurre aux cristaux de sel
				beurre d’escargot
				beurre Président
				blancs d’oeufs
				Boursin ail et fines herbes
				Bridélice
				camembert au lait cru
				Carré Frais
				Chaussée aux Moines
				Cœur de Lion
				crème dessert caramel
				crème liquide 30%
				crottin de Chavignol
				Danette chocolat
				Danettes vanille
				Danone
				Elle & Vire
				Entremont
				Etorki
				feta AOP
				flan aux oeufs
				flan vanille nappé caramel
				Flanby
				fromage à burger
				fromage à raclette
				fromage à tartiflette
				fromage blanc 0%
				fromage de brebis au piment
				Galbani
				île flottante
				jaunes d’oeufs
				La Laitière
				La Vache qui rit
				Les 2 Vaches
				liégeois au café
				Lurpak
				Mamie Nova
				margarine St Hubert
				Michel et Augustin
				mousse au citron
				mozza
				mozzarella di bufala
				œufs à la coque
				oeufs durs
				Oikos
				parmesan en copeaux
				Parole d’éleveurs
				Perle de Lait
				Petits Filous
				Planta Fin
				Président Camembert
				Primevère
				raclette au poivre
				sachet de râpé
				Saint Agur
				Saint Hubert
				Saint Môret
				Salakis
				skyr vanille
				Soignon
				Tartare
				toastinettes
				Yakult
				yaourt à boire fraise
				yaourt citron
				Yop
				Yoplait
			`,
			dry: `
				Bjorg boisson végétale
				boisson soja vanille
				boisson végétale
				Candia
				Gallia
				Guigoz
				Lactel
				lait 1er âge
				lait 2ème âge
				lait de croissance
				lait UHT entier
				Nido
				Oatly
				Sojasun boisson
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Baguette', quantity: 1, unit: 'piece' },
			{ name: 'Biscottes', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{ name: 'Brioche', quantity: 1, unit: 'piece' },
			{ name: 'Cacao en poudre', quantity: 250, unit: 'g', container: 'box', state: 'dry' },
			{ name: 'Croissants', quantity: 4, unit: 'piece' },
			{
				name: 'Eau de fleur d’oranger',
				quantity: 100,
				unit: 'mL',
				container: 'bottle',
				state: 'dry',
				aliases: ['fleur d’oranger', 'arôme fleur d’oranger'],
			},
			{ name: 'Farine', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Farine complète', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Levure boulangère', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{ name: 'Levure chimique', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{ name: 'Maïzena', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['fécule de maïs'] },
			{ name: 'Muffins anglais', quantity: 4, unit: 'piece' },
			{
				name: 'Noix de coco râpée',
				quantity: 125,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['noix de coco en poudre', 'coco râpée'],
			},
			{ name: 'Pain', quantity: 1, unit: 'piece' },
			{ name: 'Pain complet', quantity: 1, unit: 'piece' },
			{ name: 'Pain de campagne', quantity: 1, unit: 'piece' },
			{ name: 'Pain de mie', quantity: 1, unit: 'piece' },
			{ name: 'Pains à burger', quantity: 4, unit: 'piece', aliases: ['buns'] },
			{ name: 'Pains au chocolat', quantity: 4, unit: 'piece', aliases: ['chocolatines'] },
			{ name: 'Pains au lait', quantity: 10, unit: 'piece' },
			{ name: 'Pains pita', quantity: 6, unit: 'piece' },
			{ name: 'Poudre d’amandes', quantity: 125, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Sucre en morceaux', quantity: 1000, unit: 'g', container: 'box', state: 'dry' },
			{ name: 'Sucre en poudre', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['sucre'] },
			{ name: 'Sucre glace', quantity: 200, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Sucre roux',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['cassonade', 'sucre cassonade'],
			},
			{ name: 'Sucre vanillé', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{ name: 'Tortillas', quantity: 8, unit: 'piece', aliases: ['wraps', 'galettes de blé'] },
		],
		names: {
			fresh: `
				babka
				bagels
				baguette tradition
				brioche tranchée
				brioches au chocolat
				chaussons aux pommes
				chouquettes
				ciabatta
				focaccia
				fougasse
				kouglof
				pain au levain
				pain aux céréales
				pain aux noix
				pain burger
				pain de mie complet
				pain de mie sans croûte
				pain de seigle
				pain naan
				pain polaire
				pain sans gluten
				pain surprise
				pains à hamburger
				pains à hot-dog
				pains aux raisins
				pandoro
				panettone
				petits pains
				préfou
				stollen
				viennoiseries
			`,
			dry: `
				agar-agar
				amandes effilées
				arôme amande amère
				biscottes complètes
				cacao en poudre non sucré
				colorant alimentaire
				cracottes
				croûtons
				décors pour gâteaux
				édulcorant
				extrait de vanille
				farine à pain
				farine de blé
				farine de châtaigne
				farine de maïs
				farine de pois chiche
				farine de riz
				farine de sarrasin
				farine de seigle
				farine sans gluten
				farine T45
				farine T55
				fécule de pomme de terre
				gélatine en feuilles
				gomme de xanthane
				gousse de vanille
				levain
				levure boulangère sèche
				levure de boulanger
				noisettes en poudre
				pain azyme
				pain grillé
				pain précuit
				pains suédois
				poudre à lever
				pralin
				préparation pour crêpes
				préparation pour gâteau
				sachet de levure
				sucre de canne
				sucre gélifiant
				sucre perlé
				sucre semoule
				tartines craquantes
				vergeoise
				vermicelles en chocolat
			`,
		},
		examples: {
			fresh: `
				brioche Pasquier
				buns briochés
				croissants au beurre
				Doowap
				gâche
				galettes à wraps
				Harrys
				Jacquet
				La Boulangère
				mini tortillas
				navettes briochées
				pain de campagne tranché
				pain naan à l’ail
				Pasquier
				pavé rustique
				Pitch
				tortillas de blé
				tresse briochée
			`,
			frozen: `
				demi baguette surgelée
			`,
			dry: `
				Alsa
				Béghin Say
				Daddy
				farine à pizza
				farine de blé T55
				feuilles de gélatine
				Francine
				Heudebert
				Krisprolls
				Maïzena fleur de maïs
				nappage chocolat
				pâte à sucre
				Pelletier
				pétales de fleurs en sucre
				préparation pour fondant
				sachets de levure Alsa
				Vahiné
				Wasa
			`,
		},
	},
	meals: {
		usual: [
			{
				name: 'Calamars à la romaine',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['beignets de calamars'],
			},
			{ name: 'Cheeseburgers', quantity: 2, unit: 'piece' },
			{ name: 'Cordons bleus', quantity: 2, unit: 'piece' },
			{ name: 'Falafels', quantity: 200, unit: 'g' },
			{ name: 'Lasagnes', quantity: 500, unit: 'g' },
			{ name: 'Nems', quantity: 4, unit: 'piece' },
			{ name: 'Nuggets de poulet', quantity: 200, unit: 'g' },
			{ name: 'Pâte à pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pâte brisée', quantity: 1, unit: 'piece' },
			{ name: 'Pâte feuilletée', quantity: 1, unit: 'piece' },
			{ name: 'Pâte sablée', quantity: 1, unit: 'piece' },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza surgelée', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Plat préparé', quantity: 1, unit: 'piece' },
			{ name: 'Plat préparé surgelé', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Poisson pané', quantity: 4, unit: 'piece', state: 'frozen' },
			{ name: 'Quiche', quantity: 1, unit: 'piece' },
			{ name: 'Sandwich', quantity: 1, unit: 'piece' },
			{
				name: 'Soupe en brique',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['velouté', 'bisque de homard'],
			},
			{ name: 'Soupe fraîche', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['soupe'] },
			{ name: 'Taboulé', quantity: 500, unit: 'g' },
			{ name: 'Tofu', quantity: 250, unit: 'g' },
		],
		names: {
			fresh: `
				accras
				aligot
				blanquette de veau cuisinée
				blinis
				bœuf bourguignon cuisiné
				brandade de morue
				canapés
				carottes râpées assaisonnées
				céleri rémoulade
				chili con carne
				coleslaw
				couscous préparé
				crêpes
				croque-monsieur
				escalopes panées
				feuilles de brick
				feuilletés apéritifs
				friands
				galettes de légumes
				galettes de sarrasin
				garbure
				gaspacho
				gougères
				gratin dauphinois
				gratin de chou-fleur
				gyoza aux crevettes
				gyozas
				hachis parmentier
				ktipiti
				lasagnes bolognaise
				moussaka
				pad thaï
				paella
				pain bagnat
				pain de viande
				pâte à tarte
				pâte filo
				pinsa
				pizza 4 fromages
				pizza margherita
				plat cuisiné
				poule au pot
				poulet basquaise
				quenelles
				quiche lorraine
				riz cantonais
				rouleaux de printemps
				salade composée
				salade de pâtes
				salade de riz
				salade piémontaise
				samoussas
				saucisses végétales
				seitan
				soupe à l’oignon
				soupe de légumes
				soupe de poisson
				steaks végétaux
				sushis
				tapas
				tarte au thon
				tarte aux poireaux
				tartiflette
				tempeh
				tielle sétoise
				tofu fumé
				tourte
				velouté de champignons
				velouté de potiron
				wrap au poulet
			`,
			frozen: `
				bâtonnets de poisson pané
			`,
		},
		examples: {
			fresh: `
				accras de morue
				arancini
				betteraves vinaigrette
				bibimbap
				blanquette de veau
				bo bun
				boeuf bourguignon
				Bonduelle salade composée
				börek
				bouchées vapeur aux crevettes
				boulettes de boeuf à la tomate
				boulettes de lentilles
				boulettes de poulet
				boulettes de viande
				boulettes végétales
				brandade
				bricks au thon
				bruschetta
				burritos
				butter chicken
				cake aux olives
				cake jambon olives
				cake salé
				cake thon tomate
				california rolls
				calzone
				canard laqué
				carbonade flamande
				cassoulet maison
				champignons farcis
				chili sin carne
				chou farci
				choucroute garnie
				clafoutis de courgettes
				club sandwich
				colombo de porc
				colombo de poulet
				concombre à la crème
				cordons bleus Père Dodu
				courgettes farcies
				couscous royal
				crème de potiron
				crêpes salées
				croissant au jambon
				croque madame
				croquettes de pommes de terre maison
				curry de légumes
				curry de pois chiches
				curry de poulet
				dahl
				dahl de lentilles
				daube provençale
				Daunat
				dim sum
				écrasé de pommes de terre
				empanadas
				enchiladas
				endives au jambon
				escalope milanaise
				fajitas
				fajitas au poulet
				feuilleté au fromage
				flammekueche
				flan de légumes
				focaccia garnie
				friand à la viande
				frittata
				galette complète
				galettes de sarrasin garnies
				gaspacho andalou
				gnocchis à la sauce tomate
				gratin d’endives au jambon
				gratin de brocolis
				gratin de courgettes
				gratin de légumes
				gratin de pâtes
				gratin de poireaux
				gratin de poisson
				hamburger maison
				hot dog
				jambalaya
				kebab
				keftas
				lasagnes à la bolognaise
				lasagnes saumon épinards
				lasagnes végétariennes
				macédoine mayonnaise
				makis saumon
				Marie
				mini-pizzas
				moules marinières
				museau vinaigrette
				navarin d’agneau
				nems au porc
				nuggets végétariens
				omelette aux champignons
				onigiri
				panini jambon fromage
				parmentier de canard
				pastilla au poulet
				pâte à crêpes maison
				pâte à gaufres
				pâtes à la carbonara
				pâtes au pesto maison
				petit salé aux lentilles
				petits fours salés
				pho
				piperade
				pissaladière
				pizza au chorizo
				pizza reine
				pizza Sodebo
				poivrons farcis
				poke bowl
				porc au caramel
				pot-au-feu
				potage de légumes
				potée aux choux
				poulet au curry
				poulet coco
				poulet mafé
				poulet tikka masala
				poulet yassa
				purée de brocoli
				purée de carottes
				purée de céleri
				purée de patates douces
				purée maison
				quesadillas
				quiche au saumon
				quiche sans pâte
				ratatouille maison
				ravioles à la crème
				raviolis chinois
				reste de blanquette
				reste de chili
				reste de couscous
				reste de gratin
				reste de pâtes
				reste de pizza
				reste de poulet rôti
				reste de purée
				reste de quiche
				reste de ratatouille
				reste de riz
				reste de rôti
				reste de soupe
				restes d’hier
				rillettes de thon maison
				risotto au parmesan
				risotto aux champignons
				riz sauté au poulet
				riz sauté aux légumes
				rougail saucisse
				rouleau de pâte Herta
				salade César
				salade coleslaw
				salade de lentilles
				salade de pommes de terre
				salade de quinoa
				salade grecque
				salade niçoise
				samoussas au boeuf
				sandwich poulet crudités
				shawarma
				Sodebo
				soufflé au fromage
				soupe chorba
				soupe de lentilles corail
				soupe de poireaux pommes de terre
				soupe de poisson maison
				soupe de potiron
				soupe de tomates maison
				soupe minestrone
				soupe miso
				spaghetti bolognaise
				spanakopita
				steak végétal
				taboulé libanais
				tacos
				tajine
				tajine d’agneau aux pruneaux
				tajine de poulet
				tarte à l’oignon
				tarte à la tomate
				tarte aux courgettes
				tarte chèvre épinards
				tarte flambée
				tarte tomate moutarde
				tartiflette maison
				terrine de légumes
				tian de légumes
				tomates farcies
				tortilla de pommes de terre
				tourte à la viande
				velouté d’asperges
				velouté de butternut
				velouté de châtaignes
				velouté de courgettes
				verrines apéritives
				wok de légumes
				wrap au thon
				yakitoris
			`,
			frozen: `
				bâtonnets de poisson
				bâtonnets Findus
			`,
			dry: `
				Blédichef
				Blédina
				Bolino
				kit fajitas
				kit sushi
				kit tacos
				Knorr soupe
				Liebig
				Mousline
				Royco
				soupe instantanée
				soupe Liebig
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Blé', quantity: 500, unit: 'g', container: 'packet', aliases: ['ebly'] },
			{ name: 'Boulgour', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Coquillettes', quantity: 500, unit: 'g', container: 'packet', aliases: ['pâtes'] },
			{ name: 'Couscous', quantity: 500, unit: 'g', container: 'packet', aliases: ['semoule'] },
			{ name: 'Crozets', quantity: 400, unit: 'g', container: 'packet' },
			{ name: 'Farfalle', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Feuilles de lasagnes', quantity: 500, unit: 'g', container: 'packet', aliases: ['plaques de lasagnes'] },
			{ name: 'Flocons d’avoine', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Frites surgelées', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Fusilli', quantity: 500, unit: 'g', container: 'packet', aliases: ['torsades', 'torti'] },
			{ name: 'Gnocchis', quantity: 500, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Haricots blancs secs', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Lentilles blondes', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Lentilles corail', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Lentilles vertes', quantity: 500, unit: 'g', container: 'packet', aliases: ['lentilles'] },
			{ name: 'Macaronis', quantity: 500, unit: 'g', container: 'packet', aliases: ['pâtes'] },
			{ name: 'Nouilles chinoises', quantity: 250, unit: 'g', container: 'packet', aliases: ['nouilles'] },
			{ name: 'Orecchiette', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pâtes', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet', aliases: ['pâtes'] },
			{ name: 'Pois cassés', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pois chiches secs', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Polenta', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pommes dauphines', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Pommes duchesse', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Pommes noisettes', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen' },
			{
				name: 'Pommes rissolées',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['pommes de terre rissolées'],
			},
			{ name: 'Purée en flocons', quantity: 500, unit: 'g', container: 'packet', aliases: ['mousseline'] },
			{ name: 'Quinoa', quantity: 500, unit: 'g', container: 'packet', aliases: ['kinoa'] },
			{ name: 'Raviolis frais', quantity: 250, unit: 'g', container: 'packet', state: 'fresh', aliases: ['ravioles'] },
			{ name: 'Riz', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Riz basmati', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Riz complet', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Riz rond', quantity: 500, unit: 'g', container: 'packet', aliases: ['risotto', 'riz arborio'] },
			{ name: 'Rösti', quantity: 600, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Spaghettis', quantity: 500, unit: 'g', container: 'packet', aliases: ['pâtes'] },
			{ name: 'Tagliatelles', quantity: 500, unit: 'g', container: 'packet', aliases: ['pâtes'] },
			{ name: 'Tapioca', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Vermicelles', quantity: 250, unit: 'g', container: 'packet', aliases: ['cheveux d’ange'] },
		],
		names: {
			fresh: `
				gnocchis à poêler
				ravioles du Dauphiné
				tagliatelles fraîches
			`,
			frozen: `
				frites au four
				galettes de pommes de terre
				pommes de terre rissolées surgelées
				potatoes
				purée surgelée
			`,
			dry: `
				amarante
				azukis
				blé précuit
				cannelloni secs
				cannellonis
				conchiglie
				coudes rayés
				épeautre
				fettuccine
				feuilles de riz
				fèves sèches
				flageolets secs
				fonio
				gansettes
				graine de couscous
				haricots cornille
				haricots mungo
				haricots rouges secs
				kasha
				linguine
				mélange de céréales
				mélange de riz
				millet
				nouilles aux œufs
				nouilles de riz
				nouilles en gobelet
				nouilles soba
				nouilles udon
				orge perlé
				pappardelle
				pâtes à potage
				pâtes complètes
				pâtes sans gluten
				petit épeautre
				purée Mousline
				ramen
				rigatoni
				riz à risotto
				riz à sushi
				riz étuvé
				riz long grain
				riz micro-ondable
				riz sauvage
				riz thaï
				sarrasin
				semoule fine
				serpentini
				shirataki de konjac
				soja texturé
				son d’avoine
				spätzle
				tortellini
				vermicelles de riz
			`,
		},
		examples: {
			fresh: `
				Giovanni Rana
				pâtes fraîches farcies
				raviolis frais ricotta épinards
			`,
			frozen: `
				frites McCain
				pommes de terre sautées surgelées
			`,
			dry: `
				alphabet
				Barilla
				Barilla n°5
				Ben’s Original
				boulgour quinoa
				capellini
				cocos de Paimpol
				De Cecco
				flocons d’épeautre
				flocons de purée
				flocons de sarrasin
				fregola
				Garofalo
				haricots tarbais
				langues d’oiseaux
				légumineuses
				lentilles beluga
				lentilles vertes du Puy
				Lustucru
				mélange de céréales
				Panzani
				pâtes aux oeufs
				perles du Japon
				protéines de soja texturées
				quinoa rouge
				Riso Gallo
				Rivoire & Carret
				riz Ben’s
				riz gluant
				riz rond pour riz au lait
				Rummo
				sachet de riz cuisson rapide
				semoule couscous moyenne
				semoule de maïs
				spaghettis complets
				Taureau Ailé
				Tipiak
				torsades 3 couleurs
				tortellonis
				Uncle Ben’s
			`,
		},
	},
	canned: {
		usual: [
			{ name: 'Anchois', quantity: 100, unit: 'g', container: 'box' },
			{ name: 'Asperges en conserve', quantity: 1, unit: 'piece', container: 'jar' },
			{ name: 'Carottes en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Cassoulet', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Champignons en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Cœurs d’artichauts', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Cœurs de palmier', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Concentré de tomate', quantity: 140, unit: 'g', container: 'box' },
			{ name: 'Coulis de tomate', quantity: 500, unit: 'g', container: 'carton' },
			{ name: 'Flageolets', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Fonds d’artichauts', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Haricots blancs en conserve',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['haricots blancs'],
			},
			{ name: 'Haricots rouges', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Haricots verts en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Lentilles en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Macédoine de légumes', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Maïs', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Maquereaux en conserve',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['maquereaux à la moutarde', 'maquereaux à la tomate'],
			},
			{ name: 'Petits pois carottes', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Petits pois en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Pois chiches', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Raviolis en conserve', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Salsifis', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Sardines en conserve', quantity: 1, unit: 'piece', container: 'box', aliases: ['sardines'] },
			{ name: 'Thon en conserve', quantity: 1, unit: 'piece', container: 'box', aliases: ['thon', 'thon au naturel'] },
			{ name: 'Tomates concassées', quantity: 1, unit: 'piece', container: 'box', aliases: ['pulpe de tomates'] },
			{ name: 'Tomates pelées', quantity: 1, unit: 'piece', container: 'box', aliases: ['tomates au jus'] },
		],
		names: {
			dry: `
				anchois à l’huile
				asperges en bocal
				betteraves en bocal
				boîte de tomates
				champignons en boîte
				châtaignes d’eau
				choucroute en bocal
				choucroute garnie en boîte
				cœurs d’artichaut en boîte
				confit de canard en conserve
				corned-beef
				crabe en boîte
				feuilles de vigne
				flageolets en conserve
				foie de morue
				germes de soja en bocal
				haricots blancs à la tomate
				haricots rouges en boîte
				lentilles cuisinées
				macédoine en conserve
				maïs doux
				maquereaux au vin blanc
				marrons en bocal
				marrons entiers
				miettes de thon
				moules à l’escabèche
				passata
				pâté de foie en conserve
				petits pois en boîte
				petits pots bébé
				pois chiches en boîte
				poivrons grillés en bocal
				pousses de bambou
				purée de tomate
				quenelles en conserve
				ratatouille en boîte
				raviolis en boîte
				rillettes de saumon
				rillettes de thon
				salsifis en conserve
				sardines à l’huile
				sardines à la tomate
				saucisses lentilles en boîte
				saumon en boîte
				thon à l’huile
				thon en boîte
				tripes à la mode de Caen
				velouté de tomates en brique
			`,
		},
		examples: {
			dry: `
				antipasti
				Cassegrain
				cassoulet en boîte
				champignons de Paris en boîte
				confit de canard en boîte
				Connétable
				D’aucy
				feuilles de vigne farcies
				filet de maquereau à la moutarde
				fond d’artichaut en conserve
				haricots verts en bocal
				Hénaff
				mogettes en bocal
				moules en boîte
				Mutti
				olives farcies en conserve
				Petit Navire
				quenelles sauce Nantua
				raviolis Panzani
				Raynal et Roquelaure
				sardines à l’huile d’olive
				saucisses lentilles en conserve
				Saupiquet
				soupe de poisson en bocal
				thon à la catalane
				William Saurin
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Ail en poudre', quantity: 75, unit: 'g', container: 'jar', aliases: ['ail semoule'] },
			{ name: 'Aneth', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Badiane', quantity: 50, unit: 'g', container: 'jar', aliases: ['anis étoilé'] },
			{ name: 'Basilic', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Bicarbonate alimentaire', quantity: 250, unit: 'g', container: 'packet', aliases: ['bicarbonate'] },
			{
				name: 'Bouillon en cubes',
				quantity: 8,
				unit: 'piece',
				aliases: ['kub', 'bouillon de légumes', 'bouillon de volaille', 'bouillon de poulet'],
			},
			{ name: 'Cannelle', quantity: 75, unit: 'g', container: 'jar', aliases: ['bâtons de cannelle'] },
			{ name: 'Câpres', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Chapelure', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Ciboulette', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Citronnelle', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Clous de girofle', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Coriandre', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Cornichons', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Cumin', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Curcuma', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Curry', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Échalotes séchées', quantity: 75, unit: 'g', container: 'jar', aliases: ['échalotes lyophilisées'] },
			{ name: 'Estragon', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Fleur de sel', quantity: 125, unit: 'g', container: 'jar' },
			{ name: 'Fond de veau', quantity: 110, unit: 'g', container: 'box' },
			{ name: 'Fond de volaille', quantity: 110, unit: 'g', container: 'box' },
			{ name: 'Gingembre', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Graines de fenouil', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Gros sel', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Harissa', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Herbes de Provence', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Huile d’olive', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Huile de colza', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Huile de sésame', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Huile de tournesol', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['huile'] },
			{ name: 'Jus de citron', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Ketchup', quantity: 450, unit: 'g', container: 'bottle' },
			{ name: 'Laurier', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Mayonnaise', quantity: 450, unit: 'g', container: 'jar' },
			{ name: 'Menthe', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Moutarde', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Muscade', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Oignons séchés', quantity: 75, unit: 'g', container: 'jar', aliases: ['oignons lyophilisés'] },
			{ name: 'Origan', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Paprika', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Persil', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Persillade', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar' },
			{ name: 'Piment', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Poivre', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Quatre-épices', quantity: 75, unit: 'g', container: 'jar', aliases: ['4 épices'] },
			{ name: 'Romarin', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Sauce', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Sauce bolognaise', quantity: 400, unit: 'g', container: 'jar' },
			{ name: 'Sauce soja', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Sauce tomate', quantity: 400, unit: 'g', container: 'jar' },
			{ name: 'Sel', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Thym', quantity: 75, unit: 'g', container: 'jar' },
			{ name: 'Tomates séchées', quantity: 200, unit: 'g', container: 'jar' },
			{
				name: 'Vinaigre balsamique',
				quantity: 500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['crème de vinaigre balsamique'],
			},
			{ name: 'Vinaigre blanc', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Vinaigre de cidre', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Vinaigre de vin', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['vinaigre'] },
			{ name: 'Vinaigrette', quantity: 500, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				basilic frais
				coriandre fraîche
				curcuma frais
				gingembre frais
				menthe fraîche
				persil plat
			`,
			frozen: `
				persil surgelé
			`,
			dry: `
				achards de légumes
				aïoli
				baies roses
				béchamel
				bouillon cube
				bouillon de bœuf
				bouquet garni
				cannelle en poudre
				cardamome
				cerfeuil
				chutney
				cinq parfums
				citrons confits
				colombo
				confit d’oignons
				confit de figues
				coriandre moulue
				court-bouillon
				crème de balsamique
				cubes de bouillon de volaille
				curry en poudre
				épices à couscous
				épices à tajine
				épices barbecue
				fenugrec
				feuilles de laurier
				fines herbes
				fumet de poisson
				garam masala
				genièvre
				gingembre mariné
				gingembre moulu
				gomasio
				graines de coriandre
				graines de cumin
				graines de moutarde
				huile d’arachide
				huile de coco
				huile de friture
				huile de noix
				huile de pépins de raisin
				huile pimentée
				levure maltée
				Maggi arôme
				marjolaine
				mélange d’épices
				mélange mexicain
				moutarde à l’ancienne
				moutarde de Dijon
				muscade moulue
				noix de muscade
				oignon en poudre
				oignons frits
				paprika fumé
				pâte de curry
				pâte de curry vert
				pâte de piment
				pâte miso
				pesto rosso
				petits oignons au vinaigre
				pickles
				piment d’Espelette
				piment de Cayenne
				piment en poudre
				piments au vinaigre
				poivre blanc
				poivre de Sichuan
				poivre en grains
				poivre noir moulu
				raifort
				ras el hanout
				rouille
				safran
				sauce aigre-douce
				sauce algérienne
				sauce arrabbiata
				sauce au poivre
				sauce barbecue
				sauce béarnaise
				sauce blanche
				sauce burger
				sauce carbonara
				sauce cocktail
				sauce d’huître
				sauce hoisin
				sauce hollandaise
				sauce nuoc-mâm
				sauce piquante
				sauce salade
				sauce samouraï
				sauce soja sucrée
				sauce sriracha
				sauce sweet chili
				sauce tartare
				sauce teriyaki
				sauce tomate au basilic
				sauce tomate en boîte
				sauge
				sel de Guérande
				sel fin
				sumac
				Tabasco
				tahini
				vin de cuisine
				vinaigre de framboise
				vinaigre de riz
				vinaigre de xérès
				wasabi
				zaatar
			`,
		},
		examples: {
			fresh: `
				béchamel maison
				bouillon de poule maison
				brins de menthe
				vinaigrette maison
			`,
			dry: `
				Amora
				Ariaké
				Aromat
				Bénédicta
				bouillon cube de boeuf
				Bouillon Kub
				cannelle en bâtons
				chutney de mangue
				ciboulette Ducros
				colombo en poudre
				compotée d’oignons
				confit de mangues
				cornichons aigres doux
				Ducros
				épices à tacos
				épices pour poulet rôti
				épices tex mex
				fond de veau dégraissé
				gros sel de Guérande
				Heinz
				Heinz Ketchup
				Hellmann’s
				huile de lin
				huile de sésame grillé
				Isio 4
				ketchup Heinz
				Kikkoman
				Kub or
				La Baleine
				Lea & Perrins
				Lesieur
				livèche
				Lou Pérac
				macis
				Maggi
				Maille
				Maille à l’ancienne
				mayo
				mayonnaise à la moutarde
				mélange 5 baies
				mélange à pain d’épices
				moutarde au miel
				nigelle
				oignon déshydraté
				oignons grelots au vinaigre
				piment oiseau
				poivre du moulin
				Puget
				sarriette
				sauce arrabiata
				sauce au roquefort
				sauce aux champignons
				sauce béchamel
				sauce blanche kebab
				sauce caesar
				sauce chimichurri
				sauce gravy
				sauce gribiche
				sauce huître
				sauce napolitaine
				sauce pesto
				sauce tomate basilic
				sauce yakitori
				Savora
				sel au céleri
				sel fumé
				sriracha
				Sriracha Huy Fong
				thym laurier
				tomates séchées à l’huile
				Viandox
				vin blanc de cuisine
				vinaigrette balsamique
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Abricots au sirop', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Ananas en conserve',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['ananas en tranches', 'ananas en morceaux'],
			},
			{ name: 'Barres de céréales', quantity: 6, unit: 'piece' },
			{ name: 'Biscuits', quantity: 1, unit: 'piece', container: 'packet', aliases: ['gâteaux', 'madeleines'] },
			{ name: 'Bonbons', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Céréales', quantity: 450, unit: 'g', container: 'packet', aliases: ['muesli', 'granola'] },
			{ name: 'Chocolat au lait', quantity: 200, unit: 'g' },
			{ name: 'Chocolat blanc', quantity: 200, unit: 'g' },
			{ name: 'Chocolat noir', quantity: 200, unit: 'g', aliases: ['chocolat'] },
			{ name: 'Chocolat pâtissier', quantity: 200, unit: 'g' },
			{ name: 'Cocktail de fruits au sirop', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Compote', quantity: 500, unit: 'g', container: 'jar' },
			{ name: 'Confiture', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Crème de marrons', quantity: 250, unit: 'g', container: 'jar' },
			{ name: 'Gaufres', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Gingembre confit', quantity: 100, unit: 'g', container: 'packet' },
			{ name: 'Glace', quantity: 1000, unit: 'mL', container: 'box', state: 'frozen', aliases: ['sorbet'] },
			{ name: 'Miel', quantity: 250, unit: 'g', container: 'jar' },
			{ name: 'Pâte à tartiner', quantity: 350, unit: 'g', container: 'jar', aliases: ['nutella'] },
			{ name: 'Pêches au sirop', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Poires au sirop', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Salade de fruits', quantity: 500, unit: 'g', state: 'fresh' },
			{ name: 'Sirop d’agave', quantity: 250, unit: 'mL', container: 'bottle' },
			{ name: 'Sirop d’érable', quantity: 250, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				bûche de Noël
				éclairs au chocolat
				flan pâtissier
				fraisier
				galette des rois
				macarons
				millefeuille
				paris-brest
				profiteroles
				saint-honoré
				tarte au citron
				tarte aux abricots
				tarte aux pommes
				tartelettes au citron
				tartelettes aux fruits
				trianon
				tropézienne
			`,
			frozen: `
				bâtonnets glacés
				bûche glacée
				cônes glacés
				esquimaux
				glace à la vanille
				pot de glace chocolat
				sorbet citron
			`,
			dry: `
				ananas au sirop
				ananas en boîte
				baklava
				barres chocolatées
				beurre de cacahuète
				biscuits à la cuillère
				biscuits au chocolat
				BN
				boudoirs
				brownie
				cake aux fruits
				calendrier de l’avent
				calissons
				canistrellis
				cannelés
				Carambar
				caramel au beurre salé
				caramels
				céréales au chocolat
				céréales au miel
				cerises au sirop
				chewing-gums
				Chocapic
				chocolat noisettes
				chocolats assortis
				compote de pommes
				compote sans sucres ajoutés
				compotes en gourde
				confiture d’abricot
				confiture de fraises
				cookies
				cookies aux pépites de chocolat
				corn flakes
				cornes de gazelle
				cornflakes
				décorations en sucre
				donuts
				dragées
				financiers
				galettes bretonnes
				gâteau au chocolat
				gâteau au yaourt
				gaufrettes
				gelée de coings
				gelée de groseille
				guimauves
				halva
				Kinder Bueno
				langues de chat
				litchis au sirop
				loukoums
				mangue au sirop
				marmelade d’orange
				marrons glacés
				meringues
				miel liquide
				muffins au chocolat
				nonnettes
				nougat
				Oreo
				pain d’épices
				palets bretons
				papillotes
				pastilles à la menthe
				pâte d’amande
				pâtes de fruits
				pépites de chocolat
				pétales de maïs
				petits beurre
				pralines
				Prince
				purée d’amande
				purée de pommes
				quatre-quarts
				réglisse
				riz soufflé
				rochers au chocolat
				sablés
				spéculoos
				stévia
				sucettes
				truffes au chocolat
				tuiles aux amandes
			`,
		},
		examples: {
			fresh: `
				beignets aux pommes
				charlotte aux fraises
				choux à la crème
				clafoutis aux cerises
				crêpes au sucre
				crumble aux pommes
				tarte au citron meringuée
				tarte aux fraises
				tarte tatin
			`,
			frozen: `
				bac de glace chocolat
				Ben & Jerry’s
				Calippo
				Cornetto
				glace à la fraise
				glace vanille
				Häagen-Dazs
				Magnum
				Magnum amandes
				pot de Häagen-Dazs
			`,
			dry: `
				After Eight
				ananas en tranches au sirop
				Andros compote
				Andros pomme fraise
				ballotin de chocolats
				Barquettes LU
				barres de céréales Grany
				barres de chocolat
				Belvita
				Benco
				biscuits au beurre
				BN fraise
				Bonne Maman
				boules pralinées
				Bounty
				brookies
				Brossard
				brownie aux noix
				cake au citron
				cake aux fruits confits
				cake marbré
				Celebrations
				céréales Chocapic
				Cheerios
				choc. noir
				choc. pâtissier
				chocolat au lait noisettes
				chocolat noir pâtissier
				Chupa Chups
				cigarettes russes
				Coco Pops
				compote pomme banane
				cookies maison
				Côte d’Or
				Cruesli
				Digestive
				Dragibus
				far breton
				Ferrero Rocher
				Figolu
				Finger
				fondant au chocolat
				Frosties
				Fruittella
				gaufres liégeoises
				génoises
				Gerblé
				gourdes de compote
				Haribo
				Hollywood chewing-gum
				Jordans
				Kellogg’s
				Kinder
				Kinder Maxi
				Kinder Surprise
				KitKat
				Knoppers
				kouign amann
				Krema
				Lindor
				Lindt
				Lion céréales
				Lotus Speculoos
				M&M’s
				Malabar
				Maltesers
				marmelade
				Mars
				marshmallows
				Materne
				Mentos
				Merci
				miel de lavande
				Miel Pops
				Mikado
				Milka
				Milky Way
				mini-génoises
				moelleux au chocolat
				Mon Chéri
				moulages en chocolat
				muesli aux fruits
				muffins aux myrtilles
				Napolitain
				Nature Valley
				Nestlé dessert
				œufs de Pâques
				orangettes
				Paille d’Or
				pain de sucre candi
				Pépito
				père Noël en chocolat
				Petit Écolier
				Petit LU
				petits beurre LU
				Pim’s
				Pom’potes
				Poulain
				pralinés belges
				Prince chocolat
				Prince de LU
				Quality Street
				Raffaello
				Ricola
				salade de fruits en boîte
				Savane
				Skittles
				Smarties
				Snickers
				Special K
				St Michel
				Tagada
				Têtes Brûlées
				Tic Tac
				Toblerone
				Traou Mad
				Trésor
				Trésor Kellogg’s
				Twix
				Werther’s Original
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Amandes', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Cacahuètes', quantity: 100, unit: 'g', container: 'packet' },
			{ name: 'Chips', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Crackers', quantity: 1, unit: 'piece', container: 'packet', aliases: ['biscuits apéritif'] },
			{ name: 'Houmous', quantity: 200, unit: 'g', container: 'jar', state: 'fresh' },
			{ name: 'Noisettes', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Noix', quantity: 200, unit: 'g', container: 'packet', aliases: ['cerneaux de noix'] },
			{ name: 'Noix de cajou', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Olives noires', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Olives vertes', quantity: 350, unit: 'g', container: 'jar', aliases: ['olives'] },
			{ name: 'Pop-corn', quantity: 90, unit: 'g', container: 'packet' },
			{ name: 'Tarama', quantity: 200, unit: 'g', container: 'jar', state: 'fresh' },
			{ name: 'Tortilla chips', quantity: 1, unit: 'piece', container: 'packet' },
			{
				name: 'Tuiles salées',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['tuiles barbecue', 'tuiles paprika'],
			},
		],
		names: {
			fresh: `
				caviar d’aubergine
				guacamole
				tzatziki
			`,
			dry: `
				biscuits apéritifs
				biscuits salés
				bretzels
				cacahuètes grillées salées
				chips à l’oignon
				chips au vinaigre
				chips de banane
				chips de crevettes
				chips nature
				Curly
				gâteaux apéro
				graines de chia
				graines de courge
				graines de lin
				graines de pavot
				graines de sésame
				graines de tournesol
				gressins
				lupins
				mélange apéritif
				noix de macadamia
				noix de pécan
				noix du Brésil
				olives dénoyautées
				pignons de pin
				pistaches
				popcorn
				sticks salés
				tapenade
				Tuc
				viande séchée de bœuf
			`,
		},
		examples: {
			fresh: `
				guacamole maison
			`,
			dry: `
				3D Bugles
				anchoïade
				Apérivrais crackers
				Belin
				Bénénuts
				Boursin apéritif croustillant
				Bret’s
				Cheetos
				chips Lay’s
				Chipster
				Doritos
				flûtes au fromage
				galettes à la tomate
				Lay’s
				Monster Munch
				noisettes entières
				olives farcies au poivron
				olives vertes dénoyautées
				Pringles
				Ritz
				snacks soufflés
				soufflés cacahuète
				Tyrrells
				Vico
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Bière', quantity: 6, unit: 'piece', container: 'bottle' },
			{ name: 'Café en capsules', quantity: 10, unit: 'piece', aliases: ['dosettes'] },
			{ name: 'Café en grains', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Café moulu', quantity: 250, unit: 'g', container: 'packet', aliases: ['café'] },
			{ name: 'Café soluble', quantity: 200, unit: 'g', container: 'jar', aliases: ['café instantané'] },
			{ name: 'Cappuccino', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Chocolat en poudre', quantity: 500, unit: 'g', container: 'box' },
			{ name: 'Cidre', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Eau gazeuse', quantity: 1500, unit: 'mL', container: 'bottle' },
			{ name: 'Eau plate', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['eau'] },
			{ name: 'Infusion', quantity: 1, unit: 'piece', container: 'packet', aliases: ['tisane'] },
			{ name: 'Jus d’orange', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Jus de pomme', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Jus multifruits', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Limonade', quantity: 1500, unit: 'mL', container: 'bottle' },
			{ name: 'Rhum', quantity: 700, unit: 'mL', container: 'bottle' },
			{ name: 'Sirop', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Soda', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['cola', 'coca'] },
			{ name: 'Thé', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Thé glacé', quantity: 1500, unit: 'mL', container: 'bottle' },
			{ name: 'Vin blanc', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Vin rosé', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Vin rouge', quantity: 750, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				smoothie
			`,
			frozen: `
				glaçons
			`,
			dry: `
				armagnac
				bière sans alcool
				boisson à l’aloe vera
				boisson énergisante
				boisson isotonique
				calvados
				camomille
				capsules de café
				cava
				champagne
				chicorée
				Coca zéro
				cognac
				crémant
				crème de cassis
				décaféiné
				diabolo
				dosettes de café
				eau minérale
				eau pétillante
				génépi
				gin
				ginger beer
				hydromel
				Ice Tea
				infusion verveine
				jus d’ananas
				jus de pamplemousse
				jus de raisin
				jus de tomate
				kirsch
				limoncello
				liqueur de cassis
				martini
				mojito
				nectar d’abricot
				Nesquik
				Orangina
				pastis
				piña colada
				porto
				prosecco
				punch
				rooibos
				sangria
				Schweppes
				sirop de citron
				sirop de grenadine
				sirop de menthe
				sirop de pêche
				spritz
				tequila
				thé à la menthe
				thé matcha
				thé noir
				thé vert
				tonic
				vermouth
				vodka
				whisky
			`,
		},
		examples: {
			fresh: `
				lait de poule
				smoothie mangue passion
			`,
			dry: `
				1664
				7Up
				Absolut
				Affligem
				Amaretto
				Andros jus
				apéritif anisé
				Aperol
				Bacardi
				Badoit
				Baileys
				Ballantine’s
				Banania
				Banga
				beaujolais
				bière blonde
				blanquette de Limoux
				boisson en canettes
				boisson exotique
				boisson pétillante
				boisson spiritueuse
				Bombay Sapphire
				bordeaux
				bourgogne
				bouteille de rosé
				Budweiser
				Cabernet Sauvignon
				Cacolac
				cahors
				Campari
				canettes de Fanta
				Capri-Sun
				capsules Nespresso
				Captain Morgan
				Carlsberg
				Carte Noire
				Champomy
				Chardonnay
				Chianti
				Chouffe
				cidre brut
				clairette de Die
				Clan Campbell
				Coca-Cola
				Coca-Cola Light
				cocktail sans alcool
				Cointreau
				Contrex
				Corona
				côtes-du-rhône
				Cristaline
				Desperados
				diabolo menthe
				digestif
				Dolce Gusto
				dosettes Senseo
				Elephant tisane
				Evian
				Fanta
				Fuze Tea
				gaillac
				Gatorade
				Get 27
				Gewurztraminer
				Gordon’s
				Grand Marnier
				Grand’Mère café
				graves
				Grimbergen
				Guinness
				hard seltzer
				Havana Club
				Heineken
				Hépar
				Hoegaarden
				Ice Tea pêche
				Illy
				Innocent
				Jack Daniel’s
				Jacques Vabre
				Jägermeister
				Johnnie Walker
				Joker
				jus de pomme artisanal
				kombucha gingembre citron
				Kronenbourg
				Kusmi Tea
				L’Or café
				Label 5
				Lambrusco
				Lavazza
				Leffe
				Lillet
				limonade artisanale
				Lipton
				Lipton Ice Tea
				madiran
				Malibu
				Malongo
				maté
				médoc
				Merlot
				Mogu Mogu
				Monster Energy
				muscadet
				muscat
				Nescafé
				Nespresso
				Nestea
				Oasis
				Oasis tropical
				Ovomaltine
				Pago
				panaché
				Passoã
				Pastis 51
				pastis Ricard
				Pelforth
				Pepsi
				Pepsi Max
				Peroni
				Perrier
				Perrier citron
				Picon
				Pinot grigio
				Pinot noir
				Poliakov
				Poulain Grand Arôme
				Powerade
				Pulco
				Quézac
				Ramune
				Red Bull
				rhum ambré
				Ricard
				Ricoré
				Ricqlès
				Riesling
				Rioja
				Saint James
				saint-émilion
				Salvetat
				San Pellegrino
				sancerre
				Sauvignon
				Schweppes agrumes
				Senseo
				Sirop Sport
				Smirnoff
				Sprite
				St-Yorre
				Starbucks
				Stella Artois
				Suze
				Syrah
				Tassimo
				Teisseire
				Teisseire fraise
				thé vert à la menthe
				tisane camomille
				Tropicana
				Twinings
				Vichy Célestins
				vin de pays
				vin de table
				Vittel
				Volvic
				William Peel
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Dentifrice', quantity: 1, unit: 'piece' },
			{ name: 'Éponges', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Essuie-tout', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Lessive', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Liquide vaisselle', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Papier toilette', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Sacs poubelle', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Savon', quantity: 1, unit: 'piece' },
		],
		names: {
			dry: `
				AdBlue
				adoucissant
				agenda
				agrafes
				alcool à 70°
				alèses
				allume-feu
				allumettes
				ampoule
				ampoules LED
				anti-limaces
				anti-moustique
				appareil à raclette
				après-rasage
				après-shampoing
				après-shampooing
				aspirine
				assiettes en carton
				autobronzant
				bain de bouche
				balai
				ballons de baudruche
				bandes extensibles
				barquettes aluminium
				bas de contention
				bâtons de colle
				BB crème
				biberons
				bicarbonate de soude ménager
				bloc WC
				blush
				bol
				bottes de pluie
				bougies
				bouillotte
				boules antimites
				bouquet de fleurs
				briquet
				brosse à dents
				brosse vaisselle
				brosse WC
				brume d’eau
				bûches de bois
				cadenas
				cahier
				calculatrice
				capsules de lessive
				carte mémoire
				cartouche d’imprimante
				cartouche filtrante
				ceinture
				charbon de bois
				charbon pour barbecue
				chargeur
				chaussettes
				chaussons
				chemise à rabats
				chevilles
				chiffon microfibre
				cigarettes
				cintres
				cirage
				cire à épiler
				ciseaux
				citronnier
				classeur
				clé USB
				collants
				colle
				collier antipuces
				coloration cheveux
				compléments alimentaires
				compresses
				coton-tiges
				cotons
				couches
				couches-culottes
				couette
				coupe menstruelle
				coupe-ongles
				coussinets d’allaitement
				couverts jetables
				crayons
				crème à récurer
				crème de change
				crème dépilatoire
				crème hydratante
				crème lavante
				crème pour les mains
				crème solaire
				cristaux de soude
				croquettes chat
				croquettes chien
				cubes allume-feu
				culottes
				culottes menstruelles
				cuvette
				déboucheur
				décapant four
				dégivrant
				dégraissant
				déo bombe
				déodorant
				désherbant
				désinfectant
				désodorisant
				destructeur d’odeurs
				détachant
				détartrant
				disques à démaquiller
				dissolvant
				doudou
				eau de Cologne
				eau de javel
				eau déminéralisée
				eau micellaire
				écouteurs
				effaceurs
				engrais
				entonnoir
				enveloppes
				éponges grattantes
				essence
				essuie-glaces
				éthylotest
				eye-liner
				fard à paupières
				feuilles simples
				feutres
				ficelle de cuisine
				fil dentaire
				film alimentaire
				film transparent
				filtres à café
				fleurs
				foin
				fond de teint
				gants de ménage
				gel douche
				gel hydroalcoolique
				gel intime
				gel nettoyant visage
				gel WC
				gilet
				gobelets
				gomme
				gouttes pour le nez
				graines de tomates
				graines pour oiseaux
				graines pour rongeurs
				guirlande lumineuse
				housse
				huile de massage
				huile moteur
				huiles essentielles
				ibuprofène
				imperméabilisant
				insecticide
				intercalaires
				jouet
				laisse
				lait corporel
				lait de toilette
				lait pour le corps
				lampe frontale
				laque
				lave-glace
				lavettes microfibres
				lentilles de contact
				lessive en capsules
				lessive en poudre
				lessive liquide
				lingettes
				lingettes anti-décoloration
				lingettes bébé
				liniment
				liquide de rinçage
				litière
				litière végétale
				lunettes de soleil
				magnésium
				maquillage
				marqueur
				mascara
				masque cheveux
				mastic
				mi-bas
				mouchoirs
				mouchoirs en boîte
				mouchoirs en étuis
				mousse à raser
				mousse coiffante
				moustiquaire
				multiprise
				nettoyant cuisine
				nettoyant multi-usage
				nettoyant salle de bain
				nettoyant sol
				nettoyant vitres
				nourriture pour poissons
				orchidée
				oreiller
				os à mâcher
				outils
				pailles
				pansements
				papier aluminium
				papier cadeau
				papier cuisson
				papier imprimante
				papier millimétré
				paracétamol
				parfum
				parure de lit
				pastilles de javel
				pastilles lave-vaisselle
				pastilles pour la gorge
				patchs chauffants
				pâtée pour chat
				pâtée pour chien
				peinture
				pièges à souris
				pile bouton
				piles
				pince
				pinces à linge
				piques en bois
				plantes vertes
				pochettes perforées
				poêle
				poêle antiadhésive
				polo
				pommade
				pot de fleurs
				poudre à récurer
				poudre de bébé
				préservatifs
				protections urinaires
				protège-slips
				rallonge électrique
				ramette de papier
				rasoirs
				recharge de savon
				rouge à lèvres
				ruban adhésif
				sac cabas
				sac glacière
				sac isotherme
				sac réutilisable
				sachets fraîcheur chat
				sacs aspirateur
				sacs de congélation
				sacs poubelle 30 L
				sapin de Noël
				savon liquide mains
				savon noir
				sel régénérant
				serpillière
				sérum physiologique
				serviettes de bain
				serviettes en papier
				serviettes hygiéniques
				shampoing
				shampooing
				sirop pour la toux
				slips
				solution pour lentilles
				sopalin
				sous-vêtements
				sparadrap
				spatule
				spray nasal
				stylos
				surligneurs
				tablettes lave-vaisselle
				tampons
				tapis de bain
				tapis de souris
				tee-shirt
				terreau
				test de grossesse
				tétines
				thermomètre
				timbres
				torchons
				tournevis
				trousse
				ustensiles de cuisine
				vaseline
				vernis à ongles
				verres
				vinaigre ménager
				vis
				vitamines
			`,
		},
		examples: {
			dry: `
				absorbeur d’humidité
				Advil
				agrafeuse
				aiguilles
				Air Wick
				Ajax vitres
				Albal
				Alfapac
				Ambi Pur
				aquarium
				arbre à chat
				assiettes
				attelle
				Avène
				Axe
				babyphone
				bain de bouche fluoré
				balayette
				Barbie
				baskets
				bavoirs
				Baygon
				bégonia
				Bepanthen
				béquilles
				Bic
				Biolane
				blender
				boîte Tupperware
				boîtes de conservation
				bolduc
				bonnet
				bougeoir
				bouilloire
				boules de bain
				boules de lavage
				boxers
				Briochin
				Brita
				cadre photo
				Cadum
				cafetière
				Cajoline
				caleçons
				Calgon
				Canard WC
				Canigou
				carafe
				cardigan
				Carmex
				cartable
				cartes à jouer
				cartes cadeaux
				cartes d’anniversaire
				casserole
				Catsan
				ceinture lombaire
				cendrier
				CeraVe
				chasse-taches
				chaussures
				chemise
				chrysanthème
				Clairefontaine
				clés à molette
				Clipper
				clous
				compas
				composition florale
				correcteur
				couches Huggies
				couches Pampers
				coussin
				couteaux
				couverts
				couverture
				crème purifiante
				crochets adhésifs
				croquettes pour chat
				cure-dents
				Dash
				Demak’Up
				démêlant
				dentifrice menthe
				déo
				déshydrateur
				dessous de plat
				Destop
				diffuseur de parfum
				Doliprane
				Dop
				doudoune
				drap housse
				Duracell
				eau florale
				écharpe
				Efferalgan
				égouttoir
				Elmex
				Elseve
				encens
				enduit
				Energizer
				engrais liquide
				équerre
				escabeau
				essoreur
				étendoir
				étiquettes
				Eucerin
				faitout
				faux ongles
				fer à repasser
				Fido
				figurine
				fil à coudre
				fil débroussailleuse
				film étirable
				Finish
				Fixodent
				Fluocaril
				friandises pour chat au saumon
				friteuse sans huile
				Fructis
				gamelle
				gants
				Garnier
				gel douche coco
				genouillère
				géranium
				gommage
				gomme à effacer
				gourde en inox
				griffoir
				grille-pain
				Handy Bag
				Hansaplast
				Head & Shoulders
				hochet
				horloge
				Hot Wheels
				housse de couette
				Huggies
				huile à barbe
				huile végétale pour le corps
				Hydralin
				iPhone
				jardinière
				Javel
				jean
				jeu de société
				jupe
				kit de couture
				L’Arbre Vert
				L’Oréal
				La Croix javel
				La Roche-Posay
				lacets
				lait de toilette bébé
				lampe
				lampe de poche
				Le Chat
				Le Petit Marseillais
				leggings
				Lego
				liquide vaisselle citron
				Listerine
				livre
				livre de coloriage
				lotion tonique
				Lotus
				lubrifiant
				lunettes de lecture
				magazine
				maillot de bain
				manteau
				Maped
				marteau
				masque capillaire
				masque visage
				masques FFP2
				matelas
				Maybelline
				Mercurochrome
				mines de compas
				minuteur
				Mir
				miroir
				Mixa
				mixeur
				Moltonel
				Monsavon
				mouchoirs Kleenex
				moule à gâteau
				mousse pour le bain
				Mr. Proper
				mug
				muguet
				Mustela
				Nana
				nappe
				Narta
				Nett
				Okay
				os pour chien
				Oxford cahier
				Paic
				palmier d’intérieur
				panier à linge
				pantalon
				Pantene
				papier alu
				papier de soie
				parapluie
				parka
				Parodontax
				passoire
				patchs pour les yeux
				pâte à modeler
				Pattex
				peignoir
				peluche
				perceuse
				Persavon
				Petrole Hahn
				Philips Hue
				pierre d’argile
				piles AAA
				pilulier
				pinceau de peinture
				pinceaux
				plaid
				planche à découper
				plante Calandiva
				plants de tomates
				Playmobil
				poncho
				porte-monnaie
				porte-œufs en plastique
				Post-it
				pot bébé
				pot de plante
				poubelle
				poupée
				PQ
				prise électrique
				Pritt
				produit pour lentilles
				pull
				puzzle
				pyjama
				Pyrex
				raclette à vitres
				radiateur
				Raid
				Rainett
				rallonge
				recharge de gaz
				recharge gel lavant
				recharge savon crème
				recharge savon liquide
				règle
				réveil
				Rexona
				rideaux
				robe
				rosier
				ruban de masquage
				sabots
				sac à dos
				sacs congélation
				sacs poubelle 30L
				Saforelle
				saladier
				sandales
				Sanex
				sauteuse
				Schwarzkopf
				scotch
				Scotch ruban
				seau
				sécateur
				semelles
				Sensodyne
				sérum visage
				set de table
				shampoing aux oeufs
				short
				Signal
				silicone
				Skip
				Skip capsules
				Soupline
				soutien-gorge
				spatules à raclette
				Spontex
				spray anti-moustique
				St Marc
				Stabilo
				Steradent
				Sun
				surmatelas
				sweat
				table à repasser
				tablier
				Tahiti
				taie d’oreiller
				taille-crayon
				tasses
				Tefal
				Tena
				tensiomètre
				Teraxyl
				thermos
				Timotei
				torchon de cuisine
				trombones
				Tupperware
				tuyau d’arrosage
				UHU
				Urgo
				Ushuaïa
				valise
				Vania
				Varta
				Veet
				veilleuse
				ventilateur
				veste
				vibromasseur
				Vichy
				vinaigre blanc ménager
				WD-40
				Wilkinson
				X-Tra
				Zig-Zag
				Ziploc
			`,
		},
	},
};
