import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const spanishProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Aguacates', quantity: 2, unit: 'piece', aliases: ['paltas'] },
			{ name: 'Ajo', quantity: 1, unit: 'piece', aliases: ['cabeza de ajo'] },
			{ name: 'Alcachofas', quantity: 4, unit: 'piece' },
			{ name: 'Apio', quantity: 1, unit: 'piece' },
			{ name: 'Berenjenas', quantity: 2, unit: 'piece' },
			{ name: 'Brócoli', quantity: 1, unit: 'piece', aliases: ['brécol'] },
			{ name: 'Calabacines', quantity: 3, unit: 'piece', aliases: ['calabacín', 'zucchini'] },
			{ name: 'Calabaza', quantity: 1, unit: 'piece', aliases: ['zapallo', 'auyama'] },
			{ name: 'Cebollas', quantity: 3, unit: 'piece' },
			{ name: 'Cebollas moradas', quantity: 3, unit: 'piece', aliases: ['cebolla roja'] },
			{ name: 'Champiñones', quantity: 250, unit: 'g', aliases: ['champiñón', 'champiñones de París'] },
			{ name: 'Coliflor', quantity: 1, unit: 'piece' },
			{ name: 'Ensalada en bolsa', quantity: 200, unit: 'g', aliases: ['ensalada', 'brotes tiernos', 'mézclum'] },
			{ name: 'Espárragos verdes', quantity: 250, unit: 'g', aliases: ['trigueros', 'espárragos trigueros'] },
			{ name: 'Espinacas', quantity: 300, unit: 'g' },
			{ name: 'Espinacas congeladas', quantity: 450, unit: 'g', container: 'packet', state: 'frozen' },
			{
				name: 'Guisantes congelados',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['guisantes', 'arvejas', 'chícharos'],
			},
			{ name: 'Judías verdes', quantity: 500, unit: 'g', aliases: ['vainas', 'ejotes', 'chauchas'] },
			{ name: 'Lechuga', quantity: 1, unit: 'piece', aliases: ['lechuga romana'] },
			{
				name: 'Menestra congelada',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['menestra', 'menestra de verduras'],
			},
			{ name: 'Patatas', quantity: 2000, unit: 'g', aliases: ['papas'] },
			{ name: 'Pepinos', quantity: 2, unit: 'piece' },
			{ name: 'Pimientos rojos', quantity: 2, unit: 'piece', aliases: ['pimiento', 'morrón', 'pimiento morrón'] },
			{ name: 'Pimientos verdes', quantity: 3, unit: 'piece', aliases: ['pimiento italiano'] },
			{ name: 'Puerros', quantity: 3, unit: 'piece' },
			{ name: 'Rábanos', quantity: 1, unit: 'piece', aliases: ['rabanitos'] },
			{ name: 'Remolacha cocida', quantity: 500, unit: 'g', aliases: ['remolacha', 'betabel'] },
			{ name: 'Repollo', quantity: 1, unit: 'piece', aliases: ['col', 'berza'] },
			{ name: 'Rúcula', quantity: 100, unit: 'g' },
			{ name: 'Setas', quantity: 250, unit: 'g' },
			{ name: 'Tomates', quantity: 1000, unit: 'g', aliases: ['jitomate'] },
			{ name: 'Tomates cherry', quantity: 250, unit: 'g', aliases: ['tomatitos'] },
			{ name: 'Zanahorias', quantity: 1000, unit: 'g' },
		],
		names: {
			fresh: `
				acelgas
				ajos tiernos
				batata
				berros
				bok choy
				boletus
				boniato
				brotes de soja
				calabacín redondo
				calabaza cacahuete
				calabaza espagueti
				canónigos
				cardo
				cebolla dulce
				cebolleta
				cebollitas
				champiñones laminados
				chirivía
				col china
				col de Bruselas
				col kale
				col lombarda
				col rizada
				endibia
				escarola
				espinacas baby
				germinados
				grelos
				guindilla fresca
				guisantes frescos
				habas
				hinojo
				lechuga iceberg
				lechuga trocadero
				mazorca de maíz
				nabo
				níscalos
				ñame
				okra
				pak choi
				patatas nuevas
				pimiento amarillo
				pimiento California
				pimiento de padrón
				quingombó
				rebozuelos
				romanesco
				salicornia
				seta ostra
				setas de cardo
				setas shiitake
				shiitake
				tirabeque
				tomate de rama
				tomate raf
				tomate rosa
				tupinambo
				yuca
			`,
			frozen: `
				alcachofas congeladas
				berenjena congelada
				brócoli congelado
				calabacín congelado
				cebolla congelada
				cebolla picada congelada
				champiñones congelados
				coles de Bruselas congeladas
				coliflor congelada
				espárragos congelados
				habas congeladas
				judías verdes congeladas
				maíz congelado
				mezcla de verduras congelada
				pimientos congelados
				setas congeladas
				verduras congeladas
				verduras para wok congeladas
			`,
		},
		examples: {
			fresh: `
				Aguacate Hass
				Aguacate listo para comer
				Aguacate maduro
				Aguacate para guacamole
				calabasa
				cebola
				ensalada de bolsa
				mezcla de verduras para sopa
				tomatte
				zanahoira
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Albaricoques', quantity: 500, unit: 'g', aliases: ['chabacanos', 'damascos'] },
			{ name: 'Arándanos', quantity: 125, unit: 'g' },
			{ name: 'Cerezas', quantity: 500, unit: 'g' },
			{ name: 'Ciruelas', quantity: 500, unit: 'g' },
			{ name: 'Dátiles', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['dátil'] },
			{ name: 'Frambuesas', quantity: 125, unit: 'g' },
			{ name: 'Fresas', quantity: 500, unit: 'g', aliases: ['fresones', 'fresón', 'frutillas'] },
			{
				name: 'Frutos rojos congelados',
				quantity: 300,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['frutos rojos'],
			},
			{ name: 'Kiwis', quantity: 6, unit: 'piece' },
			{ name: 'Limones', quantity: 4, unit: 'piece', aliases: ['limón'] },
			{ name: 'Mandarinas', quantity: 1000, unit: 'g', aliases: ['clementinas'] },
			{ name: 'Mango', quantity: 1, unit: 'piece' },
			{ name: 'Manzanas', quantity: 4, unit: 'piece' },
			{ name: 'Melocotones', quantity: 4, unit: 'piece', aliases: ['melocotón', 'duraznos'] },
			{ name: 'Melón', quantity: 1, unit: 'piece' },
			{ name: 'Naranjas', quantity: 2000, unit: 'g' },
			{ name: 'Pasas', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Peras', quantity: 4, unit: 'piece' },
			{ name: 'Piña', quantity: 1, unit: 'piece', aliases: ['ananá'] },
			{ name: 'Plátanos', quantity: 5, unit: 'piece', aliases: ['bananas'] },
			{ name: 'Sandía', quantity: 1, unit: 'piece' },
			{ name: 'Uvas', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				caqui
				carambola
				chirimoya
				coco
				fruta de la pasión
				frutas del bosque
				granada
				grosella
				guayaba
				guinda
				higo
				kaki
				lichi
				lima
				lúcuma
				manzana golden
				manzana reineta
				maracuyá
				melón galia
				melón piel de sapo
				membrillo
				mora
				naranja de zumo
				naranja sanguina
				nectarina
				níspero
				papaya
				pera conferencia
				pera nashi
				physalis
				piña tropical
				pitahaya
				pitaya
				plátano macho
				pomelo
				pomelo rosa
				tamarillo
				uchuva
				uva blanca
				uva negra
			`,
			frozen: `
				arándanos congelados
				cerezas congeladas
				frambuesas congeladas
				fresas congeladas
				mango congelado
				melocotón congelado
				mezcla de frutas congelada
				moras congeladas
				piña congelada
				plátano congelado
			`,
			dry: `
				albaricoques secos
				arándanos deshidratados
				arándanos secos
				bayas de goji
				ciruelas pasas
				ciruelas secas
				dátiles medjool
				fresas liofilizadas
				higos secos
				mango deshidratado
				manzana deshidratada
				orejones
				orejones de albaricoque
				pasas de Corinto
				pasas sultanas
				piña deshidratada
				plátano deshidratado
				uvas pasas
			`,
		},
		examples: {
			fresh: `
				Albaricoque de Valencia
				Bol de frutas
				Brocheta de frutas
				castañas
				castañas peladas
				Cereza de Jerte
				Cereza picota
				Ciruela claudia
				Ciruela roja
				Ciruela verde
				Fresas de Huelva
				Fruta fresca
				Fruta troceada
				Fruta troceada en bandeja
				Frutas de hueso
				Frutas de temporada
				Frutas exóticas
				Frutas tropicales
				Frutos rojos frescos
				Frutos rojos mezclados
				higos chumbos
				Kiwi gold
				Kiwi verde
				Limón de Cádiz
				Limón de Murcia
				Mandarinas de Valencia
				Mango de Perú
				Mango Keitt
				Manzana Fuji
				Manzana Gala
				Manzana Granny Smith
				Manzana roja
				Manzana verde
				Melocotón amarillo
				Melocotón de Calanda
				Melocotón de viña
				Melocotón plano
				Melón Cantalupo
				Melón de Villaconejos
				Mini sandía
				Naranja de mesa
				Naranja de Valencia
				Naranja navel
				Naranja valencia
				Pera blanquilla
				Pera limonera
				Piña de Costa Rica
				Piña golden
				Plátano de Canarias
				Plátano de Canarias maduro
				Plátano pasado
				Plátano verde
				Plátanos maduros
				Sandía mini
				Sandía sin pepitas
				Uvas crimson
				Uvas de mesa
				Uvas en tarrina
				Uvas moscatel
				Uvas sin pepitas
			`,
			frozen: `
				Batido congelado de fresa
				Cubitos de hielo de fruta
				Fruta congelada en cubitos
				Frutas del bosque mezcladas
				Frutos del bosque congelados
				Mix de frutas congeladas
				Mix de frutas del bosque
				Preparado para smoothie
				Smoothie congelado
				Smoothie de frutas congelado
			`,
			dry: `
				mix de frutas deshidratadas
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Alitas de pollo', quantity: 500, unit: 'g' },
			{ name: 'Bacon', quantity: 150, unit: 'g', aliases: ['beicon', 'panceta ahumada'] },
			{ name: 'Carne para guisar', quantity: 500, unit: 'g', aliases: ['ternera para guisar'] },
			{ name: 'Carne picada', quantity: 500, unit: 'g', aliases: ['carne molida', 'picada mixta'] },
			{ name: 'Chorizo', quantity: 250, unit: 'g' },
			{ name: 'Chuletas de cerdo', quantity: 4, unit: 'piece' },
			{ name: 'Chuletas de cordero', quantity: 6, unit: 'piece', aliases: ['chuletillas de cordero'] },
			{ name: 'Filetes de ternera', quantity: 2, unit: 'piece', aliases: ['filete', 'bistec', 'entrecot', 'ternera'] },
			{ name: 'Fuet', quantity: 150, unit: 'g', state: 'dry' },
			{ name: 'Hamburguesas', quantity: 4, unit: 'piece' },
			{ name: 'Jamón cocido', quantity: 150, unit: 'g', aliases: ['jamón york', 'jamón dulce'] },
			{ name: 'Jamón ibérico', quantity: 100, unit: 'g' },
			{ name: 'Jamón serrano', quantity: 100, unit: 'g', aliases: ['jamón'] },
			{ name: 'Lomo de cerdo', quantity: 400, unit: 'g', aliases: ['lomo', 'cinta de lomo'] },
			{ name: 'Morcilla', quantity: 2, unit: 'piece' },
			{
				name: 'Muslos de pollo',
				quantity: 6,
				unit: 'piece',
				aliases: ['contramuslos de pollo', 'jamoncitos de pollo'],
			},
			{ name: 'Panceta', quantity: 300, unit: 'g', aliases: ['tocino'] },
			{ name: 'Pavo en lonchas', quantity: 150, unit: 'g', aliases: ['pechuga de pavo', 'fiambre de pavo'] },
			{ name: 'Pechugas de pollo', quantity: 500, unit: 'g', aliases: ['pollo', 'filetes de pollo'] },
			{ name: 'Pollo entero', quantity: 1, unit: 'piece' },
			{ name: 'Salchichas', quantity: 5, unit: 'piece', aliases: ['salchichas de Frankfurt'] },
			{ name: 'Salchichón', quantity: 100, unit: 'g', state: 'dry' },
			{ name: 'Solomillo de cerdo', quantity: 500, unit: 'g', aliases: ['solomillo'] },
		],
		names: {
			fresh: `
				alas de pollo
				bacon ahumado
				bacon en tiras
				bresaola
				butifarra
				butifarra blanca
				butifarra negra
				cabrito
				cadera de ternera
				callos
				carne de vaca
				carne para estofar
				carne picada de cerdo
				carne picada de pavo
				carne picada de pollo
				carne picada de ternera
				carne picada mixta
				carrillada de ternera
				carrillera
				cecina
				chistorra
				chorizo en lonchas
				chuletón
				codorniz
				conejo
				confit de pato
				cordero
				costillar de cerdo
				costillas de cerdo
				costillas de cordero
				costillas de ternera
				falda de ternera
				fiambre de pollo
				foie
				foie gras
				hamburguesa de ternera
				hígado
				hígado de cerdo
				hígado de pollo
				hígado de ternera
				jamón cocido en lonchas
				jamón ibérico de bellota
				jamón serrano en lonchas
				jarrete de ternera
				lacón
				lengua de ternera
				lomo de cerdo adobado
				lomo en lonchas
				longaniza
				magret de pato
				magro de cerdo
				magro de cerdo en tiras
				manitas de cerdo
				mollejas
				morcilla de arroz
				morcilla de Burgos
				morcilla de cebolla
				morcillo
				morcillo de ternera
				morro de cerdo
				mortadela
				mortadela de Bolonia
				mortadela de pistacho
				mortadela en lonchas
				muslo de pavo
				muslos de pato
				oreja de cerdo
				ossobuco
				paleta
				paleta ibérica
				paletilla de cordero
				pastrami
				paté
				paté de campaña
				paté de pollo
				pato
				pavo
				pavo braseado
				pechuga de pavo en lonchas
				pierna de cordero
				pies de cerdo
				pintada
				pluma ibérica
				pollo campero
				pollo de corral
				pollo troceado
				presa ibérica
				prosciutto
				rabo de cerdo
				rabo de toro
				redondo de ternera
				salchicha de pollo
				salchichas de Viena
				salchichas frescas
				salchichón de pavo
				salchichón en lonchas
				secreto ibérico
				sesos
				sobrasada
				sobrasada de Mallorca
				solomillo de ternera
				tocino de cerdo
				zarajos
			`,
			frozen: `
				alitas de pollo congeladas
				carne picada congelada
				conejo congelado
				cordero congelado
				costillas de cerdo congeladas
				hamburguesas congeladas
				lomo de cerdo congelado
				muslos de pollo congelados
				pavo congelado
				pechugas de pollo congeladas
				pollo congelado
				solomillo de cerdo congelado
			`,
			dry: `
				chorizo de Cantimpalos
				chorizo ibérico
				chorizo picante
				chorizo sarta
				lomo embuchado
				lomo ibérico
				longaniza de Pamplona
				salchichón ibérico
			`,
		},
		examples: {
			fresh: `
				avestruz
				bratwurst
				Campofrío
				Campofrío jamón York
				Campofrío pavo
				ciervo
				cochinillo
				contramuslos
				cordero lechal
				costillas
				currywurst
				ElPozo
				hamburguesa de pavo
				hamburguesa de pollo
				jabalí
				manteca
				Navidul
				Oscar Mayer
				pech. pollo
				pechug de pollo
				perdiz
				pinchos morunos
				Revilla
				riñones
				salchichas frankfurt
				torreznos
			`,
			dry: `
				Casa Tarradellas fuet
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Bacalao', quantity: 400, unit: 'g' },
			{ name: 'Boquerones', quantity: 500, unit: 'g' },
			{ name: 'Calamares', quantity: 500, unit: 'g', aliases: ['calamar', 'anillas de calamar'] },
			{ name: 'Dorada', quantity: 2, unit: 'piece' },
			{ name: 'Gambas', quantity: 300, unit: 'g', aliases: ['camarones', 'gambones'] },
			{
				name: 'Gambas peladas congeladas',
				quantity: 300,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['gambas congeladas'],
			},
			{ name: 'Langostinos cocidos', quantity: 400, unit: 'g', aliases: ['langostinos'] },
			{ name: 'Lubina', quantity: 2, unit: 'piece' },
			{ name: 'Mejillones', quantity: 1000, unit: 'g', aliases: ['mejillón'] },
			{ name: 'Merluza', quantity: 400, unit: 'g' },
			{ name: 'Merluza congelada', quantity: 400, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Palitos de cangrejo', quantity: 200, unit: 'g', aliases: ['surimi'] },
			{ name: 'Salmón', quantity: 250, unit: 'g', aliases: ['lomos de salmón'] },
			{ name: 'Salmón ahumado', quantity: 100, unit: 'g' },
			{ name: 'Sardinas', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				abadejo
				almejas
				ancas de rana
				atún rojo
				bacalao ahumado
				bacalao desalado
				bacalao fresco
				berberechos
				besugo
				bogavante
				bonito
				boquerón
				buey de mar
				caballa
				calamares limpios
				cangrejo
				cangrejo de río
				carabineros
				caracoles
				cazón
				centollo
				cherne
				chicharro
				chipirones
				choco
				cigalas
				colas de rape
				congrio
				emperador
				gallo
				gambas blancas
				gulas
				huevas de lumpo
				jurel
				langosta
				lenguadina
				lenguado
				lomo de atún
				merluza de pincho
				merluza en rodajas
				mero
				navajas
				nécoras
				ostras
				palitos de surimi
				panga
				percebes
				pescadilla
				pescado azul
				pescado blanco
				pescado fresco
				pez espada
				pez mantequilla
				platija
				pulpo
				pulpo fresco
				rape
				raya
				rodaballo
				salmón fresco
				salmón marinado
				salmonete
				sardinas frescas
				sepia
				tiburón
				tilapia
				trucha ahumada
				vieiras
				zamburiñas
			`,
			frozen: `
				almejas congeladas
				bacalao congelado
				calamares congelados
				chipirones congelados
				colas de langostino congeladas
				corvina congelada
				dorada congelada
				filetes de merluza congelados
				langostinos congelados
				lomos de bacalao congelados
				marisco congelado
				mejillones congelados
				pescado congelado
				pulpo congelado
				salmón congelado
				sepia congelada
				surimi congelado
				zamburiñas congeladas
			`,
			dry: `
				arenques en salazón
				bacalao en salazón
				bacalao salado
				bacalao seco
				hueva de maruca
				sardinas saladas
			`,
		},
		examples: {
			fresh: `
				anguila
				atún fresco
				bacaladilla
				boquerones en vinagre
				caviar
				chopitos
				coquinas
				erizos de mar
				fil. merluza
				sashimi
				trucha
			`,
			frozen: `
				Pescanova
			`,
		},
	},
	dairy: {
		usual: [
			{
				name: 'Bebida de almendras',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['leche de almendras'],
			},
			{
				name: 'Bebida de avena',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['leche de avena'],
			},
			{
				name: 'Bebida de soja',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['leche de soja'],
			},
			{ name: 'Flanes', quantity: 4, unit: 'piece', aliases: ['flan'] },
			{ name: 'Huevos', quantity: 12, unit: 'piece' },
			{
				name: 'Leche',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['leche entera', 'leche semidesnatada', 'leche desnatada'],
			},
			{ name: 'Leche de coco', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Mantequilla', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Mozzarella', quantity: 125, unit: 'g' },
			{
				name: 'Nata para cocinar',
				quantity: 200,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['nata', 'crema de leche'],
			},
			{ name: 'Natillas', quantity: 4, unit: 'piece' },
			{ name: 'Parmesano', quantity: 150, unit: 'g', aliases: ['queso parmesano'] },
			{ name: 'Queso azul', quantity: 150, unit: 'g', aliases: ['roquefort', 'cabrales'] },
			{ name: 'Queso curado', quantity: 250, unit: 'g', aliases: ['queso'] },
			{ name: 'Queso de cabra', quantity: 200, unit: 'g', aliases: ['rulo de cabra'] },
			{ name: 'Queso de untar', quantity: 200, unit: 'g', aliases: ['queso crema', 'Philadelphia'] },
			{ name: 'Queso feta', quantity: 200, unit: 'g', aliases: ['feta'] },
			{ name: 'Queso fresco', quantity: 250, unit: 'g', aliases: ['queso de Burgos'] },
			{ name: 'Queso manchego', quantity: 250, unit: 'g', aliases: ['manchego'] },
			{ name: 'Queso rallado', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Yogures', quantity: 4, unit: 'piece', aliases: ['yogur', 'yogurt', 'yogur natural'] },
			{ name: 'Yogures griegos', quantity: 4, unit: 'piece', aliases: ['yogur griego'] },
		],
		names: {
			fresh: `
				actimel
				activia
				arroz con leche
				brie
				burrata
				camembert
				cheddar
				claras de huevo
				claras de huevo líquidas
				crema agria
				crema pastelera
				cuajada
				danette
				emmental
				flan de huevo
				gorgonzola
				gouda
				grana padano
				halloumi
				huevos camperos
				huevos de codorniz
				huevos ecológicos
				kéfir
				leche fresca
				leche fresca entera
				mantequilla salada
				mantequilla sin sal
				margarina
				margarina light
				margarina vegetal
				mascarpone
				mousse de chocolate
				mozzarella di bufala
				mozzarella fresca
				mozzarella rallada
				nata agria
				panna cotta
				parmesano rallado
				pecorino
				petit suisse
				postre de chocolate
				postre de soja
				postre de vainilla
				queso brie
				queso cheddar
				queso cottage
				queso de cabrales
				queso de oveja
				queso de tetilla
				queso edam
				queso emmental
				queso emmental rallado
				queso en lonchas
				queso fundido
				queso gorgonzola
				queso gouda
				queso halloumi
				queso havarti
				queso idiazábal
				queso manchego curado
				queso manchego semicurado
				queso para fundir
				queso para raclette
				queso para untar
				queso philadelphia
				queso ricotta
				queso roquefort
				queso San Simón
				queso semicurado
				queso tetilla
				queso tierno
				queso vegano
				requesón
				ricotta
				scamorza
				skyr
				tetilla
				yakult
				yema de huevo
				yogur bebible
				yogur con cereales
				yogur de coco
				yogur de fresa
				yogur de soja
				yogur de vainilla
				yogur sin azúcar
			`,
			dry: `
				batido de chocolate
				batido de fresa
				bebida de arroz
				bebida de coco
				crema de leche para cocinar
				leche condensada
				leche de arroz
				leche de cabra
				leche de coco en lata
				leche de larga duración
				leche de oveja
				leche en polvo
				leche evaporada
				leche semidesnatada UHT
				leche sin lactosa
				leche UHT
				leche UHT entera
				nata líquida
				nata líquida para cocinar
				nata para montar
				nata vegetal
			`,
		},
		examples: {
			fresh: `
				2 huevos M
				3 huevos L
				Actimel de fresa
				Activia de fresa
				Activia natural
				Alpro
				arroz con leche casero
				Babybel
				batido de frutas
				batido de plátano
				Bocconcini
				Bolas de mozzarella
				Boursin
				Caserío quesitos
				Central Lechera Asturiana mantequilla
				Cottage de frutas
				crema catalana
				crema de caramelo
				crema de chocolate
				crema de limón
				crema de naranja
				Crema de queso azul
				crema de vainilla
				crema quemada
				Danet
				Danette de chocolate
				Danone
				Danone de fresa
				Danone natural
				Danonino
				El Ventero
				Entrepinares
				flan casero
				flan de caramelo
				flan de vainilla
				Flor de Esgueva
				fondue de queso
				Galbani
				García Baquero
				huevos gordos
				huevos grandes
				huevos XL
				Kiri
				Kraft
				Kraft queso cheddar
				La Lechera yogur
				La Vaca que Ríe
				La Vache qui rit
				leche merengada
				Leerdammer
				Lurpak
				mant. sin sal
				Mantequilla de Isigny
				Mantequilla de Normandía
				Mantequilla de soja
				Mantequilla de Soria
				Mantequilla ecológica
				Mantequilla para untar
				Mantequilla vegetal
				Margarina de girasol
				Margarina de oliva
				Margarina para hornear
				Margarina para untar
				mató
				media docena de huevos
				Mezcla de quesos para pizza
				Mezcla de quesos rallados
				mousse de limón
				mousse de maracuyá
				mozarela
				mozarella
				Müller
				Müller de fresa
				nata en espray
				nata en lata
				nata montada
				nata montada en espray
				nata montada en lata
				natillas caseras
				Oikos
				Oikos natural
				pack 6 yogures naturales
				Pascual yogur
				Philadelphia de salmón
				Philadelphia light
				Président
				Président brie
				Président Camembert
				q. crema
				q. fresco
				Queso Asiago
				Queso azul cremoso
				Queso azul danés
				Queso azul en porciones
				Queso Beaufort
				queso burgos
				Queso burrata de Andria
				Queso cheddar blanco
				Queso cheddar curado
				Queso cheddar en lonchas
				Queso cheddar rallado
				Queso Comté
				Queso cottage con piña
				Queso crema de hierbas
				Queso crema light
				Queso crema para untar de hierbas
				Queso crema Philadelphia light
				Queso de Afuega’l Pitu
				queso de almendras
				Queso de Arzúa
				Queso de Arzúa-Ulloa
				queso de cabra con miel
				Queso de cabra curado
				queso de cabra fresco
				Queso de Cabrales curado
				Queso de Cabrales en cuña
				Queso de Cabrales en porciones
				Queso de Flor de Guía
				Queso de Ibores
				Queso de La Peral
				Queso de la Serena
				Queso de Mahón
				Queso de Mahón curado
				Queso de Majorero
				Queso de Murcia al vino
				Queso de oveja curado
				Queso de oveja tierno
				Queso de Tetilla curado
				Queso de untar con nueces
				Queso de untar con pimiento
				Queso de untar de ajo
				Queso de untar de chorizo
				Queso de Valdeón
				Queso del Montsec
				Queso edam en lonchas
				Queso emmental en lonchas
				Queso Fontina
				Queso fresco batido
				Queso fresco batido de frutas
				queso fresco con miel
				Queso fresco de cabra
				Queso fresco de vaca
				Queso gouda en lonchas
				Queso Gruyère
				queso lonchas
				Queso mahonés
				Queso Manchego de oveja
				Queso mezcla de cuatro quesos
				Queso Mimolette
				Queso Morbier
				Queso mozzarella bolas
				Queso mozzarella en bolsa
				Queso mozzarella en cubos
				Queso mozzarella light
				Queso para gratinar
				Queso para gratinar rallado
				Queso para pizza
				Queso para tortilla
				Queso para untar de jamón
				Queso para untar light
				Queso Parmigiano
				Queso Parmigiano Reggiano
				Queso Pecorino Romano
				Queso Provolone
				Queso rallado mezcla
				Queso rallado para pasta
				Queso Reblochon
				Queso Scamorza
				Queso Stilton
				Queso Taleggio
				Queso vegano en lonchas
				Queso vegetal
				Queso vegetal cremoso
				Queso vegetal en lonchas
				Queso vegetal rallado
				Queso zamorano
				raclette
				Requesón con frutas
				Requesón con miel
				Saint Agur
				Tulipán
				Yakult light
				yog nat
				yog. natural
				yogur casero
				Yogur de almendra
				Yogur de avena
				yogur de frutas
				yogur de limón
				yogur de mango
				yogur de melocotón
				yogur de piña
				Yogur de soja natural
				yogur nat
				Yogur vegetal
				Yogur vegetal de coco
				yogurt griego
			`,
			dry: `
				1 litro de leche
				arroz con leche en lata
				batido de chocolate proteico
				batido de proteínas
				batido de vainilla
				batido proteico
				Bebida de almendra sin azúcar
				Bebida de arroz con vainilla
				Bebida de avena con cacao
				Bebida de avena sin azúcar
				bebida de chocolate
				Bebida de soja con calcio
				Bebida de soja natural
				bebida proteica
				brik de leche 1 l
				Central Lechera Asturiana
				Crema de coco
				Crema de coco en lata
				Kaiku
				lech entera
				leche chocolateada
				leche con cacao
				leche con canela
				leche con sabor fresa
				Leche de almendra sin azúcar
				leche de avena barista
				Leche de avena sin azúcar
				leche de cabra en brik
				leche de chocolate
				Leche de coco en brik
				Leche de coco ligera
				Leche de coco light
				leche de continuación
				leche de oveja en brik
				Leche de soja sin azúcar
				leche semi
				nata en brik
				nata en brik para cocinar
				Nestlé leche condensada
				Nido
				Nutribén leche
				Oatly
				Pascual
				Pascual leche
				Puleva
				Puleva entera
				Puleva semidesnatada
				tetrabrik de leche
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Azúcar', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Azúcar glas', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Azúcar moreno', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Cacao en polvo',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['cacao'],
			},
			{ name: 'Croissants', quantity: 4, unit: 'piece', aliases: ['cruasanes', 'cruasán'] },
			{ name: 'Harina', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['harina de trigo'] },
			{ name: 'Harina de fuerza', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Levadura química',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['levadura', 'Royal', 'polvo de hornear'],
			},
			{ name: 'Pan', quantity: 1, unit: 'piece', aliases: ['barra de pan', 'hogaza'] },
			{ name: 'Pan de hamburguesa', quantity: 4, unit: 'piece' },
			{ name: 'Pan de molde', quantity: 1, unit: 'piece', aliases: ['pan bimbo'] },
			{ name: 'Pan integral', quantity: 1, unit: 'piece' },
			{ name: 'Pan tostado', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['biscotes'] },
			{ name: 'Picos', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['regañás', 'colines'] },
			{ name: 'Tortillas de trigo', quantity: 8, unit: 'piece', aliases: ['wraps', 'fajitas'] },
		],
		names: {
			fresh: `
				babka
				bagel
				baguette
				bimbo
				blinis
				bollo
				bollo de leche
				bollo suizo
				brioche
				chapata
				croissants de mantequilla
				focaccia
				levadura fresca
				napolitana
				napolitanas de chocolate
				pan bao
				pan blanco
				pan brioche
				pan de barra
				pan de centeno
				pan de centeno integral
				pan de cristal
				pan de espelta
				pan de hogaza
				pan de hot dog
				pan de kebab
				pan de leche
				pan de maíz
				pan de molde integral
				pan de molde sin corteza
				pan de payés
				pan de perrito
				pan de pita
				pan de pita integral
				pan de pueblo
				pan de sándwich
				pan de sésamo
				pan naan
				pan rústico
				pan sin gluten
				panecillo
				panecillos de hamburguesa
				tortilla de maíz
				wraps integrales
			`,
			frozen: `
				barra de pan congelada
				croissants congelados
				pan congelado
			`,
			dry: `
				agar agar
				agua de azahar
				agua de rosas
				azúcar avainillado
				azúcar blanco
				azúcar de caña
				azúcar de coco
				azúcar vainillado
				bicarbonato
				bicarbonato sódico
				biscotes integrales
				cacao amargo
				cacao puro
				coco en copos
				coco rallado
				colorante alimentario
				cremor tártaro
				edulcorante
				estevia
				extracto de vainilla
				fécula de maíz
				fécula de patata
				fondant
				gelatina en hojas
				goma xantana
				harina de arroz
				harina de avena
				harina de castaña
				harina de centeno
				harina de espelta
				harina de garbanzo
				harina de maíz
				harina integral
				harina sin gluten
				levadura en polvo
				levadura seca
				maicena
				masa madre
				pan crujiente
				pan tostado integral
				pasta de azúcar
				picos de pan
				sacarina
				stevia
				tortitas de arroz
				tortitas de maíz
				tortitas integrales
				tostadas
				tostadas de centeno
				tostadas integrales
			`,
		},
		examples: {
			fresh: `
				arepas
				arepas de maíz
				barra de pan de 250 g
				Bimbo bollería
				Bimbo integral
				Bimbo pan de hamburguesa
				Bimbo pan de molde
				chapati
				crepes
				empanadillas dulces
				Fontaneda pan de molde
				La Bella Easo
				lote de 4 croissants
				media barra de pan
				naan de ajo
				pack de 8 tortillas
				pan de molde 1 kg
				pan de molde 500 g
				pan de molde grande
				pan de molde XL
				Panrico
				Panrico bollería
				picos de pan tierno
				roti
				una barra de pan
				una docena de bollos
			`,
			frozen: `
				paratha
			`,
			dry: `
				1 paquete de levadura
				1 sobre de levadura de panadería
				azuc. glas
				Bimbo tostadas
				fideos de chocolate
				Hacendado harina
				harina 1 kg
				harina para churros
				Maizena
				Maizena harina fina
				mezcla de harinas
				mezcla para bizcocho
				mezcla para brownies
				mezcla para galletas
				mezcla para magdalenas
				mezcla para pan
				mezcla para panqueques
				mezcla para pizza
				mezcla para tortitas
				Picos de aceite
				preparado para bizcocho
				preparado para brownies
				preparado para churros
				preparado para pan
				preparado para pastel
				preparado para tortitas
				Royal levadura
				sobre de levadura
				Tortitas de arroz con sal
				Tortitas de maíz con queso
				Tortitas de sal
				un sobre de levadura
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Croquetas', quantity: 500, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Empanada', quantity: 1, unit: 'piece', aliases: ['empanada gallega'] },
			{ name: 'Ensaladilla rusa', quantity: 250, unit: 'g', aliases: ['ensaladilla'] },
			{ name: 'Gazpacho', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Hojaldre', quantity: 1, unit: 'piece', aliases: ['masa de hojaldre'] },
			{ name: 'Lasaña', quantity: 1, unit: 'piece' },
			{
				name: 'Masa de empanadillas',
				quantity: 16,
				unit: 'piece',
				aliases: ['obleas para empanadillas', 'empanadillas'],
			},
			{ name: 'Masa de pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza congelada', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Plato preparado', quantity: 1, unit: 'piece' },
			{ name: 'Tofu', quantity: 250, unit: 'g' },
			{ name: 'Tortilla de patatas', quantity: 1, unit: 'piece', aliases: ['tortilla', 'tortilla española'] },
			{
				name: 'Varitas de merluza',
				quantity: 300,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['palitos de merluza', 'palitos de pescado'],
			},
		],
		names: {
			fresh: `
				canapés
				canelones
				cocido madrileño
				crema de calabaza
				crema de champiñones
				crema de puerro
				crema de verduras
				croquetas de jamón
				croquetas de pollo
				discos de hojaldre
				ensalada César
				ensalada de pasta
				ensalada de quinoa
				ensalada mixta
				gazpacho andaluz
				hamburguesas veganas
				hamburguesas vegetales
				hojas de parra rellenas
				masa brisa
				masa de empanada
				masa de pizza fresca
				masa de tarta
				masa para pizza
				masa quebrada
				musaka
				paella
				pizza de jamón y queso
				pizza fresca
				pollo al ajillo
				pollo asado
				salchichas veganas
				salmorejo
				seitán
				sopa
				sopa de ajo
				sopa de cocido
				sopa de pescado
				sopa de pollo
				sopa de verduras
				sushi
				sushi fresco
				tempeh
				tofu ahumado
				tofu firme
				tofu natural
			`,
			frozen: `
				canelones congelados
				croquetas congeladas
				empanadillas congeladas
				lasaña congelada
				masa de hojaldre congelada
				nuggets
				nuggets de pollo
				paella congelada
				palitos de pescado congelados
				pescado empanado
				pizza barbacoa congelada
				rebozado de merluza
				tortilla congelada
			`,
			dry: `
				sopa de fideos
				sopa de sobre
			`,
		},
		examples: {
			fresh: `
				ajoblanco
				albóndigas
				albóndigas de carne
				albóndigas de pescado
				albóndigas en salsa
				almejas a la marinera
				arroz a la cubana
				arroz al horno
				arroz caldoso
				arroz con conejo
				arroz con pollo
				arroz frito
				arroz negro con calamar
				arroz tres delicias
				bacalao al pil pil
				bacalao con tomate
				bao de cerdo
				berenjenas rellenas
				bibimbap
				bisque de langosta
				bocadillo de calamares
				bocadillo de jamón
				bocadillo de lomo
				bocadillo de tortilla
				bocata de calamares
				bocata de jamón
				bocata de lomo
				bocata de tortilla
				boeuf bourguignon
				bouillabaisse
				bowl de poke
				buñuelos de bacalao
				burrito
				calabacines rellenos
				calamares a la romana
				caldo gallego
				callos caseros
				canelones preparados
				carrillada guisada
				cerdo agridulce
				chile con carne
				chili con carne
				chipirones en su tinta
				chow mein
				cocido
				cocido casero
				cocido completo
				cocido maragato
				comida preparada
				coq au vin
				crema de brócoli
				crema de calabacín
				crema de cebolla
				crema de espárragos
				Crema de garbanzos
				crema de guisantes
				crema de marisco
				crema de tomate
				crema de zanahoria
				croque monsieur
				croquetas caseras
				croquetas de bacalao
				croquetas de cocido
				curry de garbanzos
				dal
				dal de lentejas
				dim sum
				döner kebab
				empanada de atún
				empanada de bonito
				empanada de carne
				empanadas argentinas
				enchiladas
				ensalada caprese
				ensalada de aguacate
				ensalada de atún
				ensalada de garbanzos
				ensalada de pollo
				ensalada de quinoa y aguacate
				ensalada de tomate
				ensalada griega
				ensalada lista para comer
				ensalada verde
				ensaladilla de gambas
				escalope de ternera
				escalopines
				espaguetis a la boloñesa
				espaguetis con tomate
				fabada casera
				fajitas de pollo
				falafel
				feijoada
				fideuà de marisco
				filete empanado
				flamenquines
				fritos de pescado
				gambas al ajillo
				gambas con ajo
				gambas en salsa
				garbanzos con espinacas
				gazpacho de bebida
				gnocchi a la romana
				goulash
				guiso de garbanzos
				guiso de lentejas
				gulasch
				hamburguesa vegetal
				hot dog
				huevos al plato
				huevos rellenos
				huevos rotos
				kebab
				kit de ensalada
				lasagna
				lasaña de carne casera
				lasaña de pollo
				lasaña de verduras
				lentejas con chorizo
				lentejas estofadas
				macarrones con queso
				macarrones gratinados
				marmitako
				mejillones al vapor
				mejillones en salsa
				menú preparado
				merluza a la romana
				merluza en salsa verde
				minestrone
				moussaka
				navajas a la plancha
				nigiri
				okonomiyaki
				onigiri
				pad thai
				pad thai de gambas
				paella de mariscos
				paella valenciana
				pan con tomate
				pan de pita con pollo
				pasta al pesto
				pasta boloñesa
				pasta carbonara
				pasta carbonara casera
				pasta con atún
				pasta con salsa de tomate
				pastel de calabacín
				pastel de carne
				pastel de cebolla
				pastel de patata
				pastel de pescado
				pastel de verduras
				pastitsio
				patatas al ajo
				patatas al horno
				patatas al limón
				patatas bravas
				patatas fritas caseras
				pechuga empanada
				perrito caliente
				pescado al horno
				pho
				pho vietnamita
				pimientos de padrón fritos
				pimientos rellenos
				pimientos rellenos de bacalao
				pisto casero
				pisto con huevo
				pita rellena
				pizza 4 quesos
				pizza carbonara
				pizza casera
				pizza de atún
				pizza hawaiana
				pizza napolitana
				plato listo
				poke
				poke de atún
				pollo agridulce
				pollo al curry
				pollo al curry verde
				pollo al limón
				pollo asado con patatas
				pollo asao
				pollo con pesto
				pollo empanado
				pollo en salsa
				pollo kung pao
				pollo mole
				pollo shawarma
				pollo tandoori
				pollo teriyaki
				pollo tikka masala
				potaje de vigilia
				pote gallego
				puchero
				pulpo a la gallega
				pupusas
				quesadillas
				quiche
				quiche de espinacas
				quiche de queso
				quiche de verduras
				quiche lorraine
				rabo de toro guisado
				ratatouille
				restos de cocido
				restos de paella
				revuelto de champiñones
				revuelto de setas
				risotto
				risotto de champiñones
				risotto de hongos
				risotto de setas
				san jacobo
				sándwich
				sándwich de jamón y queso
				sándwich mixto
				sándwich vegetal
				sepia a la plancha
				shakshuka
				sobras de cocido
				sobras de paella
				sopa castellana
				sopa de ajo casera
				sopa de ajo con huevo
				sopa de cebolla
				sopa de cebolla gratinada
				sopa de cocido casera
				sopa de fideos casera
				sopa de marisco
				sopa de miso
				sopa de pescado casera
				sopa de pollo con fideos
				sopa de tomate
				sopa de tomate casera
				sopa minestrone
				sushi maki
				tabbouleh
				tabulé
				tacos
				tacos de carne
				tacos de pollo
				tamales
				temaki
				tempura
				tempura de verduras
				tikka masala
				tom yum
				tortilla de atún
				tortilla de calabacín
				tortilla de cebolla
				tortilla de espinacas
				tortilla francesa
				tupper
				tupper de pollo
				wrap de pollo
			`,
			frozen: `
				Buitoni pizza
				burritos congelados
				calamares rebozados
				dumplings
				empanadillas de atún
				empanadillas de carne
				falafel congelado
				Findus
				gyoza de pollo
				gyozas
				gyozas congeladas
				moussaka congelada
				pierogi
				pierogis congelados
				pizza 4 quesos congelada
				plato preparado congelado
				ramen congelado
				ratatouille congelado
				rollitos de primavera
				rollitos primavera congelados
				samosas
				samosas congeladas
				tortilla de patatas congelada
			`,
			dry: `
				fideos instantáneos
				Gallina Blanca sopa
				kit de fajitas
				kit de tacos
				Knorr sopa de sobre
				noodles instantáneos
				papilla de cereales
				ramen
				ramen instantáneo
				sopa de fideos instantánea
				sopa de sobre de cebolla
				sopa de sobre de pollo
				sopa de sobre de pollo con fideos
				sopa de sobre de tomate
				sopa de sobre de verduras
				sopa instantánea
				tarrito bebé
				Yatekomo
			`,
		},
	},
	starches: {
		usual: [
			{
				name: 'Alubias',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['judías blancas', 'habichuelas', 'frijoles'],
			},
			{ name: 'Arroz', quantity: 1000, unit: 'g', container: 'packet', aliases: ['arroz redondo', 'arroz blanco'] },
			{ name: 'Arroz arborio', quantity: 500, unit: 'g', container: 'packet', aliases: ['arroz para risotto'] },
			{ name: 'Arroz basmati', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Arroz bomba', quantity: 1000, unit: 'g', container: 'packet', aliases: ['arroz para paella'] },
			{ name: 'Copos de avena', quantity: 500, unit: 'g', container: 'packet', aliases: ['avena'] },
			{ name: 'Cuscús', quantity: 500, unit: 'g', container: 'packet', aliases: ['couscous', 'sémola'] },
			{ name: 'Espaguetis', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Fideos', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Garbanzos', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Lentejas', quantity: 1000, unit: 'g', container: 'packet', aliases: ['lentejas pardinas'] },
			{ name: 'Lentejas rojas', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Macarrones', quantity: 500, unit: 'g', container: 'packet', aliases: ['macarrón', 'penne'] },
			{ name: 'Ñoquis', quantity: 500, unit: 'g', container: 'packet', state: 'fresh', aliases: ['gnocchi'] },
			{ name: 'Pasta', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pasta fresca', quantity: 250, unit: 'g', container: 'packet', state: 'fresh' },
			{
				name: 'Patatas congeladas',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['patatas fritas congeladas'],
			},
			{ name: 'Placas de lasaña', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Quinoa', quantity: 500, unit: 'g', container: 'packet' },
			{
				name: 'Tallarines',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['tallarín', 'tagliatelle', 'cintas'],
			},
		],
		names: {
			fresh: `
				ñoquis frescos
				pasta fresca rellena
				tortellini frescos
			`,
			frozen: `
				ñoquis congelados
				patatas bravas congeladas
				patatas gajo congeladas
				patatas noisette
				tortitas de patata congeladas
			`,
			dry: `
				alubias blancas
				alubias negras
				alubias pintas
				alubias rojas
				amaranto
				arroz de grano corto
				arroz integral
				arroz jazmín
				arroz largo
				arroz negro
				arroz para sushi
				arroz rojo
				arroz salvaje
				arroz vaporizado
				avena en copos
				avena integral
				azuki
				bulgur
				cebada perlada
				copos de patata
				cuscús integral
				espaguetis integrales
				espelta
				estrellitas
				fabes
				farfalle
				fideos chinos
				fideos de arroz
				fideos de huevo
				fideos de sopa
				fideos de trigo
				fideos finos
				fideos konjac
				fideos soba
				fideos udon
				fideuá
				fonio
				frijoles negros
				frijoles pintos
				fusilli
				garbanzos secos
				guisantes secos
				habas secas
				judías azuki
				judías carillas
				judías mungo
				judías pintas
				judiones
				judiones de La Granja
				kamut
				lasaña precocida
				lentejas beluga
				lentejas de Puy
				lentejas verdes
				mijo
				orzo
				pappardelle
				pasta de sopa
				pasta integral
				penne rigate
				polenta
				puré de patata
				puré de patata en copos
				quinoa roja
				ravioli
				rigatoni
				sémola de trigo
				soja seca
				soja texturizada
				tapioca
				tortellini
				trigo sarraceno
			`,
		},
		examples: {
			fresh: `
				gnocchi de patata
			`,
			dry: `
				Barilla
				Ben’s Original
				Brillante
				Brillante arroz
				De Cecco
				Ebro
				Ebro arroz
				Gallo arroz
				Gallo pasta
				garbanso
				Garofalo
				La Fallera
				noodles de arroz
				Panzani
				paquete grande de pasta
				Rummo
				soba
				SOS arroz
				Tipiak
				udon
				Uncle Ben’s
			`,
		},
	},
	canned: {
		usual: [
			{ name: 'Anchoas', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Atún en aceite',
				quantity: 3,
				unit: 'piece',
				container: 'box',
				aliases: ['atún', 'atún en lata', 'atún claro'],
			},
			{ name: 'Espárragos blancos', quantity: 1, unit: 'piece', container: 'box', aliases: ['espárragos'] },
			{ name: 'Fabada', quantity: 1, unit: 'piece', container: 'box', aliases: ['fabada asturiana'] },
			{ name: 'Garbanzos cocidos', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Maíz dulce', quantity: 1, unit: 'piece', container: 'box', aliases: ['maíz'] },
			{ name: 'Mejillones en escabeche', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Pimientos del piquillo', quantity: 1, unit: 'piece', container: 'box', aliases: ['piquillos'] },
			{ name: 'Sardinas en aceite', quantity: 1, unit: 'piece', container: 'box', aliases: ['sardinas en lata'] },
			{ name: 'Tomate frito', quantity: 400, unit: 'g', container: 'carton' },
			{ name: 'Tomate triturado', quantity: 1, unit: 'piece', container: 'box', aliases: ['tomate en lata'] },
		],
		names: {
			dry: `
				alcachofas en bote
				alcachofas en conserva
				almejas en conserva
				almejas en lata
				alubias cocidas
				alubias cocidas en bote
				alubias en lata
				anchoas en aceite
				anchoas en lata
				anchoas en salazón
				atún al natural
				atún claro en aceite
				atún en aceite de oliva
				berberechos al natural
				berberechos en conserva
				berberechos en lata
				bisque de bogavante
				bonito del norte
				bonito del norte en aceite
				bonito en aceite
				brotes de bambú
				caballa en aceite
				caballa en lata
				calamares en su tinta
				callos a la madrileña
				callos en lata
				champiñones en bote
				champiñones en lata
				cocido en lata
				concentrado de tomate
				corazones de alcachofa
				corned beef
				espárragos blancos en bote
				espárragos en lata
				espárragos verdes en conserva
				garbanzos cocidos en bote
				garbanzos cocidos en tarro
				garbanzos en lata
				garbanzos guisados
				guisantes en conserva
				guisantes en lata
				hígado de bacalao
				judías blancas cocidas
				judías verdes en bote
				judías verdes en conserva
				lentejas cocidas
				lentejas cocidas en bote
				lentejas en lata
				lentejas guisadas
				maíz dulce en lata
				maíz en grano en lata
				maíz en lata
				mejillones en conserva
				mejillones en lata
				menestra en lata
				palmitos
				paté de atún
				paté de sardinas
				pimiento morrón en bote
				pimientos asados
				pimientos asados en bote
				pimientos de piquillo
				pisto
				pisto manchego
				potaje en bote
				pulpa de tomate
				pulpo en conserva
				salmón en conserva
				salmón en lata
				salmón rosado en lata
				sardinillas
				sardinillas en aceite
				sepia en su tinta
				setas en bote
				tomate concentrado en tubo
				tomate en dados
				tomate entero en lata
				tomate natural
				tomate natural en lata
				tomate pelado
				tomates cherry en conserva
				tomates pelados en lata
				ventresca de atún
				zamburiñas en conserva
			`,
		},
		examples: {
			dry: `
				2 latas de atún
				3 latas de tomate
				atún con tomate
				bote de 1 kg de tomate
				bote grande de garbanzos
				Calvo atún
				Calvo sardinas
				castañas cocidas
				castañas en tarro
				Crema de atún
				dos latas de atún
				garbanso cocido
				Isabel atún
				lata 800 g de tomate
				lata de 400 g de tomate
				Litoral fabada
				melva
				menestra en conserva
				Orlando tomate
				Orlando tomate frito
				Ortiz
				Ortiz anchoas
				Ortiz bonito
				puré de castañas
				Rianxeira
				Solís tomate
				un bote de pimientos
				una lata de maíz
				Ybarra tomate frito
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Aceite de girasol', quantity: 1000, unit: 'mL', container: 'bottle' },
			{
				name: 'Aceite de oliva',
				quantity: 1000,
				unit: 'mL',
				container: 'bottle',
				aliases: ['aceite', 'AOVE', 'aceite de oliva virgen extra'],
			},
			{ name: 'Ajo en polvo', quantity: 50, unit: 'g', container: 'jar' },
			{ name: 'Albahaca', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Alcaparras', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Azafrán', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Caldo de pollo', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['caldo'] },
			{ name: 'Canela', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Cilantro', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Comino', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Cúrcuma', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Curry', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Hierbas provenzales', quantity: 20, unit: 'g', container: 'jar' },
			{ name: 'Jengibre', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Ketchup', quantity: 500, unit: 'g', container: 'bottle' },
			{ name: 'Laurel', quantity: 5, unit: 'g', container: 'packet', aliases: ['hojas de laurel'] },
			{ name: 'Mayonesa', quantity: 450, unit: 'g', container: 'jar' },
			{ name: 'Menta', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['hierbabuena'] },
			{ name: 'Mostaza', quantity: 200, unit: 'g', container: 'jar' },
			{ name: 'Nuez moscada', quantity: 30, unit: 'g', container: 'jar' },
			{ name: 'Orégano', quantity: 20, unit: 'g', container: 'jar' },
			{ name: 'Pan rallado', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pastillas de caldo', quantity: 12, unit: 'piece', aliases: ['cubitos de caldo', 'Avecrem'] },
			{ name: 'Pepinillos', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Perejil', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar' },
			{
				name: 'Pimentón dulce',
				quantity: 75,
				unit: 'g',
				container: 'box',
				aliases: ['pimentón', 'pimentón de la Vera'],
			},
			{ name: 'Pimienta negra', quantity: 50, unit: 'g', container: 'jar', aliases: ['pimienta'] },
			{ name: 'Romero', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Sal', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Salsa barbacoa', quantity: 300, unit: 'g', container: 'bottle' },
			{ name: 'Salsa de soja', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Salsa picante', quantity: 150, unit: 'mL', container: 'bottle', aliases: ['tabasco'] },
			{ name: 'Tomillo', quantity: 20, unit: 'g', container: 'jar' },
			{ name: 'Vinagre balsámico', quantity: 250, unit: 'mL', container: 'bottle', aliases: ['vinagre de Módena'] },
			{ name: 'Vinagre de vino', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['vinagre'] },
		],
		names: {
			fresh: `
				albahaca fresca
				alioli
				cebollino
				cilantro fresco
				eneldo
				estragón fresco
				hierba limón
				hierbas aromáticas
				hojas de lima kaffir
				jengibre fresco
				kimchi
				lemongrass
				menta fresca
				orégano fresco
				perejil fresco
				romero fresco
				salsa de queso
				salsa de tomate casera
				salsa de yogur
				sofrito casero
				tomillo fresco
			`,
			dry: `
				aceite de aguacate
				aceite de cacahuete
				aceite de coco
				aceite de colza
				aceite de maíz
				aceite de oliva con ajo
				aceite de oliva intenso
				aceite de oliva suave
				aceite de oliva virgen
				aceite de sésamo
				aceite de trufa
				adobo
				ajo en aceite
				ajo granulado
				albahaca seca
				alcaparrones
				aliño
				anís en grano
				anís estrellado
				azafrán en hebras
				bechamel
				caldo concentrado
				caldo de ave
				caldo de carne
				caldo de cocido
				caldo de pescado
				caldo de verduras
				canela en polvo
				canela en rama
				cardamomo
				cebolla en polvo
				cebolletas en vinagre
				cebollitas en vinagre
				chile en polvo
				chile en vinagre
				chile molido
				chile seco
				chucrut
				cilantro molido
				clavo
				clavo de olor
				comino en grano
				comino molido
				concentrado de carne
				copos de chile
				copos de guindilla
				curry en polvo
				encurtidos
				eneldo seco
				especias
				especias para carne
				especias para paella
				especias para pollo
				estragón
				finas hierbas
				flor de sal
				fondo de pollo
				fondo de ternera
				fumet
				garam masala
				granos de pimienta
				guindilla
				guindillas en vinagre
				harissa
				hinojo en grano
				jalapeños
				jalapeños en vinagre
				jengibre molido
				levadura nutricional
				limones en conserva
				mayonesa light
				mejorana
				mezcla de especias
				mezcla de hierbas
				miso
				mole
				mostaza antigua
				mostaza de Dijon
				orégano seco
				orégano seco de Grecia
				pan rallado integral
				paprika
				pasta de curry
				pasta de curry rojo
				pasta de curry verde
				pepinillos en vinagre
				perejil seco
				pimentón ahumado
				pimentón picante
				pimienta blanca
				pimienta de Cayena
				pimienta de Jamaica
				pimienta de Sichuan
				pimienta negra molida
				pimienta rosa
				pimienta verde
				pimientos en vinagre
				ras el hanout
				romero seco
				sal ahumada
				sal con ajo
				sal de mar
				sal fina
				sal gorda
				sal marina
				sal rosa del Himalaya
				sal yodada
				salsa agridulce
				salsa bechamel
				salsa brava
				salsa de chile
				salsa de chipotle
				salsa de curry
				salsa de ostras
				salsa de pescado
				salsa de soja baja en sal
				salsa de tomate
				salsa hoisin
				salsa holandesa
				salsa inglesa
				salsa pesto
				salsa rosa
				salsa tártara
				salsa teriyaki
				salsa Worcestershire
				salvia
				salvia seca
				sazonador
				semillas de cilantro
				semillas de hinojo
				semillas de mostaza
				sofrito
				sofrito en tarro
				sriracha
				tahini
				tomate seco
				tomates secos en aceite
				tomillo seco
				vinagre de arroz
				vinagre de Jerez
				vinagre de manzana
				vinagre de sidra
				vinagre de vino blanco
				vinagre de vino tinto
				vinagreta
				wasabi
				zaatar
				zumaque
			`,
		},
		examples: {
			fresh: `
				caldo casero
				caldo de pollo casero
				cebolla caramelizada
				Raita
				Salsa allioli
				salsa de ajo
				Salsa de tomate y albahaca
				Salsa de yogur con menta
				Salsa verde
			`,
			dry: `
				acei oliva
				aceit girasol
				aceit oliva
				aceite de limón
				aceite de orujo
				ajo crujiente
				ajo negro
				Aneto
				Borges
				Borges aceite
				bote grande de pepinillos
				botella de 5 l de aceite
				botella de aceite de oliva 1 l
				Calvé
				Calvé mayonesa
				Carbonell
				Carbonell aceite
				Carmencita
				cayena
				Chimichurri
				cinco especias
				condimento para pollo asado
				Crema de pimiento
				Crema de sésamo
				especias para tacos
				frasco de mayonesa
				Gallo caldo
				garrafa de aceite 5 l
				Heinz
				Heinz ketchup
				Hellmann’s
				Hojiblanca
				kétchup de tomate
				Kikkoman
				Knorr
				Knorr caldo
				Koipe
				Koipe aceite
				La Española aceite
				Lea & Perrins
				limón en conserva
				limones en salmuera
				Maggi
				Maggi caldo
				Maille
				mezcla de especias para carne
				mezcla de especias para pollo
				mezcla de hierbas para pizza
				mezcla para chili
				mezcla para paella
				mezcla para tacos
				mojo picón
				Musa mayonesa
				ñoras
				Orlando
				pasta de miso
				Pasta de sésamo
				Pesto de albahaca
				Pesto de pistacho
				Pesto de rúcula
				Pesto genovés
				pimienta negr
				pimineta negra
				Prima kétchup
				Romesco
				sal en escamas
				sal gruesa
				salsa césar
				Salsa chimichurri
				Salsa de cacahuete
				Salsa de cebolla
				Salsa de champiñón
				Salsa de chile dulce
				Salsa de chile picante
				Salsa de frutas
				Salsa de frutos rojos
				Salsa de lima
				Salsa de limón
				Salsa de mostaza y miel
				Salsa de naranja
				Salsa de pimienta
				Salsa de pimientos asados
				Salsa de sésamo
				Salsa de setas
				Salsa dulce chilli
				Salsa romesco
				sazonador de paella
				sazonador para arroz
				Sriracha Huy Fong
				Starlux
				Tabasco rojo
				Tahini de sésamo
				tarro de mayonesa 450 ml
				tubo de tomate concentrado
				un brik de caldo
				un cubito de caldo
				un tarro de pesto
				Viandox
				vinagr. jerez
				Ybarra
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Caramelos', quantity: 1, unit: 'piece', container: 'packet', aliases: ['gominolas', 'chuches'] },
			{ name: 'Cereales', quantity: 500, unit: 'g', container: 'packet', aliases: ['muesli', 'granola'] },
			{ name: 'Chocolate con leche', quantity: 150, unit: 'g' },
			{ name: 'Chocolate negro', quantity: 100, unit: 'g', aliases: ['chocolate'] },
			{ name: 'Crema de cacao', quantity: 400, unit: 'g', container: 'jar', aliases: ['Nocilla', 'Nutella'] },
			{ name: 'Galletas', quantity: 1, unit: 'piece', container: 'packet', aliases: ['galletas María'] },
			{ name: 'Helado', quantity: 900, unit: 'mL', state: 'frozen' },
			{ name: 'Magdalenas', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Mermelada', quantity: 350, unit: 'g', container: 'jar', aliases: ['mermelada de fresa'] },
			{ name: 'Miel', quantity: 500, unit: 'g', container: 'jar' },
			{
				name: 'Piña en su jugo',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['piña en almíbar', 'piña en lata'],
			},
			{ name: 'Turrón', quantity: 1, unit: 'piece', aliases: ['turrones'] },
		],
		names: {
			fresh: `
				buñuelos
				churros
				milhojas
				petisús
				profiteroles
				roscón de Reyes
				tarta de chocolate
				tarta de manzana
				tarta de queso
				tarta de Santiago
			`,
			frozen: `
				Calippo
				Cornetto
				granizado
				helado de chocolate
				helado de cookies
				helado de fresa
				helado de limón
				helado de nata
				helado de stracciatella
				helado de turrón
				helado de vainilla
				helado de yogur
				helado mochi
				Magnum
				polo de fresa
				polos
				sorbete de limón
				tarrina de helado
				tarta de queso congelada
				tarta helada
			`,
			dry: `
				amaretti
				arroz inflado
				baklava
				barquillos
				bizcocho
				bizcocho de limón
				bizcocho de yogur
				bolas de cereales
				bombón
				bombones
				brownie
				cabello de ángel
				calendario de adviento
				caramelos de café
				caramelos de menta
				cereales de chocolate
				cereales de desayuno
				cereales integrales
				cerezas en almíbar
				chicle
				chocolate blanco
				chocolate de cobertura
				chocolate para postres
				chupa chups
				cobertura de chocolate
				cóctel de frutas
				compota
				compota de manzana
				compota de pera
				confitura
				confitura de fresa
				copos de maíz
				copos de maíz tostados
				corn flakes
				crema de avellanas
				crema de cacao y avellanas
				delicias turcas
				donuts
				dulce de leche
				dulce de membrillo
				ensaimada
				Ferrero Rocher
				frutas en almíbar
				galletas con pepitas de chocolate
				galletas de avena
				galletas de chocolate
				galletas de jengibre
				galletas de mantequilla
				galletas digestive
				galletas integrales
				galletas Oreo
				galletas rellenas
				gelatina
				gelatina de sobre
				gelatina en polvo
				granola de chocolate
				halva
				Haribo
				jarabe de maíz
				Kinder
				Kit Kat
				Lacasitos
				macedonia en lata
				mandarinas en almíbar
				mantecados
				marrón glacé
				mazapán
				melaza
				melocotón en almíbar
				melocotón en lata
				melocotones en almíbar
				mermelada de albaricoque
				mermelada de frambuesa
				mermelada de melocotón
				mermelada de naranja
				miel de azahar
				miel de castaño
				miel de flores
				miel de romero
				muesli de frutas
				nubes
				ositos de goma
				palmeras
				palmeras de chocolate
				palmeras de hojaldre
				pandoro
				panettone
				peladillas
				pepitas de chocolate
				peras en almíbar
				peras en lata
				piruletas
				polvorón
				polvorones
				regaliz
				rodajas de piña en almíbar
				sirope de agave
				sirope de arce
				sirope de chocolate
				stollen
				turrón de Alicante
				turrón de chocolate
				turrón de Jijona
			`,
		},
		examples: {
			fresh: `
				bizcocho de aceite de oliva
				bizcocho de limón casero
				bizcocho de manzana
				bizcocho de plátano
				bizcocho de zanahoria
				brownie casero
				cheesecake
				crepes de nutella
				ensalada de frutas
				gofres
				leche frita
				Macedonia de frutas
				Macedonia de frutas frescas
				Macedonia fresca
				magdalenas caseras
				pancakes
				pancakes de avena
				pastel de chocolate
				pastel de frutas
				pastel de limón
				pastel de manzana
				pastel de nata
				pastel de yogur
				pastel de zanahoria
				tarta de almendra
				tarta de chocolate y naranja
				tarta de fresas
				tarta de frutas
				tarta de galleta
				tarta de galleta y chocolate
				tarta de hojaldre
				tarta de la abuela
				tarta de limón
				tarta de manzana casera
				tarta de manzana y canela
				tarta de mousse de chocolate
				tarta de nata
				tarta de nata y chocolate
				tarta de queso al horno
				tarta de queso y frutos rojos
				tarta de Santiago casera
				tarta de tres leches
				tarta de yogur
				tarta de zanahoria
				tarta Sacher
				torrijas
				torrijas caseras
				tortitas americanas
				tres leches
				waffles
			`,
			frozen: `
				Ben & Jerry’s
				churros congelados
				Frigo
				Frigo helado
				Frigo polo
				gofres congelados
				granizado de fresa
				granizado de limón
				Häagen-Dazs
				helado casero
				helado de café
				helado de limón casero
				helado de pistacho
				polos de limón
				sorbete de fresa
				sorbete de naranja
			`,
			dry: `
				After Eight
				Algodón de azúcar
				almendrado
				Almendras con azúcar
				Almendras con chocolate
				almendras garrapiñadas
				Arándanos con chocolate
				Artiach
				Artiach Chocolate
				avellanas con chocolate
				Bayas de goji con chocolate
				Bazooka
				Bazooka chicle
				Belvita
				bizcocho casero
				bizcocho de almendra
				bizcocho de avena
				bizcocho de chocolate
				bizcocho de naranja
				bizcocho de yogur de limón
				bizcocho marmolado
				blondie
				Bolas de azúcar
				Bollycao
				Bombón Rocher
				boniatillo
				Bounty
				brownie de chocolate
				cabello de ángel en lata
				cabello de calabaza
				Cacahuetes con chocolate
				Cacahuetes garrapiñados
				Caramelo blando
				Caramelo líquido
				Caramelo para tartas
				Caramelos balsámicos
				Caramelos de eucalipto
				Caramelos de fruta
				Caramelos de goma
				Caramelos de limón
				Caramelos de miel
				Celebrations
				cerezas al marrasquino
				cerezas confitadas
				Cheerios
				Chicle de fresa
				Chicle de menta
				Chicles sin azúcar
				Chimos
				Chiquilín
				Chocapic
				chocolate con almendras
				chocolte
				Chuches ácidas
				Chuches de colores
				Chuches de fresa
				Chuches de frutas
				Chupa Chups de fresa
				Chupa chups de piruleta
				Chupa Chups Mega
				Coco Pops
				compota de ciruela
				compota de frutas
				compota de frutos rojos
				compota de manzana sin azúcar
				Confites
				Confites de colores
				Conguitos
				cookies
				cookies con pepitas de chocolate
				cookies de chocolate
				Côte d’Or
				crema de almendra
				crema de anacardos
				Crema de avellanas y cacao
				crema de cacahuete
				crema de cacahuete crujiente
				Crema de cacahuete y chocolate
				crema de castañas
				crema de frutas
				Crema de nueces
				crema de pistacho
				Cuétara
				Cuétara galletas
				Cuétara maría
				cupcake
				Digestive
				Donettes
				Donuts Bimbo
				Donuts de chocolate
				Donuts Donettes
				Donuts glaseados
				Donuts Panrico
				Dubble Bubble
				dulce de batata
				dulce de calabaza
				dulce de higo
				Dulcesol
				Dulcesol bombones
				Dulcesol galletas
				El Almendro
				Ferrero
				Filipinos
				Fini
				Fini gominolas
				Flanín
				Fontaneda
				Fontaneda galletas
				Fresas con chocolate
				Fresquitos
				Frosties
				Fruittella
				Frutas con chocolate
				frutas confitadas
				galetas
				galletas caseras
				galletas con pepitas
				galletas de canela
				galletas de limón
				Galletas de limón con miel
				Galletas de manteca
				galletas de nata
				Garrapiñadas
				Goma de mascar
				Gominolas ácidas
				Gominolas de cola
				Gominolas de fresa
				Gominolas sin azúcar
				Grageas de chocolate
				guirlache
				Gullón
				Gullón digestive
				Gullón María
				Halls
				Haribo Goldbears
				Haribo Ositos
				Hollywood chewing-gum
				Huesitos
				huevos de Pascua
				Juanola
				Kellogg’s
				Kellogg’s Chocapic
				Kellogg’s Corn Flakes
				Kinder Bueno
				Kinder Chocolate
				Kinder Maxi
				Kinder Pinguí
				Kinder Sorpresa
				Kinder Surprise
				KitKat
				Knoppers
				Lacasitos de chocolate
				Lacasitos Tubo
				Lentejas de chocolate
				Lindor
				Lindt
				Lotus Speculoos
				M&M’s
				magdalenas de arándanos
				magdalenas de chocolate
				Maltesers
				mantecado casero
				Mantecados de Antequera
				Mantecados de manteca
				mantequilla de almendra
				Mantequilla de anacardo
				Mantequilla de avellana
				mantequilla de cacahuete
				Mantequilla de cacahuete crujiente
				Mantequilla de cacahuete natural
				Mars
				Martínez magdalenas
				membrillo en dulce
				Mentos
				Merci
				merengue
				mermelada casera
				mermelada de higo
				mermelada de naranja amarga
				mermelada de tomate
				mermelada light
				mermelada sin azúcar
				mermelda de fresa
				mezcla de cereales
				miel con canela
				Miguelañez
				Milka
				Milka chocolate con leche
				Milka Oreo
				Milky Way
				Mon Chéri
				muffin de chocolate
				muffins
				muffins de arándanos
				Nature Valley
				Nestlé Jungly
				Nocilla de cacao
				Nocilla de chocolate
				Nocilla Pro
				Nubes de azúcar
				nueces caramelizadas
				Nueces con miel
				Oreo
				Oreo chocolate
				pan de especias
				pan de especias de Navidad
				pan de higo
				pan de jengibre
				paquete familiar de galletas
				Pasta de almendra
				Pasta de almendra y chocolate
				Pasta de avellana
				Pasta de cacahuete
				Pasta de pistacho
				pastelitos
				Pastillas de menta
				Peladillas de almendra
				Peladillas de chocolate
				Phoskitos
				piel de naranja confitada
				piruleta de fresa
				Piruletas de chocolate
				Piruletas de limón
				Plátano con chocolate
				polvorón casero
				Príncipe galletas
				Quality Street
				Raffaello
				Regaliz de anís
				Regaliz negro
				Regaliz rojo
				relleno de frutas
				Ricola
				roscos de vino
				Salsa de caramelo
				Salsa de chocolate
				Salsa de fresa
				sirope de caramelo
				Sirope de caramelo para tarta
				sirope de caramelo salado
				Skittles
				Smarties
				Snickers
				Solano caramelos
				Special K
				strudel
				strudel de manzana
				Suchard turrón
				Sugus
				Sugus caramelos
				Sugus de fresa
				tableta de chocolate 100 g
				Tic Tac
				Toblerone
				Tortas de aceite
				Tortas de aceite de Cazorla
				Tortas de aceite de Lucena
				Tosta Rica
				turrón casero
				Twix
				un paquete de galletas
				Valor chocolate
				Werther’s Original
			`,
		},
	},
	snacks: {
		usual: [
			{
				name: 'Aceitunas',
				quantity: 350,
				unit: 'g',
				container: 'jar',
				aliases: ['olivas', 'aceitunas verdes', 'aceitunas negras'],
			},
			{ name: 'Almendras', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Anacardos', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Cacahuetes', quantity: 200, unit: 'g', container: 'packet', aliases: ['maní', 'cacahuates'] },
			{ name: 'Guacamole', quantity: 200, unit: 'g', state: 'fresh' },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh' },
			{ name: 'Nueces', quantity: 200, unit: 'g', container: 'packet', aliases: ['nuez'] },
			{ name: 'Palomitas', quantity: 1, unit: 'piece', container: 'packet' },
			{
				name: 'Patatas fritas',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['patatas de bolsa', 'papas fritas'],
			},
			{ name: 'Pipas', quantity: 1, unit: 'piece', container: 'packet', aliases: ['pipas de girasol'] },
		],
		names: {
			dry: `
				aceitunas gordal
				aceitunas kalamata
				aceitunas manzanilla
				aceitunas rellenas
				aceitunas rellenas de anchoa
				almendras crudas
				almendras laminadas
				almendras marcona
				almendras tostadas
				altramuces
				aperitivos de maíz
				avellanas
				avellanas tostadas
				bolitas de arroz
				bolitas de maíz
				cacahuetes salados
				cacahuetes tostados
				cecina de vacuno en tiras
				Cheetos
				chía
				chicharrones
				cortezas de cerdo
				Doritos
				frutos secos
				frutos secos naturales
				frutos secos salados
				frutos secos tostados
				ganchitos
				gusanitos
				Lay’s
				maíz para palomitas
				mix de frutos secos
				nueces de Macadamia
				nueces peladas
				palomitas de microondas
				palomitas dulces
				pan de gambas
				patatas chips
				patatas fritas de bolsa
				patatas fritas de bolsa sabor queso
				patatas onduladas
				piñones
				pipas de calabaza
				pipas saladas
				pistachos
				pistachos tostados
				Pringles
				Ruffles
				semillas de chía
				semillas de girasol
				semillas de lino
				semillas de sésamo
				sésamo
				snacks de maíz
			`,
		},
		examples: {
			fresh: `
				baba ganoush
				castañas asadas
				Crema de aguacate
				Crema de berenjena
				hummus de garbanzo
				tzatziki
			`,
			dry: `
				3D Bugles
				Almendras con sal
				Bolsa de maíz frito
				bote de aceitunas 300 g
				Bugles
				cacahuetes con miel
				cacahuetes fritos
				Cacahuetes japoneses con wasabi
				cebolla frita crujiente
				Cheetos de queso
				Cheetos Pandilla
				chips de coco
				chips de kale
				chips de manzana
				chips de plátano
				chips de remolacha
				chips de zanahoria
				cortezas
				Crackers
				Crackers integrales
				Crema de aceitunas
				Crema de aceitunas negras
				crujientes de cebolla
				Doritos de queso
				Doritos picante
				Fritos
				Galletas crackers
				Galletas de agua
				Galletas de aperitivo
				Galletas Ritz
				Galletas saladas
				Galletas saladas integrales
				Ganchitos de queso
				Ganchitos picantes
				Grefusa
				Gublins
				Gusanitos de maíz
				kikos
				Lays de jamón
				Lays de sal
				Maní salado
				Maní tostado
				Matutano
				Matutano patatas
				mezcla de frutos secos
				mezcla de frutos secos y frutas
				mezcla de frutos secos y pasas
				mezcla de semillas
				Mezcla de semillas para ensalada
				mix de nueces
				nachos
				Nueces de Brasil
				palitos salados
				Paté de aceitunas
				Piñones pelados
				Piñones tostados
				Pipas de girasol con sal
				Pipas de melón
				Pipas de sandía
				Pipas Facundo
				Pipas peladas
				Pipas tostadas
				Pistachos con sal
				Pistachos salados
				Pringles de cebolla
				Pringles de paprika
				Risketos
				Ritz
				Ruffles de queso
				Semillas de amapola
				Semillas de calabaza
				Semillas de cáñamo
				Semillas de girasol peladas
				Semillas mixtas
				Tapenade
				Tapenade negra
				Tapenade verde
				Triscuit
				Tuc
				Tyrrells
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Agua', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['agua mineral'] },
			{ name: 'Café molido', quantity: 250, unit: 'g', container: 'packet', aliases: ['café'] },
			{ name: 'Café soluble', quantity: 200, unit: 'g', container: 'jar', aliases: ['Nescafé'] },
			{ name: 'Cápsulas de café', quantity: 10, unit: 'piece' },
			{ name: 'Cava', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Cerveza', quantity: 6, unit: 'piece', container: 'box' },
			{
				name: 'Infusiones',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['infusión', 'manzanilla', 'poleo menta'],
			},
			{ name: 'Refresco de cola', quantity: 2000, unit: 'mL', container: 'bottle', aliases: ['Coca-Cola', 'cola'] },
			{ name: 'Té', quantity: 1, unit: 'piece', container: 'packet', aliases: ['té negro', 'té verde'] },
			{ name: 'Tónica', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Vino blanco', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Vino tinto', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['vino'] },
			{
				name: 'Zumo de naranja',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				aliases: ['zumo', 'jugo de naranja'],
			},
		],
		names: {
			fresh: `
				kombucha
				zumo de naranja natural
				zumo de naranja refrigerado
				zumo refrigerado
			`,
			dry: `
				7up
				agua con gas
				agua de coco
				agua de manantial
				agua mineral con gas
				agua mineral natural
				agua sin gas
				agua tónica
				Angostura
				anís
				anís del Mono
				Aquarius
				armañac
				Baileys
				bebida energética
				bebida isotónica
				brandy
				cacao soluble
				Cacaolat
				café de cápsulas
				café descafeinado
				café en grano
				café instantáneo
				café molido descafeinado
				cápsulas de café compatibles
				cerveza de jengibre
				cerveza de trigo
				cerveza lager
				cerveza negra
				cerveza rubia
				cerveza sin alcohol
				cerveza sin gluten
				cerveza tostada
				champán
				chocolate a la taza
				chocolate en polvo
				Coca-Cola Zero
				Cointreau
				coñac
				Fanta
				Fanta de naranja
				gin
				ginebra
				ginger ale
				ginger beer
				granadina
				hidromiel
				horchata
				horchata de chufa
				jarabe de granadina
				Kas
				Kas limón
				licor
				licor de café
				licor de hierbas
				licor de naranja
				limonada
				Limoncello
				matcha
				mezcal
				mojito
				Monster
				néctar
				néctar de albaricoque
				néctar de melocotón
				orujo
				pacharán
				Pepsi
				piña colada
				prosecco
				Red Bull
				refresco
				ron
				ron añejo
				rooibos
				sake
				sangría
				Schweppes
				sidra
				sidra natural
				sirope de frambuesa
				sirope de fresa
				sirope de grosella
				sirope de limón
				sirope de menta
				sirope de vainilla
				Sprite
				té blanco
				té chai
				té de frutas
				té de jazmín
				té de menta
				té earl grey
				té matcha
				té rooibos
				tequila
				tila
				tinto de verano
				vermú
				vermut
				vino de Rioja
				vino dulce
				vino espumoso
				vino rosado
				vino verdejo
				vodka
				whisky
				zumo de arándanos
				zumo de frutas tropicales
				zumo de granada
				zumo de lima
				zumo de limón
				zumo de limón concentrado
				zumo de manzana
				zumo de melocotón
				zumo de piña
				zumo de pomelo
				zumo de tomate
				zumo de uva
				zumo multifrutas
			`,
		},
		examples: {
			fresh: `
				agua con limón
				Agua de pepino
				café cold brew
				café con hielo
				café con leche
				café frío
				cold brew
				Innocent
				Kéfir de agua
				Kombucha de jengibre
				limonada casera
				limonada de limón
				Smoothie de frutos rojos
				Smoothie de plátano
				Smoothie verde
				Zumo de apio
				Zumo de jengibre
				zumo de naranja con pulpa
				Zumo de remolacha
				Zumo de zanahoria
				Zumo detox
				Zumo verde
			`,
			dry: `
				6 botellines de cerveza
				Absolut
				Agua de aloe vera
				Agua de cebada
				agua de coco en brik
				agua de coco natural
				Agua de hibisco
				Agua de jamaica
				agua de limón
				Albariño
				Alhambra
				Alhambra cerveza
				Amaretto
				Ambar
				Aperol
				Bacardi
				Baileys Original
				Ballantine’s
				Bebida de cola light
				Bebida de fresa
				Bebida de frutas
				Bebida de jengibre
				Bebida de limón
				Bebida de naranja
				Bebida sin alcohol
				Beefeater
				Bezoya
				bidón de agua 5 l
				Bifrutas
				bolsitas de manzanilla
				bolsitas de té
				Bombay Sapphire
				Bonka
				botella de agua 1,5 l
				botella de vino de 75 cl
				botellín de cerveza
				brandy de Jerez
				Budweiser
				Cabernet Sauvignon
				cacao Cola Cao
				Cacaolat de fresa
				Cacaolat Original
				café americano
				café arábica
				café con leche en brik
				café de Colombia
				café de Etiopía
				café de puchero
				café de sobre
				café en cápsulas
				café robusta
				café torrefacto
				café torrefacto molido
				caja de 20 sobres de té
				Campari
				Capri-Sun
				cápsulas de cacao
				cápsulas de café Nespresso
				cápsulas Dolce Gusto
				Captain Morgan
				Carlsberg
				Cervezas Alhambra
				Chardonnay
				Chianti
				clara
				Coca
				Coca Zero
				Coca-Cola light
				Coca-Cola sin azúcar
				Cola Cao
				Cola Cao Antiox
				Cola Cao efecto frío
				Cola Cao Light
				Cola Cao Varietés
				Colacao
				Corona
				Cruzcampo
				Desperados
				Dolce Gusto
				Don Simón
				Don Simón blanco
				Don Simón tinto
				Estrella Damm
				Estrella Galicia
				Evian
				Fanta limón
				Fanta naranja
				Font Vella
				Fuze Tea
				Gatorade
				Get 27
				Gewurztraminer
				Gordon’s
				Grand Marnier
				Guinness
				hard seltzer
				Havana Club
				Heineken
				horchata de avena
				Hornimans
				Illy
				infusión de frutos rojos
				infusión de jengibre
				infusión de limón
				infusión de manzanilla
				infusión de menta
				infusión de tila
				Jack Daniel’s
				Jägermeister
				jarabe de flor de saúco
				jarabe de fresa
				jarabe de limón
				jarabe de menta
				Jerez
				Johnnie Walker
				Kronenbourg
				Kusmi Tea
				La Casera
				Lambrusco
				Lanjarón
				Larios
				Lavazza
				Leffe
				Licor 43
				Lipton
				Lipton Ice Tea
				Lipton té negro
				Mahou
				Mahou cinco estrellas
				Malibu
				Marcilla
				Martini
				Martini blanco
				Merlot
				Mogu Mogu
				Monster Energy
				moscatel
				mosto
				Nescafé Dolce Gusto
				Nescafé soluble
				Nespresso
				Nesquick
				Nesquik
				Nesquik de fresa
				Nesquik en polvo
				Nestea
				Ovomaltine
				paquete de café 250 g
				Passoã
				Pepsi Max
				Peroni
				Perrier
				Pinot grigio
				Pinot noir
				Pompadour
				Porto
				Powerade
				Ramune
				Ribera del Duero
				Riesling
				Rioja
				Rueda
				Saimaza
				San Miguel
				San Pellegrino
				Sauvignon
				Schweppes Ginger Ale
				Schweppes tónica
				Senseo
				sirope de coco
				sirope de flor de saúco
				sirope de frutas del bosque
				sirope de jengibre
				sirope de limón natural
				sirope de limón para cócteles
				sirope de naranja
				sirope de rosa
				Smirnoff
				Solán de Cabras
				Sprite Zero
				Starbucks
				Stella Artois
				Syrah
				Tassimo
				té de limón
				té en bolsitas
				té helado
				té helado de limón
				té verde con limón
				Tempranillo
				Trina
				Tropicana
				Twinings
				Verdejo
				Vichy
				Vichy Catalán
				Vittel
				Volvic
				Zumo de aloe vera
				zumo de coco
				zumo de manzana con pulpa
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Bolsas de basura', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Champú', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Detergente', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['detergente para la ropa'] },
			{ name: 'Estropajos', quantity: 1, unit: 'piece', container: 'packet', aliases: ['esponjas'] },
			{ name: 'Jabón de manos', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['jabón'] },
			{ name: 'Lavavajillas', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['jabón de platos', 'Fairy'] },
			{ name: 'Lejía', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Papel de aluminio', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Papel de cocina', quantity: 1, unit: 'piece', container: 'roll', aliases: ['rollo de cocina'] },
			{ name: 'Papel higiénico', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Pasta de dientes', quantity: 1, unit: 'piece', aliases: ['dentífrico'] },
			{
				name: 'Pastillas para el lavavajillas',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['pastillas de lavavajillas'],
			},
			{ name: 'Servilletas', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Suavizante', quantity: 1, unit: 'piece', container: 'bottle' },
		],
		names: {
			dry: `
				abono para plantas
				abrillantador
				aceite de masaje
				aceite de motor
				aceites esenciales
				acondicionador
				alcoholímetro
				alfombrilla de baño
				algodón
				alimento para pájaros
				almohada
				alpiste
				ambientador
				amoníaco
				antimosquitos
				antipolillas
				apósitos para ampollas
				árbol de Navidad
				arena de gato
				arena para gatos
				aspirina
				auriculares
				autobronceador
				bálsamo labial
				bastoncillos de algodón
				bayeta
				betún
				biberones
				bolígrafos
				bolsa de agua caliente
				bolsas de cierre
				bolsas de congelación
				bolsas para congelar
				bombillas
				bombillas LED
				bragas menstruales
				bufanda
				calcetines
				calculadora
				camiseta
				cápsulas de lavavajillas
				carbón para barbacoa
				cargador
				cartucho de tinta
				cepillo de dientes
				cerillas
				champú antipiojos
				chupete
				cigarrillos
				cinta adhesiva
				collar antipulgas
				colonia
				colorete
				comida para gatos
				comida para peces
				comida para perros
				complementos alimenticios
				compresas
				compresas para incontinencia
				copa menstrual
				cordel de cocina
				correa para perros
				crema de manos
				crema depilatoria
				crema hidratante
				crema para el pañal
				crema solar
				cuaderno
				cubiertos desechables
				delineador de ojos
				descongelante
				desinfectante
				desodorante
				detergente lavavajillas
				detergente para ropa
				discos de lactancia
				edredón
				enjuague bucal
				esmalte de uñas
				esponjas de cocina
				estropajo de acero
				fertilizante
				film de cocina
				film transparente
				flores
				fregona
				gafas de sol
				gel de afeitar
				gel de ducha
				globos
				gomas para el pelo
				gomina
				gotas nasales
				guantes de cocina
				guantes de látex
				guantes desechables
				guirnalda de luces
				heno
				herbicida
				hilo dental
				ibuprofeno
				insecticida
				jabón líquido de manos
				jarabe para la tos
				juguete
				lápices
				lentillas
				leña
				lima de uñas
				limpiacristales
				limpiador de suelos
				limpiador multiusos
				limpiaparabrisas
				líquido de lentillas
				magnesio en comprimidos
				maquillaje
				maquinilla de afeitar
				máscara de pestañas
				mechero
				medias
				memoria USB
				pajitas
				palillos
				pañales
				paño de microfibra
				paños de cocina
				pañuelos
				pañuelos de papel
				papel de horno
				papel de impresora
				papel de regalo
				papel vegetal
				paracetamol
				paraguas
				pastillas de encendido
				pegamento
				pellets de madera
				percarbonato
				perchas
				perfume
				pienso para gatos
				pienso para perros
				pilas
				pilas AA
				pintalabios
				pinzas de depilar
				pinzas de la ropa
				platos desechables
				polvos de talco
				preservativos
				protegeslips
				quitaesmalte
				quitagrasas
				quitamanchas
				ramo de flores
				regleta
				repelente de mosquitos
				ropa de cama
				ropa interior
				sal para lavavajillas
				sartén
				semillas de césped
				semillas de tomate
				servilletas de papel
				silicona
				snacks para perros
				sobres
				sombra de ojos
				sustrato para plantas
				tabaco
				tacos de pared
				tampones
				tarjeta de memoria
				termómetro
				test de embarazo
				tijeras
				tiritas
				toallas de baño
				toallitas
				toallitas húmedas
				toallitas para bebé
				tornillos
				trampas para ratones
				vasos desechables
				velas
				vitaminas
			`,
		},
		examples: {
			dry: `
				4 rollos de papel
				abrigo
				Affinity
				aftershave
				Air Wick
				alargador
				Albal papel
				Almax
				Ambi Pur
				antical
				archivador
				Ausonia
				Avène
				Axe
				baberos
				bañador
				baraja de cartas
				Barbie
				bata
				batidora
				Baygon
				Bepanthen
				Betadine
				Bic
				Binaca
				Bloom insecticida
				bolsas de basura 30 l
				bragas
				brita
				brocha
				Byly
				cacerola
				calefactor
				Calgon
				calzoncillos
				camisa
				Carmex
				carpeta
				cartera
				cazuela
				celo
				cenicero
				cepillo de pelo
				CeraVe
				cesto de la ropa
				champú 400 ml
				champú en seco
				chaqueta
				Chicco pañales
				cinta de carrocero
				clips
				cojín
				colador
				colchón
				Colhogar
				Colon detergente
				comedero
				cordones
				cortinas
				costurero
				Cristasol
				cubiertos
				cubo
				cubo de basura
				Cucal
				cuchillos
				Dash
				delantal
				Deliplus
				deshumidificador
				despertador
				detergente 2 l
				Dodot
				Don Limpio
				Duracell
				Elmex
				Elseve
				Energizer
				ensaladera
				escalera
				escoba
				espejo
				Estrella limpiador
				etiquetas
				Eucerin
				Evax
				exfoliante
				falda
				Finish
				flor de Pascua
				Flor suavizante
				Foxy papel
				Frenadol
				funda de almohada
				funda nórdica
				gafas de lectura
				ganchos adhesivos
				Garnier
				gel de ducha 750 ml
				gelocatil
				geranios
				goma de borrar
				gorro
				grapadora
				guantes de lana
				Head & Shoulders
				Heno de Pravia
				hervidor
				Hot Wheels
				hueso para perro
				Huggies
				incienso
				iPhone
				jersey
				juego de mesa
				KH-7
				L’Oréal
				La Roche-Posay
				laca
				Lactovit
				lámpara
				lavavajillas 1 l
				lavavajillas en pastillas
				lazo de regalo
				leggings
				Lego
				libro
				libro para colorear
				Licor del Polo
				linterna
				Listerine
				lubricante
				Magno gel
				maleta
				manguera
				manta
				mantel
				marco de fotos
				martillo
				mascarilla capilar
				mascarilla facial
				masilla
				Maybelline
				Mimosín
				mochila
				molde para bizcocho
				Moussel
				Mr. Proper
				muñeca
				Mussvital
				Nana
				Nenuco
				Norit
				olla exprés
				Oraldine
				pack de 12 rollos
				pantalón
				Pantene
				Parodontax
				pastillero
				Pato WC
				Pattex
				peine
				peluche
				Philips Hue
				pijama
				pintura
				plancha
				planta de interior
				plantillas
				plastilina
				platos
				Playmobil
				post-it
				Pritt
				Pronto limpiador
				puzle
				Raid
				rascador
				recogedor
				regla
				reloj
				Renova
				revista
				Rexona
				Rexona Men
				rodillera
				rosas
				rotuladores
				sábana bajera
				sacapuntas
				salvamanteles
				Sanex
				Sanytol
				Sensodyne
				sérum
				Signal
				Skip
				Spontex
				Stabilo
				suavizante 1,5 l
				subrayadores
				sudadera
				sujetador
				tabla de cortar
				tabla de planchar
				taladro
				tarjeta regalo
				tazas
				Tena Lady
				tendedero
				tensiómetro
				termo
				tijeras de podar
				Timotei
				típex
				Tiritas Hansaplast
				tónico facial
				tostadora
				tupperware
				Ultima pienso
				uñas postizas
				vaqueros
				Varta
				vasos
				Veet
				ventilador
				vestido
				vibrador
				Vicks Vaporub
				vigilabebés
				WD-40
				Wilkinson
				Wipp Express
				zapatillas
				zapatos
				Ziploc
			`,
		},
	},
};
