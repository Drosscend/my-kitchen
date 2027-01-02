import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const dutchProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Aardappelen', quantity: 1000, unit: 'g', aliases: ['aardappel', 'piepers'] },
			{ name: 'Andijvie', quantity: 1, unit: 'piece' },
			{ name: 'Asperges', quantity: 500, unit: 'g', aliases: ['witte asperges'] },
			{ name: 'Aubergine', quantity: 1, unit: 'piece' },
			{ name: 'Avocado’s', quantity: 2, unit: 'piece', aliases: ['avocado'] },
			{ name: 'Bietjes', quantity: 500, unit: 'g', aliases: ['bieten', 'biet', 'rode bieten', 'kroten'] },
			{ name: 'Bleekselderij', quantity: 1, unit: 'piece', aliases: ['selderij', 'selderie'] },
			{ name: 'Bloemkool', quantity: 1, unit: 'piece' },
			{ name: 'Boerenkool', quantity: 300, unit: 'g' },
			{ name: 'Bosui', quantity: 1, unit: 'piece', aliases: ['lente-ui', 'bosuien', 'lente-uitjes'] },
			{ name: 'Broccoli', quantity: 1, unit: 'piece' },
			{ name: 'Champignons', quantity: 250, unit: 'g', aliases: ['paddenstoelen'] },
			{ name: 'Cherrytomaten', quantity: 250, unit: 'g', aliases: ['snoeptomaten', 'tomaatjes', 'kerstomaten'] },
			{ name: 'Courgettes', quantity: 2, unit: 'piece' },
			{
				name: 'Diepvriesspinazie',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['diepvries spinazie', 'spinazie à la crème'],
			},
			{
				name: 'Doperwten',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['doperwtjes', 'erwtjes', 'erwten', 'diepvrieserwten'],
			},
			{ name: 'Gemengde sla', quantity: 150, unit: 'g', aliases: ['slamix', 'salade'] },
			{ name: 'Groentemix', quantity: 450, unit: 'g', aliases: ['roerbakgroente', 'wokgroente', 'roerbakmix'] },
			{ name: 'IJsbergsla', quantity: 1, unit: 'piece' },
			{ name: 'Knoflook', quantity: 1, unit: 'piece' },
			{ name: 'Komkommer', quantity: 1, unit: 'piece' },
			{ name: 'Kropsla', quantity: 1, unit: 'piece', aliases: ['sla', 'botersla'] },
			{ name: 'Maïskolven', quantity: 2, unit: 'piece', aliases: ['maïskolf'] },
			{
				name: 'Paprika’s',
				quantity: 3,
				unit: 'piece',
				aliases: ['paprika', 'rode paprika', 'gele paprika', 'groene paprika'],
			},
			{ name: 'Pompoen', quantity: 1, unit: 'piece', aliases: ['flespompoen'] },
			{ name: 'Prei', quantity: 2, unit: 'piece', aliases: ['preien'] },
			{ name: 'Radijs', quantity: 1, unit: 'piece', aliases: ['radijsjes'] },
			{ name: 'Rode kool', quantity: 1, unit: 'piece' },
			{ name: 'Rode uien', quantity: 3, unit: 'piece', aliases: ['rode ui'] },
			{ name: 'Rucola', quantity: 75, unit: 'g' },
			{ name: 'Sjalotten', quantity: 250, unit: 'g', aliases: ['sjalot', 'sjalotjes'] },
			{ name: 'Sperziebonen', quantity: 400, unit: 'g', aliases: ['boontjes', 'haricots verts'] },
			{ name: 'Spinazie', quantity: 300, unit: 'g' },
			{ name: 'Spitskool', quantity: 1, unit: 'piece' },
			{ name: 'Spruitjes', quantity: 500, unit: 'g', aliases: ['spruiten'] },
			{ name: 'Tomaten', quantity: 500, unit: 'g', aliases: ['tomaat', 'trostomaten'] },
			{ name: 'Uien', quantity: 1000, unit: 'g', aliases: ['ui', 'uitjes', 'gele uien'] },
			{ name: 'Witlof', quantity: 500, unit: 'g', aliases: ['witloof'] },
			{
				name: 'Worteltjes',
				quantity: 500,
				unit: 'g',
				aliases: ['wortelen', 'wortel', 'winterpeen', 'peen', 'bospeen'],
			},
			{ name: 'Zoete aardappelen', quantity: 1000, unit: 'g', aliases: ['zoete aardappel', 'bataat'] },
			{ name: 'Zuurkool', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				aardperen
				artisjok
				babyspinazie
				bakaardappelen
				bos radijs
				bruine champignons
				butternut
				butternutsquash
				cantharellen
				cherrytomaatjes
				chinese kool
				cocktailtomaten
				gele ui
				groene asperges
				jalapeno
				kastanjechampignons
				kiemen
				kleine aardappelen
				knolselderij
				koolrabi
				kruimige aardappelen
				krulsla
				mini komkommer
				mini paprika
				nieuwe aardappelen
				oesterzwammen
				pak choi
				paksoi
				pastinaak
				peultjes
				portobello
				postelein
				puntpaprika
				raapstelen
				rode biet
				rode peper
				romanesco
				romeinse sla
				savooiekool
				schorseneer
				schorseneren
				shiitake
				snijbiet
				snijbonen
				spaanse peper
				spaghettipompoen
				spitspaprika
				sugar snaps
				taugé
				tuinbonen
				tuinerwten
				vastkokende aardappelen
				veldsla
				venkel
				waterkers
				witte champignons
				witte kool
				witte ui
				zeekraal
			`,
			frozen: `
				diepgevroren broccoli
				diepgevroren champignons
				diepgevroren doperwten
				diepgevroren mais
				diepgevroren paprika
				diepgevroren prei
				diepgevroren sperziebonen
				diepgevroren spinazie
				diepgevroren spruitjes
				diepgevroren ui
				diepgevroren wokgroente
				diepvries andijvie
				diepvries asperges
				diepvries aubergine
				diepvries bloemkool
				diepvries bloemkoolroosjes
				diepvries boerenkool
				diepvries broccoli
				diepvries broccoliroosjes
				diepvries champignons
				diepvries courgette
				diepvries doperwten
				diepvries doperwtjes
				diepvries erwten en wortel
				diepvries groentemix
				diepvries mais
				diepvries paprika
				diepvries peultjes
				diepvries prei
				diepvries rode kool
				diepvries snijbonen
				diepvries sperziebonen
				diepvries sperzieboontjes
				diepvries spinazieblokjes
				diepvries spruitjes
				diepvries tuinbonen
				diepvries ui
				diepvries wokgroenten
				diepvries wortel
			`,
		},
		examples: {
			fresh: `
				aardapelen
				aardappelen gekookt
				auberginen
				courgettenoedels
				courgetti
				gekookte aardappelen
				gekookte aardappelen zak
				krieltjes
				parika
				rodekool
				stamppotaardappelen
			`,
			frozen: `
				bloemkoolrijst
				bloemkoolrijst diepvries
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Aardbeien', quantity: 400, unit: 'g', aliases: ['aardbei'] },
			{ name: 'Ananas', quantity: 1, unit: 'piece' },
			{ name: 'Appels', quantity: 1000, unit: 'g', aliases: ['elstar', 'jonagold'] },
			{ name: 'Bananen', quantity: 5, unit: 'piece', aliases: ['banaan'] },
			{ name: 'Blauwe bessen', quantity: 125, unit: 'g', aliases: ['blauwe bes', 'bosbessen'] },
			{ name: 'Bramen', quantity: 125, unit: 'g', aliases: ['braam'] },
			{ name: 'Citroenen', quantity: 3, unit: 'piece', aliases: ['citroen'] },
			{ name: 'Druiven', quantity: 500, unit: 'g', aliases: ['druif', 'witte druiven', 'blauwe druiven'] },
			{ name: 'Frambozen', quantity: 125, unit: 'g', aliases: ['framboos'] },
			{ name: 'Kersen', quantity: 500, unit: 'g', aliases: ['kers'] },
			{ name: 'Kiwi’s', quantity: 6, unit: 'piece', aliases: ['kiwi'] },
			{ name: 'Limoenen', quantity: 2, unit: 'piece', aliases: ['limoen'] },
			{ name: 'Mandarijnen', quantity: 1000, unit: 'g', aliases: ['mandarijn', 'clementines'] },
			{ name: 'Mango', quantity: 1, unit: 'piece', aliases: ['mango’s'] },
			{ name: 'Meloen', quantity: 1, unit: 'piece', aliases: ['galiameloen', 'cantaloupe'] },
			{ name: 'Peren', quantity: 1000, unit: 'g', aliases: ['peer', 'conference'] },
			{ name: 'Perziken', quantity: 4, unit: 'piece', aliases: ['perzik'] },
			{ name: 'Pruimen', quantity: 500, unit: 'g', aliases: ['pruim'] },
			{ name: 'Rozijnen', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['krenten'] },
			{ name: 'Sinaasappels', quantity: 2000, unit: 'g', aliases: ['perssinaasappels'] },
			{ name: 'Watermeloen', quantity: 1, unit: 'piece' },
		],
		names: {
			fresh: `
				abrikoos
				abrikozen
				bakbanaan
				conference peer
				drakenfruit
				golden delicious
				granaatappel
				granny smith
				grapefruit
				honingmeloen
				kaki
				kokosnoot
				kruisbessen
				kweepeer
				lychee
				mirabellen
				nashipeer
				nectarine
				papaja
				passievrucht
				physalis
				pomelo
				pompelmoes
				rabarber
				rode bessen
				rode druiven
				vijg
				vijgen
			`,
			frozen: `
				cranberry’s diepvries
				diepgevroren aardbeien
				diepgevroren frambozen
				diepgevroren fruitmix
				diepgevroren mango
				diepvries aardbeien
				diepvries ananas
				diepvries bessen
				diepvries bosbessen
				diepvries bramen
				diepvries frambozen
				diepvries fruitmix
				diepvries kersen
				diepvries mango
				diepvries rabarber
			`,
			dry: `
				dadels
				gedroogde abrikozen
				gedroogde appelringen
				gedroogde cranberry’s
				gedroogde dadels
				gedroogde mango
				gedroogde pruimen
				gedroogde vijgen
				gojibessen
				medjoul dadels
				sultanarozijnen
			`,
		},
		examples: {},
	},
	meat: {
		usual: [
			{ name: 'Achterham', quantity: 150, unit: 'g', aliases: ['ham', 'gekookte ham'] },
			{ name: 'Biefstuk', quantity: 2, unit: 'piece', aliases: ['biefstukken', 'kogelbiefstuk'] },
			{ name: 'Filet americain', quantity: 150, unit: 'g' },
			{ name: 'Gehakt', quantity: 500, unit: 'g', aliases: ['half-om-halfgehakt', 'half om half gehakt'] },
			{ name: 'Gehaktballen', quantity: 4, unit: 'piece', aliases: ['gehaktbal', 'gehaktballetjes'] },
			{ name: 'Gerookte kipfilet', quantity: 125, unit: 'g', aliases: ['kip beleg'] },
			{ name: 'Hamburgers', quantity: 4, unit: 'piece' },
			{ name: 'Hele kip', quantity: 1, unit: 'piece', aliases: ['braadkip'] },
			{ name: 'Karbonades', quantity: 2, unit: 'piece', aliases: ['schouderkarbonade'] },
			{ name: 'Kipdijfilet', quantity: 400, unit: 'g', aliases: ['kippendij', 'kipdij'] },
			{ name: 'Kipfilet', quantity: 500, unit: 'g', aliases: ['kip'] },
			{ name: 'Kippenpoten', quantity: 4, unit: 'piece', aliases: ['kippenpoot', 'drumsticks', 'kippenbouten'] },
			{ name: 'Kipschnitzels', quantity: 2, unit: 'piece', aliases: ['schnitzel'] },
			{
				name: 'Knakworst',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				state: 'dry',
				aliases: ['knakworsten', 'knakworstjes'],
			},
			{ name: 'Paté', quantity: 150, unit: 'g', aliases: ['leverpastei'] },
			{ name: 'Rauwe ham', quantity: 100, unit: 'g', aliases: ['parmaham', 'serranoham'] },
			{ name: 'Riblappen', quantity: 500, unit: 'g', aliases: ['sudderlappen', 'stoofvlees', 'runderlappen'] },
			{ name: 'Rookworst', quantity: 275, unit: 'g', aliases: ['gelderse rookworst'] },
			{ name: 'Rundergehakt', quantity: 500, unit: 'g' },
			{ name: 'Salami', quantity: 100, unit: 'g' },
			{ name: 'Saucijzen', quantity: 4, unit: 'piece', aliases: ['saucijs', 'verse worst', 'braadworst'] },
			{ name: 'Shoarmavlees', quantity: 400, unit: 'g', aliases: ['shoarma'] },
			{ name: 'Spekblokjes', quantity: 250, unit: 'g', aliases: ['spekjes', 'spekreepjes'] },
			{ name: 'Varkenshaas', quantity: 400, unit: 'g' },
		],
		names: {
			fresh: `
				bacon
				balkenbrij
				biefstukjes
				biefstuklapjes
				bloedworst
				boterhamworst
				bratwurst
				bresaola
				cervelaat
				cervelaatworst
				chorizo
				eendenborst
				eendenbout
				entrecote
				fijne leverworst
				foie gras
				frankfurter
				fricandeau
				friese worst
				fuet
				gebraden kipfilet
				gehakt van kip
				gehaktworst
				grove leverworst
				hamlappen
				kalfslever
				kalfsschnitzel
				kalfsvlees
				kalkoen
				kalkoenbrokken
				kalkoenfilet
				kalkoenrookworst
				kalkoenworst
				kipfilet dun gesneden
				kipfilet vleeswaren
				kipgehakt
				kippendijen
				kippenfilet
				kippenvleugels
				kipvleugels
				kipworst
				konijn
				kotelet
				kwartel
				lamsbout
				lamsgehakt
				lamskotelet
				lamsschenkel
				lamsvlees
				lendenbiefstuk
				lever
				leverpaté
				leverworst
				metworst
				mortadella
				ontbijtspek
				ossenhaas
				ossenstaart
				ossobuco
				pancetta
				parelhoen
				pastrami
				pens
				plakjes ham
				prosciutto
				rookspek
				rookvlees
				rosbief
				rumsteak
				runderstoofvlees
				runderwangen
				rundvlees
				rundvlees voor stoofpot
				serrano
				smeerleverworst
				spareribs
				spek
				varkensgehakt
				varkenskotelet
				varkenslapjes
				varkenslever
				varkenspoot
				varkensschnitzel
				varkensschouder
				varkensvlees
				vleeswaren
				worst
			`,
			frozen: `
				diepgevroren kip
				diepvries biefstuk
				diepvries gehakt
				diepvries hamburgers
				diepvries kip
				diepvries kipfilet
				diepvries spek
			`,
		},
		examples: {
			fresh: `
				bacon blokjes
				bacon plakjes
				bacon reepjes
				boterhamworst plak
				boterhamworst plakjes
				burgerpatties
				chicken wings
				Compaxo
				eend
				gans
				gehakt 50/50
				gehakt half/half
				gehakt rund
				gehakt rund varken
				gehakt varken
				gemengd gehakt
				gerookt spek
				gerookte kip
				grillworst
				gyrosvlees
				half om half
				half/half gehakt
				halfom half gehakt
				hamburger vlees
				hamburgers 4 stuks
				hamburgervlees
				hert
				hotdog worstjes
				hotdogs
				hotdogworst
				katenspek
				kipblokjes
				kipbout
				kipburger
				kipdobbelstukjes
				kipfilé
				kipkluifjes
				kippenbout
				kippenvleugeltjes
				kippenvleugeltjes marinade
				kipreepjes
				Kips leverworst
				kipspiesjes
				kipspiezen
				kipstrips
				kipstukjes
				kipvleugeltjes
				kluifjes
				lamskoteletten
				leverworst plakjes
				ontbijtspekjes
				ossenworst
				patties
				reuzel
				rookworstjes
				runderpoelet
				rundvlees gehakt
				rundvleesballen
				rundvleesreepjes
				shoarma kip
				slavinken
				speklappen
				spekreepjes rookspek
				stoofvleesblokjes
				sukadelappen
				Unox rookworst
				varkens gehakt
				varkensfilet
				varkensfilet hele
				varkensgehaktballen
				varkensreepjes
				vleesblokjes
				wild zwijn
				worstjes
				Zwanenberg
			`,
			frozen: `
				gehaktballetjes diepvries
				kipfilé diepvries
				kipfilets diepvries
				kipreepjes diepvries
				kipspies diepvries
				spekjes diepvries
				spekreepjes diepvries
				worstjes diepvries
			`,
			dry: `
				kipknakworst
			`,
		},
	},
	fish: {
		usual: [
			{
				name: 'Diepvriesvis',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['diepvries vis', 'visfilet'],
			},
			{ name: 'Garnalen', quantity: 200, unit: 'g', aliases: ['garnaal', 'hollandse garnalen'] },
			{ name: 'Gerookte zalm', quantity: 100, unit: 'g' },
			{ name: 'Haring', quantity: 2, unit: 'piece', aliases: ['hollandse nieuwe', 'haringen'] },
			{ name: 'Kabeljauw', quantity: 300, unit: 'g', aliases: ['kabeljauwfilet'] },
			{ name: 'Mosselen', quantity: 2000, unit: 'g', aliases: ['mossel'] },
			{ name: 'Vissticks', quantity: 15, unit: 'piece', state: 'frozen' },
			{ name: 'Zalmfilet', quantity: 250, unit: 'g', aliases: ['zalm', 'zalmmoot'] },
		],
		names: {
			fresh: `
				calamares
				coquilles
				dorade
				forel
				gepelde garnalen
				gerookte heilbot
				gerookte makreel
				gerookte paling
				gerookte zalmplakjes
				grijze garnalen
				inktvis
				kikkerbilletjes
				kokkels
				koolvis
				krab
				krabstokjes
				kreeft
				kreeftstaart
				langoustines
				lompviskaviaar
				maatjes
				maatjesharing
				makreel
				octopus
				oesters
				paling
				pangasius
				pangasiusfilet
				rog
				schelvis
				schol
				schol filet
				slakken
				surimi
				tilapia
				tong
				tonijnsteak
				venusschelpen
				verse zalm
				wijting
				witvis
				wulken
				zeebaars
				zeeduivel
				zwaardvis
			`,
			frozen: `
				diepgevroren gamba’s
				diepvries gamba’s
				diepvries garnalen
				diepvries inktvisringen
				diepvries kabeljauw
				diepvries mosselen
				diepvries octopus
				diepvries pangasius
				diepvries schol
				diepvries tilapia
				diepvries tonijn
				diepvries visfilet
				diepvries zalm
				diepvries zalmfilet
				diepvries zeevruchten
				gamba’s
			`,
			dry: `
				stokvis
			`,
		},
		examples: {
			fresh: `
				gerookte forel
				gerookte kabeljauw
				gerookte makreel filet
				gerookte schelvis
				gestoomde makreel
				heilbot
				kaviaar
				nieuwe haring
				rivierkreeft
				rolmops
				scampi
				scampi’s
				scheermessen
				snoekbaars
				tarbot
				tonijn sashi
				visblokjes
				zalm gerookt
				zalm gerookt plakjes
				zalm plakjes
				zalmhaas
				zalmhaasje
				zeevruchten
				zure haring
			`,
			frozen: `
				gamba
				gamba’s diepvries
				Iglo vissticks
				kibbeling
				lekkerbekjes
				scampi diepvries
				visblokjes diepvries
				visfilet diepvries
				vispakket diepvries
				zalm diepvries plakjes
				zalmfilets diepvries
				zeevruchten diepvries
				zeevruchtenmix
				zeevruchtenmix diepvries
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Belegen kaas', quantity: 500, unit: 'g', aliases: ['kaas', 'gouda', 'goudse kaas', 'plakken kaas'] },
			{ name: 'Boter', quantity: 250, unit: 'g', container: 'packet', aliases: ['roomboter', 'ongezouten boter'] },
			{ name: 'Brie', quantity: 200, unit: 'g' },
			{ name: 'Crème fraîche', quantity: 200, unit: 'mL' },
			{ name: 'Eieren', quantity: 10, unit: 'piece', aliases: ['ei', 'scharreleieren', 'eitjes'] },
			{ name: 'Feta', quantity: 200, unit: 'g', aliases: ['witte kaas'] },
			{ name: 'Geitenkaas', quantity: 150, unit: 'g' },
			{ name: 'Geraspte kaas', quantity: 200, unit: 'g', container: 'packet', aliases: ['strooikaas'] },
			{ name: 'Griekse yoghurt', quantity: 500, unit: 'g' },
			{ name: 'Halfvolle melk', quantity: 1500, unit: 'mL', container: 'carton', aliases: ['melk'] },
			{
				name: 'Havermelk',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['haverdrank', 'haverdrink'],
			},
			{ name: 'Houdbare melk', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry' },
			{ name: 'Jonge kaas', quantity: 500, unit: 'g', aliases: ['jongbelegen kaas'] },
			{ name: 'Karnemelk', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Kokosmelk', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Kookroom', quantity: 250, unit: 'mL', container: 'carton', aliases: ['kookzuivel', 'room'] },
			{ name: 'Kwark', quantity: 500, unit: 'g', aliases: ['magere kwark'] },
			{ name: 'Margarine', quantity: 500, unit: 'g', aliases: ['halvarine', 'becel', 'blue band'] },
			{ name: 'Mascarpone', quantity: 250, unit: 'g' },
			{ name: 'Mozzarella', quantity: 125, unit: 'g' },
			{ name: 'Oude kaas', quantity: 300, unit: 'g' },
			{ name: 'Parmezaanse kaas', quantity: 150, unit: 'g', aliases: ['parmezaan', 'parmigiano'] },
			{ name: 'Ricotta', quantity: 250, unit: 'g' },
			{ name: 'Roomkaas', quantity: 200, unit: 'g', aliases: ['philadelphia', 'monchou'] },
			{ name: 'Slagroom', quantity: 250, unit: 'mL', container: 'carton' },
			{ name: 'Vanillevla', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['vla', 'chocoladevla'] },
			{ name: 'Volle melk', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Yoghurt', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['yoghurtjes', 'volle yoghurt'] },
			{ name: 'Zure room', quantity: 125, unit: 'mL' },
		],
		names: {
			fresh: `
				biologische eieren
				blauwe kaas
				boerenkaas
				burrata
				camembert
				cheddar
				commissiekaas
				cottage cheese
				custard
				drinkyoghurt
				edammer
				eieren scharrel
				emmentaler
				extra belegen kaas
				geitenkaasrol
				geraspte belegen kaas
				geraspte jonge kaas
				geraspte pizzakaas
				gorgonzola
				grana padano
				gruyere
				halfzoute boter
				halloumi
				hangop
				harzer kaas
				hüttenkäse
				jong belegen kaas
				kaasfondue
				kaasplakken
				kefir
				komijnekaas
				kwarkje
				kwarteleitjes
				leerdammer
				maaslander
				magere melk
				manchego
				mozzarella bolletjes
				old amsterdam
				oud belegen kaas
				panna cotta
				pecorino
				pizzakaas
				plakjes kaas
				pudding
				raclettekaas
				rijstepap
				roquefort
				scamorza
				skyr
				slagroom spray
				smeerbare margarine
				smeerkaas
				sojadessert
				stilton
				vanillepudding
				vegan kaas
				vlaskaas
				volle kwark
				yoghurt aardbei
				yoghurt naturel
			`,
			dry: `
				amandeldrink
				houdbare halfvolle melk
				kokosdrink
				kokosmelk blik
				lange houdbaarheid melk
				rijstdrink
				sojadrink
				sojamelk
			`,
		},
		examples: {
			fresh: `
				Actimel
				Activia
				Almhof
				Alpro
				Babybel
				Becel boter
				Beemster kaas
				belegen kaas blokje
				boerenkaas plakjes
				Boursin
				Campina
				cheddar blokje
				cheddar rasp
				cheddarkaas
				chocolademousse
				chocoladepudding
				Croma
				Danette
				Danone
				ei geel
				ei gekookt
				ei wit
				eidooier
				eieren bruin
				eieren gekookt
				eieren wit
				eigeel
				eiwit
				eiwit pot
				eiwit uit pak
				eiwitten pak
				Galbani
				geitenkaasblokje
				gekookte eieren
				geraspte mozzarella
				gouda belegen
				gouda jong
				gouda oud
				goudse
				goudse plakken
				griesmeelpap
				griesmeelpudding
				hard gekookte eieren
				hardgekookte eieren
				jong kaas
				jonge kaas blokje
				kaas belegen
				kaas extra oud
				kaas geraspt pizza
				kaas jong
				kaas met knoflook
				kaas met kruiden
				kaas met peper
				kaas oud
				kaas plakjes belegen
				kaas plakjes jong
				kaasmix
				Kiri
				kruidenkaas
				kruidenkaas plakjes
				kwarkkaas
				La Vache qui rit
				Leerdammer plakken
				Lurpak
				Melkunie
				Milner
				Mona toetjes
				mosterdkaas
				mozzarella blokje
				mozzarella rasp
				mozzarellarasp
				Oikos
				Optimel
				oud kaas
				pak eiwit
				parmezaan rasp
				parmezaanrasp
				pasta kaas
				pizzamix kaas
				Président Camembert
				rijstebrij pot
				rijstepap pot
				rookkaas
				Saint Agur
				sojayoghurt
				tex mex kaas
				Yakult
				yogurt
			`,
			dry: `
				amandelmelk
				amandelmelk ongezoet
				Friesche Vlag
				gecondenseerde melk
				havermelk ongezoet
				kindermelk
				koffiemelk
				kokosmelk drink
				kokosmelk in blik
				kokosmelk light
				kokosmelk pak
				melkpoeder
				Nido
				Nutrilon
				Oatly
				opvolgmelk
				sojadrink chocolade
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Afbakbroodjes', quantity: 6, unit: 'piece', aliases: ['bake-off broodjes'] },
			{
				name: 'Amandelschaafsel',
				quantity: 100,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['geschaafde amandelen'],
			},
			{ name: 'Bakpoeder', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{
				name: 'Basterdsuiker',
				quantity: 600,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['bruine suiker', 'witte basterdsuiker'],
			},
			{ name: 'Beschuit', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['beschuiten'] },
			{
				name: 'Bloem',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['tarwebloem', 'patentbloem'],
			},
			{ name: 'Bolletjes', quantity: 6, unit: 'piece', aliases: ['broodjes', 'witte bolletjes', 'puntjes'] },
			{ name: 'Cacaopoeder', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['cacao'] },
			{ name: 'Croissants', quantity: 4, unit: 'piece' },
			{ name: 'Gist', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['gedroogde gist'] },
			{ name: 'Hamburgerbroodjes', quantity: 4, unit: 'piece' },
			{ name: 'Knäckebröd', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['crackers'] },
			{ name: 'Krentenbollen', quantity: 6, unit: 'piece', aliases: ['krentenbol'] },
			{ name: 'Maïzena', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['maïszetmeel'] },
			{ name: 'Ontbijtkoek', quantity: 1, unit: 'piece', state: 'dry', aliases: ['peperkoek', 'kruidkoek'] },
			{ name: 'Poedersuiker', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Roggebrood', quantity: 500, unit: 'g' },
			{ name: 'Stokbrood', quantity: 1, unit: 'piece', aliases: ['baguette', 'stokbroden'] },
			{ name: 'Suiker', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['kristalsuiker'] },
			{ name: 'Vanillesuiker', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{
				name: 'Volkorenbrood',
				quantity: 1,
				unit: 'piece',
				aliases: ['brood', 'bruin brood', 'bruinbrood', 'volkoren', 'meergranenbrood'],
			},
			{ name: 'Witbrood', quantity: 1, unit: 'piece', aliases: ['wit brood', 'casino'] },
			{ name: 'Wraps', quantity: 8, unit: 'piece', aliases: ['tortilla’s', 'tortillawraps'] },
			{
				name: 'Zelfrijzend bakmeel',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['bakmeel'],
			},
		],
		names: {
			fresh: `
				babka
				bagel
				blini’s
				bruine bol
				ciabatta
				desembrood
				driekoningenbrood
				glutenvrij brood
				hotdogbroodjes
				kaiser
				krentenbrood
				naan
				naanbrood
				pain au chocolat
				pistolet
				pistoletten
				pita
				pitabrood
				pitabroodjes
				sandwichbrood
				speltbrood
				stol
				suikerbrood
				tijgerbrood
				toast
				tortilla wraps
				tostibrood
				turks brood
				verse gist
				vloerbrood
				volkoren toast
				witte bol
			`,
			dry: `
				aardappelmeel
				aardappelzetmeel
				agar-agar
				amandelmeel
				droge gist
				gelatine
				gelatineblaadjes
				gelatinepoeder
				gemalen amandelen
				gemalen hazelnoten
				kandijsuiker
				kokosrasp
				maizenabloem
				pandoro
				panettone
				rietsuiker
				rijstwafels
				speltbloem
				stevia
				vanille
				vanille-extract
				vanillestokje
				volkorenbloem
				witte bloem
				xanthaangom
				zelfrijzende bloem
				zoete beschuit
				zuurdesem
			`,
		},
		examples: {
			fresh: `
				beschuitbollen
				bruin bolletje
				burgerbroodjes
				donuts
				focaccia
				focaccia olijf
				hamburgerbroodjes 4 stuks
				kaiserbroodje
				kaneelbroodjes
				kwarkbol
				meergranen stokbrood
				naanbrood knoflook
				oliebollen
				pain de campagne
				rozijnenbrood
				stokbrood knoflook
				tortilla wraps 8 stuks
				volkoren wraps
			`,
			dry: `
				amandelspijs
				bakmix
				bakmix brood
				bakmix cake
				Bolletje beschuit
				brood mix
				brood mix meergranen
				broodmix
				brownie mix
				cakemeel
				cakemix
				cakemix chocolade
				crackers Cracotte
				cupcake mix
				kaneelsuiker
				kikkererwtenmeel
				Koopmans
				kruidnagelsuiker
				mix voor brownies
				mix voor cake
				mix voor muffins
				mix voor pannenkoeken
				mix voor scones
				muffinmix
				muffins mix
				ontbijtcrackers
				pannenkoekenmix
				pannenkoekmix
				Peijnenburg
				pizzabodem mix
				pizzameel
				pizzamix
				pizzamix deeg
				pizzamix pakje
				poffertjesmix
				scones mix
				taco schelpen
				tacoschelpen
				Van Gilse
				wafelbeslag
				wafelmeel
				wafelmix
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Bami goreng', quantity: 1, unit: 'piece', aliases: ['bami'] },
			{ name: 'Bladerdeeg', quantity: 10, unit: 'piece', state: 'frozen' },
			{ name: 'Diepvriespizza', quantity: 1, unit: 'piece', state: 'frozen', aliases: ['pizza'] },
			{ name: 'Erwtensoep', quantity: 800, unit: 'g', aliases: ['snert'] },
			{ name: 'Frikandellen', quantity: 10, unit: 'piece', state: 'frozen', aliases: ['frikandel', 'frikadellen'] },
			{ name: 'Kaassoufflés', quantity: 6, unit: 'piece', state: 'frozen' },
			{ name: 'Kant-en-klaarmaaltijd', quantity: 1, unit: 'piece', aliases: ['maaltijd', 'magnetronmaaltijd'] },
			{ name: 'Kipnuggets', quantity: 300, unit: 'g', container: 'packet', state: 'frozen', aliases: ['nuggets'] },
			{ name: 'Kroketten', quantity: 8, unit: 'piece', state: 'frozen', aliases: ['kroket'] },
			{ name: 'Lasagne', quantity: 400, unit: 'g' },
			{ name: 'Nasi goreng', quantity: 1, unit: 'piece', aliases: ['nasi'] },
			{ name: 'Pannenkoeken', quantity: 8, unit: 'piece', aliases: ['pannenkoek'] },
			{ name: 'Sushi', quantity: 1, unit: 'piece' },
			{ name: 'Tofu', quantity: 375, unit: 'g', aliases: ['tahoe'] },
			{ name: 'Vegaburgers', quantity: 2, unit: 'piece', aliases: ['vegetarische burgers'] },
			{ name: 'Vegetarisch gehakt', quantity: 200, unit: 'g', aliases: ['vegagehakt'] },
			{ name: 'Verse soep', quantity: 570, unit: 'mL', aliases: ['soep', 'tomatensoep'] },
		],
		names: {
			fresh: `
				deeg
				gazpacho
				gevulde wijnbladeren
				gyoza
				loempia’s
				pizzabodem
				tapas
				vegetarische worstjes
			`,
			frozen: `
				diepvries bladerdeeg
				diepvries kaasstengels
				diepvries kipnuggets
				diepvries pizzadeeg
				diepvries ravioli
			`,
			dry: `
				instant noedels
				instantnoedels
			`,
		},
		examples: {
			fresh: `
				aardappelsalade
				aardappelsalade pot
				andijviestamppot
				bami kant en klaar
				bami met kip
				bami schotel
				bietensalade
				boeuf bourguignon
				bolognese
				bouillabaisse
				broccolisoep
				broodje ei
				broodje frikandel
				broodje gezond vega
				broodje ham
				broodje hamburger
				broodje kaas
				broodje kipnuggets
				broodje kroket
				broodje shoarma
				bruine bonensoep
				bruinebonensoep
				bruschetta
				bruschetta’s
				burrito
				butter chicken
				caesar salade
				caesarsalade
				calzone
				carbonara
				ceasar salade
				champignonsoep
				cordon bleu
				couscoussalade
				croque monsieur
				dal
				dhal
				dimsum
				döner
				döner kebab
				eiersalade
				enchilada
				erwtensoep met worst
				fajitas
				falafel
				gamba’s knoflook
				garnalen cocktail
				garnalencocktail
				gebakken rijst
				gebakken vis
				gehakt bami
				gehaktballen in tomatensaus
				gehaktballetjes in saus
				gehaktballetjes in tomatensaus
				gehaktbrood
				gepocheerde eieren
				goulash
				griekse salade
				groene salade
				groentesoep
				gyros
				hachee
				haringsalade
				hutspot
				hutspot met klapstuk
				hüttenkäsesalade
				huzarensalade
				kaas pasta
				kebab
				kip kerrie
				kip kerriesoep
				kip tandoori
				kip tikka masala
				kip wrap
				kip-avocadosalade
				kipkerrie
				kipkerriesalade
				kipkorma
				kippensoep
				kippensoep met groente
				kipsalade
				kipsate
				kipsaté spiezen
				kipsnacks
				kokos curry
				kokoscurry
				koolsla
				lasagne kant en klaar
				lasagneschotel
				linzendal
				linzensoep
				mac and cheese
				macaroni met kaas
				macaroni schotel
				maïs salade
				moussaka
				moussaka kant en klaar
				nacho’s met kaas
				nasi kant en klaar
				nasi kip
				nasi met ei
				nasi met garnalen
				nasi met kip
				nasi rest
				nasi schotel
				nasi van gisteren
				omelet
				omelet kaas
				onigiri
				pad thai
				paella
				paella zeevruchten
				pasta bolognese
				pasta bolognese kant en klaar
				pasta carbonara
				pasta gerecht
				pasta kant en klaar
				pasta met kaas
				pasta pesto
				pasta pomodoro
				pasta salade
				pastagerecht
				pastasalade
				patat oorlog
				patatje
				patatje oorlog
				pestopasta
				poffertjes
				pokébowl
				pompoensoep
				quiche
				quiche lorraine
				quiche spinazie
				quinoasalade
				ragout
				ramen
				rendang
				rijst gebakken
				rijst kant en klaar
				rijstsalade
				risotto
				risotto met paddenstoelen
				rode kool gestoofd
				rode kool met appel
				rodekool met appel
				roerei
				roti
				satay
				saté
				satéspiezen
				seitan
				souvlaki
				spaghetti bolognese
				spaghetti met gehaktsaus
				spiegeleieren
				stamppot
				stamppot andijvie
				stamppot boerenkool
				stamppot boerenkool met rookworst
				stamppot kant en klaar
				stamppot pakket
				stamppot prei
				stamppot spinazie
				stamppot zuurkool
				stoofpot
				sushi set
				taco’s
				tandoori
				tempeh
				thai groene curry
				thai rode curry
				tikka masala
				tofu gerookt
				tofublokjes
				tom kha
				tomatensoep room
				tonijnsalade
				tortilla kip
				tosti
				tosti ham kaas
				uiensoep
				vis in beslag
				vis met kruiden
				visfilet in beslag
				visfilet met knoflook
				visschotel
				vissoep
				vleesvervanger
				witlofstamppot
				witte kool gestoofd
				wrap kip
				wraps tonijn
				zalm marinade
				zalm met honing
				zalm pesto
				zalm tataki
				zalm teriyaki
				zalmsalade
				zeevruchtensalade
				zuurkoolstamppot
			`,
			frozen: `
				bamiballen
				bitterbal
				bitterballen
				chicken nuggets
				chicken tenders
				diepvries pannenkoeken
				Dr. Oetker pizza
				falafel diepvries
				fish & chips
				fish and chips
				frikadel
				frikadel speciaal
				frikandel speciaal
				garnalenkroketten
				kaasburger
				kaaskroket
				kabeljauw nuggets
				kabeljauwnuggets
				kip kroket
				kip nuggets
				kipkorn
				kipnuggets diepvries
				kipsaté diepvries
				lasagneschotel diepvries
				loempia kip
				loempia vega
				loempia’s vega
				Mora snacks
				nasi ballen
				pakora
				panko vis
				patat speciaal
				pizza diepvries
				pizza hawaï
				pizza margherita
				pizza salami
				samosa
				samosa’s
				saté diepvries
				saucijzenbroodje
				sausrol
				tenders
				vegaballen
				vegaschnitzel
				vegetarische gehaktballen
				vegetarische kaasburger
				vegetarische schnitzel
				veggie balls
				veggie burger
				vis burger
				visburger
				worstenbrood
				worstenbroodje
			`,
			dry: `
				babyvoeding potje
				Cup-a-Soup
				Knorr wereldgerechten
				lasagne kit
				macaronimix
				Olvarit
				paella kit
				risotto kit
				soja gehakt
				sojagehakt
				taco kit
				Unox Good Noodles
				Unox soep in blik
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Basmatirijst', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Couscous', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Eiermie', quantity: 250, unit: 'g', container: 'packet', aliases: ['mie', 'noedels', 'mienestjes'] },
			{
				name: 'Friet',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['frites', 'patat', 'ovenfriet'],
			},
			{ name: 'Fusilli', quantity: 500, unit: 'g', container: 'packet', aliases: ['krulletjes'] },
			{ name: 'Groene linzen', quantity: 500, unit: 'g', container: 'packet', aliases: ['linzen'] },
			{ name: 'Havermout', quantity: 500, unit: 'g', container: 'packet', aliases: ['haver'] },
			{ name: 'Lasagnebladen', quantity: 250, unit: 'g', container: 'packet', aliases: ['lasagnevellen'] },
			{ name: 'Macaroni', quantity: 500, unit: 'g', container: 'packet', aliases: ['elleboogjes'] },
			{ name: 'Pandanrijst', quantity: 1000, unit: 'g', container: 'packet', aliases: ['jasmijnrijst'] },
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Quinoa', quantity: 300, unit: 'g', container: 'packet' },
			{ name: 'Risottorijst', quantity: 400, unit: 'g', container: 'packet', aliases: ['arboriorijst'] },
			{ name: 'Rode linzen', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Spaghetti', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta'] },
			{
				name: 'Verse pasta',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['tortellini', 'ravioli'],
			},
			{ name: 'Witte rijst', quantity: 1000, unit: 'g', container: 'packet', aliases: ['rijst', 'snelkookrijst'] },
		],
		names: {
			fresh: `
				gnocchi
				verse gnocchi
			`,
			frozen: `
				diepgevroren friet
				diepvries frieten
				diepvries gnocchi
				diepvries patat
				diepvries rösti
				diepvriesfriet
				friet diepvries
				frieten
				rösti
			`,
			dry: `
				aardappelpuree
				aardappelpuree instant
				amarant
				arborio
				azukibonen
				basmati
				bruine rijst
				bulgur
				cannelloni
				eiernoedels
				erwten droog
				farfalle
				fonio
				gele linzen
				gele spliterwten
				gierst
				glasnoedels
				havervlokken
				konjacnoedels
				mungbonen
				parelgort
				puree
				rigatoni
				rijstnoedels
				sago
				soba
				sobanoedels
				spaghettini
				spelt
				spliterwten
				tagliatelle
				tapioca
				udon
				udonnoedels
				vermicelli
				volkoren penne
				volkoren spaghetti
				volkorenpasta
				wilde rijst
				zilvervliesrijst
				zwarte bonen
				zwarteogenbonen
			`,
		},
		examples: {
			fresh: `
				aardappelpuree pot
				lasagnebladen verse
				puree kant en klaar
				puree pot
				verse lasagnebladen
				verse ravioli
				verse tagliatelle
			`,
			dry: `
				aardappelpoeder
				aardappelpuree instant poeder
				aardappelpuree poeder
				bami pakket
				Barilla
				Ben’s Original
				De Cecco
				erwtenpasta
				Garofalo
				Grand’Italia
				griesmeel
				Honig macaroni
				kapucijners
				kikkererwten gedroogd
				kikkererwtenpasta
				kleefrijst
				kokos rijst
				kokos rijst pot
				kokosrijst
				lasagne pakket
				lasagnebladen droog
				Lassie rijst
				linzenpasta
				mihoen
				nasi pakket
				Panzani
				pasta pakje
				pasta zakje
				pastalinzen
				polenta
				puree zak
				rijst pakje
				rijst zakje
				Rummo
				sojabrokken
				sojavlokken
				stamppot poeder
				stamppotmix
				sushi rijst
				sushirijst
				Tipiak
				Uncle Ben’s
			`,
		},
	},
	canned: {
		usual: [
			{ name: 'Bruine bonen', quantity: 1, unit: 'piece', container: 'box', aliases: ['bruine boon'] },
			{ name: 'Gepelde tomaten', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Gezeefde tomaten', quantity: 500, unit: 'g', container: 'carton', aliases: ['passata'] },
			{ name: 'Kidneybonen', quantity: 1, unit: 'piece', container: 'box', aliases: ['kidneybeans', 'rode bonen'] },
			{ name: 'Kikkererwten', quantity: 1, unit: 'piece', container: 'box', aliases: ['kikkererwt'] },
			{ name: 'Maïs', quantity: 1, unit: 'piece', container: 'box', aliases: ['suikermaïs'] },
			{
				name: 'Sardientjes',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['sardines', 'sardientjes in olie'],
			},
			{ name: 'Tomatenblokjes', quantity: 1, unit: 'piece', container: 'box', aliases: ['tomaten in blik'] },
			{ name: 'Tomatenpuree', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tonijn', quantity: 1, unit: 'piece', container: 'box', aliases: ['tonijn in blik', 'tonijnstukken'] },
			{ name: 'Witte bonen in tomatensaus', quantity: 1, unit: 'piece', container: 'box', aliases: ['witte bonen'] },
		],
		names: {
			dry: `
				artisjokharten in blik
				asperges in blik
				bamboescheuten
				bamboescheuten in blik
				bietjes in zuur
				bonen in blik
				bonen op tomatensaus
				bruine bonen in blik
				champignons in blik
				champignons in pot
				corned beef
				doperwten in blik
				erwten in blik
				gepelde tomaten in blik
				gevulde paprika’s in pot
				groene bonen in blik
				haring in blik
				jackfruit
				kabeljauwlever
				kidneybonen in blik
				kikkererwten in blik
				kreeftensoep
				linzen in blik
				mais in blik
				makreel in blik
				palmharten
				passatatomaten
				rode kool in pot
				sardines in olie
				snijbonen in blik
				sperziebonen in blik
				tomatenblokjes in blik
				tonijn in olie
				tonijn in water
				tonijn op water
				waterkastanjes
				witte bonen in blik
				zalm in blik
				zuurkool in pot
			`,
		},
		examples: {
			dry: `
				aardappelen gekookt pot
				anchovis
				ansjovis
				ansjovis in olie
				ansjovisfilets
				Bonduelle
				doperwten in pot
				gegrilde paprika
				gegrilde paprika’s in pot
				gekookte aardappelen pot
				geroosterde paprika
				Hak
				John West tonijn
				paprika’s in pot
				Princes zalm
				sardines in blik
				tomatenpuree blik
				tomatenpuree in tube
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Augurken', quantity: 670, unit: 'g', container: 'jar', aliases: ['augurk'] },
			{ name: 'Azijn', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['witte azijn', 'natuurazijn'] },
			{ name: 'Balsamicoazijn', quantity: 250, unit: 'mL', container: 'bottle', aliases: ['balsamico'] },
			{ name: 'Basilicum', quantity: 15, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Bieslook', quantity: 15, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Bouillonblokjes', quantity: 8, unit: 'piece', aliases: ['bouillon', 'bouillonblok', 'groentebouillon'] },
			{ name: 'Fritessaus', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['frietsaus'] },
			{ name: 'Gember', quantity: 1, unit: 'piece', state: 'fresh', aliases: ['gemberwortel'] },
			{ name: 'Italiaanse kruiden', quantity: 15, unit: 'g', container: 'jar' },
			{ name: 'Kaneel', quantity: 35, unit: 'g', container: 'jar', aliases: ['kaneelstokjes'] },
			{ name: 'Kappertjes', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Kerriepoeder', quantity: 40, unit: 'g', container: 'jar', aliases: ['kerrie', 'curry'] },
			{ name: 'Ketchup', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['tomatenketchup'] },
			{ name: 'Ketjap manis', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['ketjap'] },
			{ name: 'Komijn', quantity: 35, unit: 'g', container: 'jar', aliases: ['djinten'] },
			{ name: 'Koriander', quantity: 15, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Laurierblaadjes', quantity: 5, unit: 'g', container: 'jar', aliases: ['laurier', 'laurierblad'] },
			{ name: 'Mayonaise', quantity: 500, unit: 'mL', container: 'jar', aliases: ['mayo'] },
			{ name: 'Mosterd', quantity: 200, unit: 'g', container: 'jar', aliases: ['zaanse mosterd'] },
			{ name: 'Munt', quantity: 15, unit: 'g', container: 'packet', state: 'fresh', aliases: ['verse munt'] },
			{ name: 'Nootmuskaat', quantity: 35, unit: 'g', container: 'jar' },
			{ name: 'Olijfolie', quantity: 500, unit: 'mL', container: 'bottle' },
			{ name: 'Oregano', quantity: 10, unit: 'g', container: 'jar' },
			{ name: 'Paneermeel', quantity: 250, unit: 'g', container: 'packet' },
			{ name: 'Paprikapoeder', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Pastasaus', quantity: 500, unit: 'g', container: 'jar', aliases: ['tomatensaus'] },
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar', aliases: ['groene pesto'] },
			{ name: 'Peterselie', quantity: 15, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Pindasaus', quantity: 350, unit: 'g', container: 'jar', aliases: ['satésaus'] },
			{ name: 'Sambal', quantity: 200, unit: 'g', container: 'jar', aliases: ['sambal oelek', 'sambal badjak'] },
			{ name: 'Sojasaus', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Tijm', quantity: 15, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Zonnebloemolie', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['olie', 'bakolie'] },
			{ name: 'Zout', quantity: 1000, unit: 'g', container: 'packet', aliases: ['keukenzout', 'zeezout'] },
			{ name: 'Zwarte peper', quantity: 45, unit: 'g', container: 'jar', aliases: ['peper', 'peperkorrels'] },
		],
		names: {
			fresh: `
				aioli
				citroengras
				dille
				kervel
				muntblaadjes
				rozemarijn
				salie
				verse basilicum
				verse bieslook
				verse dille
				verse gember
				verse kervel
				verse koriander
				verse oregano
				verse peterselie
				verse rozemarijn
				verse salie
				verse tijm
			`,
			dry: `
				anijs
				appelazijn
				arachideolie
				augurkjes
				barbecuesaus
				bearnaisesaus
				bolognesesaus
				bouillonpoeder
				bouquet garni
				broodkruimels
				cayennepeper
				chilipasta
				chilipoeder
				chilisaus
				chilisaus zoet
				chilivlokken
				cocktailsaus
				cornichons
				currypasta
				currysaus
				dijon mosterd
				edelgistvlokken
				fenegriek
				fines herbes
				fleur de sel
				foelie
				fond
				frituurolie
				garam masala
				gebonden bruine saus
				gedroogde basilicum
				gedroogde chilipeper
				gedroogde kruiden
				gedroogde kruidenmix
				gedroogde oregano
				gedroogde peterselie
				gedroogde rozemarijn
				gedroogde tijm
				gemberpoeder
				gerookt paprikapoeder
				groene currypasta
				groentebouillonblokjes
				grof zeezout
				grof zout
				grove mosterd
				harissa
				hellmann’s
				hellmanns
				hoisinsaus
				hollandaisesaus
				ingelegde citroenen
				jus
				kaneelpoeder
				kardemom
				kardemompeulen
				kerrie saus
				kerriepasta
				kippenbouillon
				knorr saus
				kokosolie
				komijnpoeder
				komijnzaad
				koolzaadolie
				korianderzaad
				kruidenmix
				kruidnagel
				kruidnagel gemalen
				kurkuma
				kurkumapoeder
				light mayonaise
				maggi
				mayonaise light
				mexicaanse kruiden
				mierikswortel
				mosterdzaad
				oestersaus
				olijfolie extra vierge
				panko
				panko paneermeel
				pastasaus in pot
				piccalilly
				pizzasaus
				provençaalse kruiden
				ras el hanout
				rijstazijn
				rode currypasta
				rode pesto
				runderbouillon
				saffraan
				salsa
				salsasaus
				sausje
				sausmix
				sesamolie
				sojasaus zoet
				speculaaskruiden
				sriracha
				steranijs
				sumak
				tabasco
				tahin
				tahini
				tartaarsaus
				teriyakisaus
				tomatensaus pot
				truffelolie
				tuinkruiden
				vijgenchutney
				vissaus
				wijnazijn
				witte balsamicoazijn
				witte peper
				witte saus
				worcestersaus
				zaatar
				zoete mosterd
				zoetzure saus
				zure augurken
			`,
		},
		examples: {
			fresh: `
				bolognesesaus kant en klaar
				knoflookpasta
				roomsaus kant en klaar
			`,
			dry: `
				ansjovis pasta
				ansjovispasta
				appelchutney
				augurkjes pot
				balti kruiden
				balti pakket
				bami kruiden
				bolognese saus pot
				caesar dressing
				Calvé mayonaise
				champignonroomsaus
				champignonsaus
				champignonsaus pakje
				champignonsaus pot
				cheddarsaus
				chili con carne kit
				chili con carne kruiden
				chili con carne pakket
				chili kruiden
				chili sweet
				chilisaus pot
				chutney
				citroenpeper
				Conimex
				cranberrysaus
				curry kruiden
				curry pakket
				dip kruiden
				dressing
				fajita kruiden
				fajitakruiden
				franse dressing
				frituurui
				gebakken uitjes
				gember gepekeld
				gepekelde gember
				gerookte paprika
				Gouda’s Glorie
				groene salsa
				Heinz Ketchup
				Honig
				honing mosterd dressing
				italiaanse dressing
				jus poeder
				kaas roomsaus
				kaas roomsaus pot
				kaassaus
				kaassaus pakje
				kaassaus pot
				kaassaus voor pasta
				kapperpasta
				kappertjes in pot
				kappertjes in zout
				kerrie ketchup
				kerrie kruiden
				kerriekruiden
				kerriesaus
				ketchup pot
				ketjap manis pot
				ketjap pot
				Kikkoman
				kipkerriekruiden
				knoflookpoeder
				knoflooksaus
				knoflooksaus pot
				knoflookzout
				kokos curry saus
				kokos currysaus
				kokoscurry saus
				korma kruiden
				korma pakket
				kruiden voor bami
				kruiden voor gehakt
				kruiden voor groenten
				kruiden voor kip
				kruiden voor nasi
				kruiden voor pasta
				kruiden voor pizza
				kruiden voor rijst
				kruiden voor salade
				kruiden voor sate
				kruiden voor soep
				kruiden voor stamppot
				kruiden voor stoofpot
				kruiden voor taco
				kruiden voor vis
				kruiden voor vlees
				kruidenmix gehakt
				kruidenmix gerookt
				kruidenmix groente
				kruidenmix kip
				kruidenmix pasta
				kruidenmix pizza
				kruidenmix rijst
				kruidenmix stamppot
				kruidenmix stoofvlees
				kruidenmix taco
				kruidenmix vis
				kruidenmix vlees
				kruidenpakket
				kruidenpakket bami
				kruidenpakket burrito
				kruidenpakket chili
				kruidenpakket chili con carne
				kruidenpakket curry
				kruidenpakket dip
				kruidenpakket fajita
				kruidenpakket falafel
				kruidenpakket gehakt
				kruidenpakket guacamole
				kruidenpakket gyros
				kruidenpakket hummus
				kruidenpakket kebab
				kruidenpakket kip
				kruidenpakket nasi
				kruidenpakket paella
				kruidenpakket pasta
				kruidenpakket risotto
				kruidenpakket salsa
				kruidenpakket sate
				kruidenpakket saus
				kruidenpakket shoarma
				kruidenpakket soep
				kruidenpakket stamppot
				kruidenpakket taco
				kruidenpakket tandoori
				kruidenpakket tikka
				kruidenpakket vis
				kruidenpakketje
				kruidenzout
				lasagne saus
				Lea & Perrins
				lijnzaadolie
				madras kruiden
				Maggi blokjes
				Maille
				mango chutney
				mangochutney
				Marne mosterd
				massaman kruiden
				mayo pot
				mayo sandwich
				mayonaise pot
				mayonaise tube
				mini augurkjes
				misopasta
				mosterdroomsaus
				mosterdsaus
				nacho saus
				nachosaus
				nachosaus pot
				nasi kruiden
				nigellazaad
				nori
				nori blad
				nori vellen
				oelek
				paprika gerookt
				pasta saus pot
				pastasaus pakje
				pesto basilicum
				pesto rood
				pesto room
				pesto saus
				pesto verde
				pestosaus
				piccalilly pot
				pickles
				pindakaas dressing
				pindakaas saus
				pindakaassaus
				pindasaus kant en klaar
				pindasaus pakje
				pindasaus poeder
				pindasaus pot
				pindasausmix
				ragout kruiden
				ranch dressing
				Remia
				room saus
				roomsaus
				roomsaus kruiden
				roomsaus pot
				salade dressing
				salsa verde
				sambal oelek pot
				sambal pasta
				sambal pot
				sambal terasi
				sambalsaus
				satésaus pot
				satésaus zoet
				Silvo
				sojasaus light
				sojasaus sushi
				Sriracha Huy Fong
				sriracha saus
				stoofvlees kruiden
				sushi azijn
				sushi nori
				sweet chili
				sweet chili saus
				sweet chilisaus
				taco kruiden
				tandoori kruiden
				tandoori pakket
				Tasty Basics saus
				thai groene currypasta
				thai rode currypasta
				thaise currypasta
				thaise kruidenpasta
				tikka kruiden
				tikka masala kruiden
				tom yum pasta
				tomaten in olie
				tomatenchutney
				tomatenketchup pot
				tomatenpesto
				tomatenpesto pot
				tomatensaus basilicum
				tomatensaus blik
				tomatensaus kruiden
				tomatensaus pakje
				tomatensaus paprika
				tomatensaus pesto
				uienchutney
				uienpoeder
				uienzout
				Verstegen
				Viandox
				vijfkruidenpoeder
				vinaigrette
				wasabi
				wasabi pasta
				yoghurt dressing
				yogurt dressing
				Zaanse mayonaise
				zilveruitjes
				zilveruitjes pot
				zoete chili
				zoete chilisaus
				zoetzure augurkjes
				zoetzure uitjes
				zongedroogde tomaatjes
				zongedroogde tomaten
				zongedroogde tomaten in olie
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Appelmoes', quantity: 700, unit: 'g', container: 'jar' },
			{ name: 'Appelstroop', quantity: 450, unit: 'g', container: 'jar', aliases: ['rinse appelstroop'] },
			{
				name: 'Chocolade',
				quantity: 200,
				unit: 'g',
				aliases: ['chocola', 'pure chocolade', 'melkchocolade', 'chocoladereep'],
			},
			{ name: 'Chocoladepasta', quantity: 400, unit: 'g', container: 'jar', aliases: ['nutella', 'choco'] },
			{ name: 'Drop', quantity: 300, unit: 'g', container: 'packet', aliases: ['dropjes'] },
			{ name: 'Hagelslag', quantity: 400, unit: 'g', container: 'packet', aliases: ['chocoladehagelslag', 'hagel'] },
			{ name: 'Honing', quantity: 350, unit: 'g', container: 'jar' },
			{
				name: 'IJs',
				quantity: 1000,
				unit: 'mL',
				state: 'frozen',
				aliases: ['roomijs', 'vanille-ijs', 'ijsjes', 'waterijsjes'],
			},
			{ name: 'Jam', quantity: 450, unit: 'g', container: 'jar', aliases: ['aardbeienjam', 'abrikozenjam'] },
			{ name: 'Koekjes', quantity: 1, unit: 'piece', container: 'packet', aliases: ['koek', 'biscuitjes'] },
			{
				name: 'Muesli',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['granola', 'cruesli', 'ontbijtgranen'],
			},
			{ name: 'Pindakaas', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Schenkstroop', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['stroop', 'keukenstroop'] },
			{ name: 'Snoep', quantity: 250, unit: 'g', container: 'packet', aliases: ['snoepjes', 'winegums'] },
			{ name: 'Stroopwafels', quantity: 10, unit: 'piece' },
			{ name: 'Taart', quantity: 1, unit: 'piece', state: 'fresh', aliases: ['cake', 'appeltaart', 'gebak'] },
		],
		names: {
			fresh: `
				eclairs
				moorkop
				soesjes
			`,
			frozen: `
				aardbeienijs
				chocolade ijs
				citroensorbet
				cornetto
				ijsbonbon
				ijslolly
				magnum
				mochi-ijs
				sorbet
				waterijs
			`,
			dry: `
				adventskalender
				agavesiroop
				ahornsiroop
				amaretti
				ananas in blik
				ananas op sap
				appelmoes in pot
				baklava
				biscuits
				bokkenpootjes
				bramenjam
				brinta
				calve pindakaas
				chocoladedrop
				chocoladekoekjes
				chocoladevlokken
				chocopasta
				chocopops
				coco pops
				cornflakes
				crunchy muesli
				digestives
				eierkoek
				frambozenjam
				fruitcocktail
				gekonfijte kastanjes
				gummibeertjes
				halva
				haribo
				hazelnootpasta
				kauwgom
				kruidnoten
				lollies
				lotus
				mandarijnen op sap
				marmelade
				marshmallows
				mintjes
				muffins
				muisjes
				nougat
				oreo
				pepernoten
				peren in blik
				peren op sap
				perziken in blik
				perziken op sap
				pindakaas crunchy
				pindakaas met stukjes
				pindakaaswafel
				puddingpoeder
				schuimpjes
				scones
				sinaasappelmarmelade
				special k
				speculaas
				speculaasjes
				speculaaspasta
				suikerbonen
				taaitaai
				turks fruit
				vloeibare honing
				vlokken
				wafels
				weetabix
				witte chocolade
				zoute drop
			`,
		},
		examples: {
			fresh: `
				appel cake
				appelcake
				appelflap
				appelgebak
				carrot cake
				cheesecake
				citroencake
				citroentaart
				fruitsalade
				kersenvlaai
				kwark gebak
				kwark taart
				kwarktaart
				limburgse vlaai
				red velvet
				slagroomgebak
				tiramisu
				tompouce
				vlaai
				wortelcake
			`,
			frozen: `
				Ben & Jerry’s
				Calippo
				diepvries wafels
				Häagen-Dazs
				wafels diepvries
			`,
			dry: `
				After Eight
				appelmoes Hak
				Autodrop
				bananenbrood
				banketstaaf
				Belvita
				Bolletje koekjes
				boterkoek
				Bounty
				broodbeleg zoet
				brownie
				brusselse wafel
				Celebrations
				Cheerios
				Chocapic
				chocoladeletter
				chocoladepudding poeder
				Chupa Chups
				confiture
				confituur
				Côte d’Or
				De Ruijter
				Duo Penotti
				eierkoeken
				Evergreen
				extra jam
				Ferrero Rocher
				Frosties
				Fruittella
				gelei
				gelei aardbei
				gelei zonder suiker
				gevulde koek
				gevulde koeken
				Hero jam
				Hollywood chewing-gum
				jam light
				jam pot aardbei
				jam pot abrikoos
				jam pot framboos
				jam zonder suiker
				Kellogg’s
				Kinder
				Kinder Bueno
				Kinder Maxi
				Kinder Surprise
				King pepermunt
				KitKat
				Klene drop
				Knoppers
				Liga
				Lindor
				Lindt
				Lotus Speculoos
				luikse wafel
				M&M’s
				Maltesers
				Mars
				Mentos
				Merci
				Milka
				Milky Way
				Mon Chéri
				Napoleon snoep
				Nature Valley
				paaseieren
				perziken op siroop
				pindakaas pot
				Quality Street
				Raffaello
				Red Band
				Ricola
				schuddebuikjes
				Skittles
				Smarties
				Snickers
				Sportlife
				Sultana
				Tic Tac
				Toblerone
				Tony’s Chocolonely
				Twix
				vanillepudding poeder
				Venco
				Venz hagelslag
				Verkade
				Werther’s Original
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Amandelen', quantity: 200, unit: 'g', container: 'packet', aliases: ['amandel'] },
			{ name: 'Cashewnoten', quantity: 200, unit: 'g', container: 'packet', aliases: ['cashews', 'cashewnoot'] },
			{ name: 'Chips', quantity: 200, unit: 'g', container: 'packet', aliases: ['naturel chips', 'paprikachips'] },
			{ name: 'Gemengde noten', quantity: 200, unit: 'g', container: 'packet', aliases: ['noten', 'notenmix'] },
			{ name: 'Groene olijven', quantity: 200, unit: 'g', container: 'jar', aliases: ['olijven'] },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh', aliases: ['houmous'] },
			{ name: 'Pinda’s', quantity: 250, unit: 'g', container: 'packet', aliases: ['pinda', 'borrelnootjes'] },
			{ name: 'Walnoten', quantity: 200, unit: 'g', container: 'packet', aliases: ['walnoot'] },
		],
		names: {
			fresh: `
				guacamole
				tzatziki
			`,
			dry: `
				bananenchips
				beef jerky
				chiazaad
				chiazaden
				chips paprika
				crackers zout
				duyvis
				gezouten pinda’s
				hazelnoten
				hennepzaad
				kaasstengels
				kroepoek
				lay’s
				lijnzaad
				lupinebonen
				maanzaad
				macadamianoten
				nacho’s
				nootjes
				noten mix
				olijven zonder pit
				paranoten
				pecannoten
				pijnboompitten
				pinda’s gezouten
				pistachenoten
				pompoenpitten
				popcorn
				pringles
				rijstcrackers
				sesamzaad
				tapenade
				tortillachips
				tuc
				tuc crackers
				zonnebloempitten
				zoute chips
				zoutjes
				zwarte olijven
			`,
		},
		examples: {
			fresh: `
				dip knoflook
				dip zoet
				guacamole pot
				kaasdip
				knoflookdip
				kruidendip
			`,
			dry: `
				3D Bugles
				borrelnoten
				bugels
				Bugles
				Cheetos
				Croky
				crostini
				Doritos
				gevulde olijven
				Hamka’s
				Japanse mix
				knoflook crisps
				knoflookcrisps
				Lay’s naturel
				nachos
				Nibb-it
				Ritz
				salsadip
				sesamzaad geroosterd
				studentenhaver
				toastjes
				Tyrrells
				uien crisps
				uiencrisps
				Wokkels
				zoute stengels
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Appelsap', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Bier', quantity: 6, unit: 'piece', container: 'bottle', aliases: ['pils', 'biertjes'] },
			{
				name: 'Bruiswater',
				quantity: 1500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['spa rood', 'mineraalwater met bubbels'],
			},
			{ name: 'Chocolademelk', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['chocomel'] },
			{ name: 'Cola', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['coca-cola', 'frisdrank'] },
			{
				name: 'Filterkoffie',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['koffie', 'gemalen koffie', 'snelfilterkoffie'],
			},
			{ name: 'IJsthee', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['ice tea'] },
			{ name: 'Koffiebonen', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Koffiecups', quantity: 20, unit: 'piece', aliases: ['koffiecapsules', 'nespresso cups'] },
			{ name: 'Koffiepads', quantity: 36, unit: 'piece', aliases: ['senseo'] },
			{
				name: 'Limonadesiroop',
				quantity: 750,
				unit: 'mL',
				container: 'bottle',
				aliases: ['limonade', 'ranja', 'siroop'],
			},
			{ name: 'Mineraalwater', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['water', 'spa blauw'] },
			{ name: 'Rode wijn', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['wijn'] },
			{
				name: 'Sinaasappelsap',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				aliases: ['jus d’orange', 'vruchtensap'],
			},
			{ name: 'Sinas', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['fanta'] },
			{
				name: 'Thee',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['zwarte thee', 'groene thee', 'kruidenthee', 'rooibos'],
			},
			{ name: 'Witte wijn', quantity: 750, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				vers sinaasappelsap
				verse jus d’orange
			`,
			dry: `
				7up
				advocaat
				appelsap troebel
				armagnac
				bessensiroop
				blikje bier
				bronwater
				cappuccino
				cappuccinopoeder
				cassis
				cassissiroop
				cava
				champagne
				coca cola zero
				druivensap
				energiedrank
				espresso
				gemberbier
				gin
				grenadinesiroop
				icetea
				instantkoffie
				isotone drank
				jenever
				kamillethee
				kokoswater
				kombucha
				likeur
				limoncello
				lipton ice tea
				mede
				mojito
				multivitaminensap
				munt thee
				oploskoffie
				pepsi
				piña colada
				prosecco
				red bull
				redbull
				rooibosthee
				rosé
				rum
				sake
				sangria
				sinaasappelsiroop
				sodawater
				spa
				sprite
				spritz
				tequila
				theezakjes
				tomatensap
				tonic
				tonicwater
				vermout
				vodka
				whisky
			`,
		},
		examples: {
			fresh: `
				CoolBest
				flat white
				ijskoffie
				Innocent
				koffie drank
				koffiedrank
				latte
				latte macchiato
				ontbijtdrank
				Tropicana
			`,
			dry: `
				Absolut
				alcoholvrij bier
				Amaretto
				Amstel
				Aperol
				Appelsientje
				appelthee
				Bacardi
				Baileys
				Ballantine’s
				Bar-le-Duc
				Bavaria
				Beerenburg
				Bokma
				Bombay Sapphire
				Brand bier
				Budweiser
				Cabernet Sauvignon
				Campari
				Capri-Sun
				Captain Morgan
				Carlsberg
				chai
				chai latte
				chai latte poeder
				chai thee
				Chardonnay
				Chaudfontaine
				Chianti
				chocolade melk
				chocolademelk fles
				chocolademelk poeder
				chocolademelkpoeder
				chocomel fles
				chocomel melk
				chocomel pak
				chocomel poeder
				citroenlimonadesiroop
				citroensap
				citroensiroop
				citroenthee
				Coca
				Coca Zero
				Coca-Cola Light
				Cointreau
				Corona
				Desperados
				Dolce Gusto
				Douwe Egberts
				Dubbelfrisss
				Duvel
				earl grey
				english breakfast
				espressobonen
				Evian
				Fristi
				Fuze Tea
				Gatorade
				gemalen koffie filter
				gember thee
				gemberthee
				gemberthee citroen
				Get 27
				Gewurztraminer
				glühwein
				Gordon’s
				Grand Marnier
				Grolsch
				Guinness
				hard seltzer
				Havana Club
				Heineken
				Hertog Jan
				Illy
				Jack Daniel’s
				Jägermeister
				Johnnie Walker
				Jupiler
				kaneelthee
				Karvan Cévitam
				Ketel 1
				koffie espresso
				koffie filter
				koffie mokka
				koffiebonen espresso
				Kronenbourg
				kruidnagelthee
				Kusmi Tea
				La Chouffe
				Lambrusco
				Lavazza
				Leffe
				limoenthee
				Lipton
				lungo
				Malibu
				Martini
				matcha
				matcha poeder
				matchathee
				Merlot
				Mogu Mogu
				Monster Energy
				Nescafé
				Nespresso
				Nesquik
				Nestea
				Ovomaltine
				Passoã
				Pepsi Max
				perensap
				Peroni
				Perrier
				Pickwick
				Pinot grigio
				Pinot noir
				Porto
				Powerade
				Radler
				Ramune
				Riesling
				Rioja
				ristretto
				Rivella
				Roosvicee
				Royal Club
				San Pellegrino
				Sauvignon
				Schweppes
				Senseo pads
				sherry
				sinaasappelthee
				Smirnoff
				Starbucks
				Stella Artois
				Syrah
				Taksi
				Tassimo
				Teisseire siroop
				Twinings
				Van Nelle
				Vittel
				Volvic
				Wicky
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Afwasmiddel', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Aluminiumfolie', quantity: 1, unit: 'piece', container: 'roll', aliases: ['folie', 'alufolie'] },
			{ name: 'Handzeep', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['zeep'] },
			{ name: 'Keukenpapier', quantity: 1, unit: 'piece', container: 'roll', aliases: ['keukenrol'] },
			{
				name: 'Sponsjes',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['spons', 'sponzen', 'schuursponsjes'],
			},
			{ name: 'Tandpasta', quantity: 1, unit: 'piece' },
			{ name: 'Toiletpapier', quantity: 1, unit: 'piece', container: 'roll', aliases: ['wc-papier', 'wc-rollen'] },
			{ name: 'Vaatwastabletten', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Vershoudfolie', quantity: 1, unit: 'piece', container: 'roll', aliases: ['huishoudfolie'] },
			{
				name: 'Vuilniszakken',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['vuilniszak', 'afvalzakken'],
			},
			{ name: 'Wasmiddel', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['waspoeder'] },
		],
		names: {
			dry: `
				aanmaakblokjes
				aansteker
				afwas
				afwasborstel
				ajax
				alcoholtester
				allesreiniger
				alu folie
				ariel
				aspirine
				babyflesjes
				babypoeder
				badmat
				bakpapier
				ballonnen
				balpennen
				barbecuekool
				batterijen
				beddengoed
				bezem
				billencrème
				billendoekjes
				blarenpleisters
				bleekmiddel
				bloemen
				bloempot
				blusher
				bos bloemen
				boterhamzakjes
				brandhout
				cadeaupapier
				cif
				condooms
				contactlenzen
				dekbed
				deodorant
				dettol
				diepvrieszakjes
				douchegel
				dreft
				dweil
				enveloppen
				etherische olie
				eyeliner
				fopspeen
				foundation
				geheugenkaart
				glansspoelmiddel
				glasreiniger
				gloeilamp
				gloeilampen
				glorix
				graszaad
				haarelastiekjes
				haargel
				handcrème
				handdoeken
				hoestdrank
				hondenbrokken
				hondenriem
				hondenvoer
				hoofdkussen
				hooi
				houtpellets
				ibuprofen
				incontinentieverband
				inktcartridge
				insectenspray
				kaarsen
				kattenbakvulling
				kattenvoer
				keelpastilles
				kerstboom
				kerstverlichting
				keukentouw
				kledinghangers
				koekenpan
				koffiefilters
				kristalsoda
				kruik
				lenzenvloeistof
				lijm
				lippenbalsem
				lippenstift
				lucifers
				luiers
				luizenshampoo
				maandverband
				magnesiumtabletten
				mascara
				massageolie
				menstruatiecup
				menstruatieondergoed
				microvezeldoek
				motorolie
				mottenballen
				muggenspray
				muizenvallen
				nagellak
				nagellakremover
				nagelvijl
				neusdruppels
				neusspray
				ondergoed
				onkruidverdelger
				ontdooispray
				ontharingscrème
				oogschaduw
				oordopjes
				oplader
				pampers
				panty
				papieren handdoeken
				papieren servetten
				paracetamol
				paraplu
				parfum
				pincet
				plakband
				plantenvoeding
				plasticfolie
				pleisters
				pluggen
				potgrond
				potloden
				printerpapier
				rekenmachine
				robijn
				ruitenwissers
				schaar
				scheermesjes
				scheerschuim
				schoensmeer
				schoonmaakazijn
				schoonmaakmiddel
				schriften
				schroeven
				servetten
				shampoo
				sigaretten
				siliconenkit
				slakkenkorrels
				sokken
				speelgoed
				stekkerdoos
				stofdoek
				sunil
				t-shirt
				tampons
				tandenborstel
				theedoeken
				theelichtjes
				thermometer
				tissues
				toiletreiniger
				tomatenzaden
				usb-stick
				vaatdoek
				vaatdoekjes
				vaatwasmiddel
				vaatwastabs
				verlengsnoer
				visvoer
				vitamines
				vlekkenzout
				vlekverwijderaar
				vlooienband
				voedingssupplementen
				wasknijpers
				wasmiddel gel
				wasverzachter
				waterfilter
				wc blokje
				wc-reiniger
				zakdoekjes
				zelfbruiner
				ziplock zakjes
				zipzakjes
				zonnebrand
				zonnebril
				zoogkompressen
				zout voor vaatwasser
				zwangerschapstest
			`,
		},
		examples: {
			dry: `
				aftershave
				Air Wick
				Ambi Pur
				Andrélon
				Andy
				Aquafresh
				asbak
				Avène
				Axe
				babyfoon
				badjas
				badpak
				bakvorm
				Barbie
				Baygon
				Bepanthen
				bestek
				bh
				Bic
				Bison lijm
				blender
				bloeddrukmeter
				boek
				Bonzo
				boormachine
				borden
				bordspel
				boxershorts
				brita
				broek
				broodrooster
				cadeaukaart
				cadeaulint
				Calgon
				Carmex
				CeraVe
				correctievloeistof
				Dash
				dekbedovertrek
				deken
				Dreft Platinum
				drinkfles
				droogrek
				droogshampoo
				Dubro
				Duracell
				Edet
				Elmex
				Elseve
				emmer
				Energizer
				etiketten
				Eucerin
				Finish
				fotolijst
				Garnier
				geraniums
				gezichtsmasker
				glazen
				glijmiddel
				Glorix bleek
				gordijnen
				Gourmet kat
				gum
				haarborstel
				haarlak
				haarmasker
				hamer
				handschoenen
				Head & Shoulders
				HG
				hoeslaken
				hoodie
				Hot Wheels
				Huggies
				inlegzolen
				iPhone
				jas
				jurk
				kachel
				kam
				kamerplant
				kauwbot
				kerstster
				klei
				kleurboek
				klok
				kniebrace
				knuffel
				koffer
				Komo
				krabpaal
				Kruidvat luiers
				kussensloop
				kwast
				L’Oréal
				La Roche-Posay
				lamp
				leesbril
				legging
				Lego
				Libresse
				liniaal
				Listerine
				map
				markeerstiften
				matras
				Maybelline
				messen
				moccamaster
				mokken
				Mr. Proper
				muts
				naaiset
				Nana
				nepnagels
				nietmachine
				Odorex
				onderbroeken
				ontkalker
				Otrivin
				ovenschaal
				ovenwanten
				overhemd
				Page toiletpapier
				pan
				Pantene
				paperclips
				Paracetamol Kruidvat
				Parodontax
				Pattex
				Persil wasmiddel
				Philips Hue
				pillendoos
				placemats
				plaid
				plakhaken
				plamuur
				Playmobil
				Pokon
				pop
				Popla
				portemonnee
				post-it
				Pritt
				Prodent
				prullenbak
				puntenslijper
				puzzel
				pyjama
				Raid
				Rexona
				Robijn Color
				rok
				rozen
				rugzak
				Sanex
				schilderstape
				schoenen
				schooltas
				schort
				scrub
				Sensodyne
				serum
				sierkussen
				Signal
				Silan
				sjaal
				Skip
				slabbetjes
				slakom
				sloffen
				snijplank
				snoeischaar
				speelkaarten
				spiegel
				spijkerbroek
				spijkers
				Spontex
				Stabilo
				stekkerblok
				Sterilon
				stoffer en blik
				Strepsils
				strijkijzer
				strijkplank
				Sun vaatwas
				tafelkleed
				thermoskan
				tijdschrift
				Timotei
				tonic gezicht
				trap
				trui
				tuinslang
				tupperware
				Varta
				Veet
				ventilator
				verf
				vergiet
				vershouddoosjes
				veters
				vibrator
				Vichy
				Vicks
				viltstiften
				vlekkenmiddel
				vochtvreter
				voerbak
				Vogue deodorant
				wasmand
				waterkoker
				WC Eend
				WD-40
				wekker
				wierook
				Wilkinson
				Witte Reus
				zaklamp
				Zendium
				Ziploc
				Zwitsal
			`,
		},
	},
};
