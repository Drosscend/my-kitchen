import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const polishProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Awokado', quantity: 2, unit: 'piece' },
			{ name: 'Bakłażan', quantity: 1, unit: 'piece', aliases: ['bakłażany', 'oberżyna'] },
			{ name: 'Bataty', quantity: 2, unit: 'piece', aliases: ['batat', 'słodkie ziemniaki'] },
			{ name: 'Brokuł', quantity: 1, unit: 'piece', aliases: ['brokuły'] },
			{ name: 'Buraki', quantity: 1000, unit: 'g', aliases: ['burak', 'buraki czerwone'] },
			{ name: 'Cebula', quantity: 1000, unit: 'g', aliases: ['cebule', 'cebuli', 'czerwona cebula'] },
			{ name: 'Cukinie', quantity: 2, unit: 'piece', aliases: ['cukinia', 'kabaczek'] },
			{ name: 'Czosnek', quantity: 1, unit: 'piece', aliases: ['czosnku'] },
			{ name: 'Dynia', quantity: 1, unit: 'piece', aliases: ['dynia hokkaido'] },
			{ name: 'Fasolka szparagowa', quantity: 500, unit: 'g', aliases: ['fasolka'] },
			{
				name: 'Groszek mrożony',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['groszek', 'zielony groszek', 'mrożony groszek'],
			},
			{ name: 'Kalafior', quantity: 1, unit: 'piece', aliases: ['kalafiory'] },
			{ name: 'Kapusta biała', quantity: 1, unit: 'piece', aliases: ['kapusta'] },
			{ name: 'Kapusta kiszona', quantity: 500, unit: 'g', aliases: ['kiszona kapusta', 'kapusta kwaszona'] },
			{ name: 'Kapusta pekińska', quantity: 1, unit: 'piece', aliases: ['pekińska'] },
			{ name: 'Korzeń pietruszki', quantity: 500, unit: 'g', aliases: ['pietruszka', 'pietruszka korzeń'] },
			{ name: 'Marchew', quantity: 1000, unit: 'g', aliases: ['marchewka', 'marchewki', 'marchwi'] },
			{
				name: 'Mieszanka warzyw',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['warzywa mrożone', 'mrożone warzywa'],
			},
			{ name: 'Ogórek', quantity: 1, unit: 'piece', aliases: ['ogórki', 'ogórek szklarniowy', 'ogórek świeży'] },
			{ name: 'Papryka', quantity: 3, unit: 'piece', aliases: ['papryka czerwona', 'czerwona papryka', 'papryki'] },
			{ name: 'Pieczarki', quantity: 400, unit: 'g', aliases: ['pieczarka', 'grzyby'] },
			{
				name: 'Pomidorki koktajlowe',
				quantity: 250,
				unit: 'g',
				aliases: ['pomidorki', 'pomidory koktajlowe', 'pomidorki cherry'],
			},
			{ name: 'Pomidory', quantity: 1000, unit: 'g', aliases: ['pomidor', 'pomidory malinowe', 'pomidorów'] },
			{ name: 'Pory', quantity: 2, unit: 'piece', aliases: ['por'] },
			{ name: 'Rukola', quantity: 100, unit: 'g' },
			{ name: 'Rzodkiewki', quantity: 1, unit: 'piece', aliases: ['rzodkiewka'] },
			{ name: 'Sałata', quantity: 1, unit: 'piece', aliases: ['sałata masłowa'] },
			{ name: 'Sałata lodowa', quantity: 1, unit: 'piece', aliases: ['lodowa'] },
			{ name: 'Seler', quantity: 1, unit: 'piece', aliases: ['seler korzeniowy'] },
			{ name: 'Szparagi', quantity: 500, unit: 'g', aliases: ['szparag'] },
			{ name: 'Szpinak', quantity: 150, unit: 'g', aliases: ['świeży szpinak', 'szpinak baby'] },
			{
				name: 'Szpinak mrożony',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['mrożony szpinak'],
			},
			{ name: 'Włoszczyzna', quantity: 1, unit: 'piece', container: 'packet', aliases: ['warzywa na rosół'] },
			{ name: 'Ziemniaki', quantity: 2000, unit: 'g', aliases: ['ziemniak', 'kartofle', 'pyry', 'ziemniaków'] },
		],
		names: {
			fresh: `
				boczniaki
				boćwina
				borowiki
				bób
				brukselka
				cebula biała
				cebula czerwona
				cebula dymka
				chrzan korzeń
				dynia makaronowa
				dynia piżmowa
				endywia
				fasolka żółta
				grzyby shiitake
				jarmuż
				kalarepa
				kapusta czerwona
				kapusta pak choi
				kapusta włoska
				karczochy
				kiełki
				kiełki fasoli mung
				kiełki rzodkiewki
				kukurydza cukrowa
				kurki
				mangold
				marchew młoda
				ogórek gruntowy
				opieńki
				papryczka chili
				papryka zielona
				papryka żółta
				pasternak
				podgrzybki
				pomidor gruntowy
				radicchio
				roszponka
				rukiew wodna
				rzepa
				rzodkiew czarna
				sałata rzymska
				seler naciowy
				shiitake
				skorzonera
				soliród
				szalotka
				szczaw
				szparagi białe
				szparagi zielone
				szpinak świeży
				topinambur
				ziemniaki mączyste
				ziemniaki młode
				ziemniaki sałatkowe
			`,
			frozen: `
				grzyby mieszane mrożone
				mrożona bamia
				mrożona cebula
				mrożona cukinia
				mrożona fasolka szparagowa
				mrożona kapusta
				mrożona kukurydza
				mrożona marchew
				mrożona mieszanka do woka
				mrożona mieszanka warzyw
				mrożona papryka
				mrożone brokuły
				mrożone grzyby leśne
				mrożone kurki
				mrożony kalafior
				szparagi mrożone
			`,
		},
		examples: {
			fresh: `
				1 szt. cebuli
				2 główki czosnku
				2 szt. cukinii
				3 szt. papryki
				500 g pieczarek
				brokoly
				cebl.
				czosn.
				kap. kiszona
				kapusta kisz.
				kapusta kiszonna
				kg ogórków
				kilo kalafiora
				march.
				mieszanka sałat z rukolą
				pęczek botwinki
				pęczek rukoli
				pęczek rzodkiewek
				pieczareki
				pieczarki swieże
				pomidorki cherr
				pomidorry
				pomidory koktajl
				pół kilo papryki
				pół kilo ziemniaków
				ziemn. mączyste
				ziemn. młode
				ziemniakii
			`,
			frozen: `
				brokuly mrozone
				Hortex brokuły
				Hortex fasolka
				Hortex kalafior
				Hortex mieszanka chińska
				Hortex szpinak
				Hortex warzywa na patelnię
				mieszanka chińska do smażenia
				mieszanka warzyw na patelnię
				mieszanka warzyw na zupę
				pieczarki mrozone
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Ananas', quantity: 1, unit: 'piece', aliases: ['ananasy'] },
			{ name: 'Arbuz', quantity: 1, unit: 'piece', aliases: ['arbuzy'] },
			{ name: 'Banany', quantity: 5, unit: 'piece', aliases: ['banan'] },
			{ name: 'Borówki', quantity: 250, unit: 'g', aliases: ['borówki amerykańskie', 'borówka'] },
			{ name: 'Brzoskwinie', quantity: 4, unit: 'piece', aliases: ['brzoskwinia'] },
			{ name: 'Cytryny', quantity: 3, unit: 'piece', aliases: ['cytryna'] },
			{ name: 'Grejpfrut', quantity: 1, unit: 'piece', aliases: ['grapefruit', 'grejpfruty'] },
			{ name: 'Gruszki', quantity: 4, unit: 'piece', aliases: ['gruszka'] },
			{ name: 'Jabłka', quantity: 1000, unit: 'g', aliases: ['jabłko', 'jabłek'] },
			{ name: 'Kiwi', quantity: 4, unit: 'piece' },
			{ name: 'Klementynki', quantity: 1000, unit: 'g', aliases: ['klementynka'] },
			{ name: 'Limonki', quantity: 2, unit: 'piece', aliases: ['limonka'] },
			{ name: 'Maliny', quantity: 250, unit: 'g', aliases: ['malina'] },
			{ name: 'Mandarynki', quantity: 1000, unit: 'g', aliases: ['mandarynka'] },
			{ name: 'Mango', quantity: 1, unit: 'piece' },
			{ name: 'Melon', quantity: 1, unit: 'piece', aliases: ['melony'] },
			{ name: 'Nektarynki', quantity: 4, unit: 'piece', aliases: ['nektarynka'] },
			{
				name: 'Owoce mrożone',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['mrożone owoce', 'mieszanka owoców'],
			},
			{ name: 'Pomarańcze', quantity: 1000, unit: 'g', aliases: ['pomarańcza'] },
			{ name: 'Rodzynki', quantity: 100, unit: 'g', container: 'packet', state: 'dry', aliases: ['rodzynek'] },
			{ name: 'Śliwki', quantity: 500, unit: 'g', aliases: ['śliwka', 'węgierki'] },
			{ name: 'Truskawki', quantity: 500, unit: 'g', aliases: ['truskawka'] },
			{ name: 'Winogrona', quantity: 500, unit: 'g', aliases: ['winogrono'] },
		],
		names: {
			fresh: `
				agrest
				aronia
				bergamotka
				czereśnie
				figi świeże
				granat
				gruszka konferencja
				gruszka nashi
				guawa
				jabłko antonówka
				jabłko gala
				jabłko ligol
				jabłko szara reneta
				jagody
				jeżyny
				kaki
				kiwi żółte
				kokos
				liczi
				mandarynki hiszpańskie
				marakuja
				miechunka
				mirabelki
				morele
				papaja
				pigwa
				pitaja
				plantan
				pomelo
				porzeczka
				porzeczki czarne
				porzeczki czerwone
				rambutan
				renklody
				śliwka węgierka
				winogrona białe
				winogrona czerwone
				wiśnie
			`,
			frozen: `
				aronia mrożona
				jeżyny mrożone
				mrożona mieszanka owoców leśnych
				mrożone borówki
				mrożone jagody
				mrożone maliny
				mrożone mango
				mrożone truskawki
				mrożone wiśnie
				mrożony ananas
			`,
			dry: `
				ananas suszony
				czarne porzeczki suszone
				daktyle
				daktyle medjool
				jagody goji
				mieszanka suszonych owoców
				morele suszone
				owoce goji
				rodzynki sułtańskie
				suszona żurawina
				suszone banany
				suszone figi
				suszone jabłka
				suszone mango
				suszone morele
				suszone śliwki
				śliwki suszone bez pestek
				żurawina suszona
			`,
		},
		examples: {
			fresh: `
				2 kg pomarańczy
				2 szt. jabłek
				3 szt. bananów
				bananny
				bananyy
				cyt.
				kg bananów
				kilogram jabłek
				kilogram truskawek
			`,
			frozen: `
				Hortex borówki
				Hortex jagody
				Hortex maliny
				Hortex mieszanka leśna
				Hortex wiśnie
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Biała kiełbasa', quantity: 500, unit: 'g', aliases: ['kiełbasa biała'] },
			{ name: 'Boczek', quantity: 200, unit: 'g', aliases: ['boczek wędzony', 'bekon'] },
			{ name: 'Filet z indyka', quantity: 500, unit: 'g', aliases: ['pierś z indyka', 'indyk'] },
			{ name: 'Kabanosy', quantity: 120, unit: 'g', aliases: ['kabanos'] },
			{ name: 'Karkówka', quantity: 600, unit: 'g' },
			{
				name: 'Kiełbasa',
				quantity: 400,
				unit: 'g',
				aliases: ['kiełbasa śląska', 'kiełbasa zwyczajna', 'kiełbaski', 'kiełbasa krakowska'],
			},
			{ name: 'Kotlety schabowe', quantity: 4, unit: 'piece', aliases: ['schabowe', 'kotlet schabowy'] },
			{ name: 'Kurczak cały', quantity: 1, unit: 'piece', aliases: ['kurczak', 'cały kurczak'] },
			{ name: 'Mielona wołowina', quantity: 500, unit: 'g', aliases: ['mięso mielone wołowe'] },
			{ name: 'Mięso mielone', quantity: 500, unit: 'g', aliases: ['mielone', 'mięso mielone wieprzowe'] },
			{ name: 'Parówki', quantity: 250, unit: 'g', aliases: ['parówka'] },
			{
				name: 'Piersi z kurczaka',
				quantity: 600,
				unit: 'g',
				aliases: ['pierś z kurczaka', 'filet z kurczaka', 'filety z kurczaka'],
			},
			{ name: 'Polędwiczka wieprzowa', quantity: 500, unit: 'g', aliases: ['polędwiczki'] },
			{ name: 'Salami', quantity: 100, unit: 'g' },
			{ name: 'Schab', quantity: 1000, unit: 'g', aliases: ['schab bez kości'] },
			{ name: 'Skrzydełka z kurczaka', quantity: 1000, unit: 'g', aliases: ['skrzydełka'] },
			{ name: 'Szynka', quantity: 150, unit: 'g', aliases: ['szynka gotowana', 'szynka konserwowa'] },
			{
				name: 'Udka z kurczaka',
				quantity: 1000,
				unit: 'g',
				aliases: ['udko', 'uda z kurczaka', 'podudzia z kurczaka', 'pałki z kurczaka'],
			},
			{ name: 'Wędlina drobiowa', quantity: 120, unit: 'g', aliases: ['wędlina', 'szynka z indyka'] },
			{ name: 'Wołowina', quantity: 1000, unit: 'g', aliases: ['wołowina na rosół', 'szponder'] },
			{ name: 'Żeberka', quantity: 1000, unit: 'g', aliases: ['żeberka wieprzowe'] },
		],
		names: {
			fresh: `
				antrykot
				befsztyk
				boczek parzony
				boczek surowy
				boczek w plastrach
				bresaola
				chorizo
				cielęcina
				cielęcina na gulasz
				filet z kaczki
				foie gras
				frankfurterki
				gęś
				golonka
				golonka jagnięca
				indyk cały
				jagnięcina
				kabanosy drobiowe
				kaczka
				kaszanka
				kiełbasa cygańska
				kiełbasa czosnkowa
				kiełbasa jałowcowa
				kiełbasa myśliwska
				kiełbasa paprykowa
				kiełbasa podwawelska
				kiełbasa sucha
				kiełbasa toruńska
				kiełbasa wiejska
				kiełbasa żywiecka
				kotlety schabowe surowe
				królik
				krupnioki
				łopatka jagnięca
				łopatka wieprzowa
				mięso mielone mieszane
				mortadela
				ogon wołowy
				parówki drobiowe
				parówki wieprzowe
				parówki z szynki
				pastrami
				pasztet
				pasztet drobiowy
				perliczka
				pieczeń rzymska
				pierś indycza
				pierś z kaczki
				polędwica sopocka
				polędwica wieprzowa
				polędwica wołowa
				policzki wołowe
				prosciutto
				przepiórka
				rostbef
				rumsztyk
				salceson
				schab pieczony
				schab wieprzowy
				serca drobiowe
				skrzydła indycze
				słonina
				stek wołowy
				stek z polędwicy
				szynka drobiowa
				szynka indycza
				szynka parmeńska
				szynka serrano
				szynka wędzona
				szynka wieprzowa gotowana
				szynka z kością
				udka kacze
				udka z kaczki
				udko indycze
				udziec barani
				wątróbka drobiowa
				wątróbka wieprzowa
				wątróbka wołowa
				wędlina z indyka
				wołowina na gulasz
				żeberka wołowe
				żołądki drobiowe
			`,
		},
		examples: {
			fresh: `
				0,25 kg szynki
				0,5 kg filetów z kurczaka
				1 kurczak 1,5 kg
				baranina
				befsztyk tatarski
				Berlinki
				Drobimex
				dziczyzna
				dzik
				fil. z indyka
				fil. z kurczaka
				Indykpol
				jeleń
				karkówka wp.
				kiełb. krak.
				kiełb. myśliwska
				kiełb. śląska
				korpus z kurczaka
				Krakus
				kurczka
				metka
				mięso mielon.
				Morliny
				Morliny kiełbasa
				Morliny parówki
				ozorki
				pasztet pieczony
				pierś z kurcz.
				plasterki szynki
				podudzia
				pół kilo mięsa mielonego
				pręga wołowa
				smalec
				Sokołów
				Sokołów parówki
				szynka wieprzowa
				szynka wp.
				Tarczyński
				Tarczyński kabanosy
				Tarczyński parówki
				tatar
				wątróbka
				wieprzowina mielona
				wołowina gulaszowa
				wołowina mielona
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Dorsz', quantity: 400, unit: 'g', aliases: ['filet z dorsza'] },
			{
				name: 'Filety rybne mrożone',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['mrożona ryba', 'ryba', 'mintaj', 'morszczuk', 'miruna'],
			},
			{ name: 'Krewetki', quantity: 200, unit: 'g', aliases: ['krewetka'] },
			{ name: 'Łosoś', quantity: 400, unit: 'g', aliases: ['filet z łososia', 'filety z łososia', 'łososia'] },
			{ name: 'Łosoś wędzony', quantity: 100, unit: 'g', aliases: ['wędzony łosoś'] },
			{ name: 'Makrela wędzona', quantity: 300, unit: 'g', aliases: ['makrela', 'wędzona makrela'] },
			{ name: 'Pstrąg', quantity: 2, unit: 'piece', aliases: ['pstrągi'] },
			{
				name: 'Śledzie',
				quantity: 250,
				unit: 'g',
				aliases: ['śledź', 'śledzie w oleju', 'śledzie w śmietanie', 'matiasy'],
			},
		],
		names: {
			fresh: `
				dorada
				flądra
				halibut
				homar
				ikra czerwona
				ikra pstrąga
				kalmary
				karp
				kawior z tasza
				krab
				krewetki gotowane
				krewetki królewskie
				krewetki surowe
				labraks
				langustynki
				leszcz
				łosoś atlantycki
				łosoś gravlax
				łosoś w plastrach
				małże
				okoń
				okoń morski
				ostrygi
				ośmiornica
				paluszki krabowe
				paluszki surimi
				płastuga
				płaszczka
				przegrzebki
				pstrąg wędzony
				ryba wędzona
				sandacz
				sercówki
				sum
				szczupak
				szprot wędzony
				śledzie w zalewie octowej
				śledź marynowany
				śledź solony
				ślimaki
				tilapia
				tuńczyk filet
				tuńczyk świeży
				tuńczyk w plastrach
				węgorz wędzony
				żabie udka
				żabnica
			`,
			frozen: `
				dorsz mrożony
				filet rybny mrożony
				filet z dorsza mrożony
				halibut mrożony
				homar mrożony
				kalmar mrożony
				kraby mrożone
				krewetki mrożone
				łosoś mrożony
				małże mrożone
				mintaj mrożony
				morszczuk mrożony
				omułki mrożone
				ośmiornica mrożona
				owoce morza
				pangasius mrożony
				tilapia mrożona
				tuńczyk mrożony
			`,
		},
		examples: {
			fresh: `
				kawior
				matjasy
				mule
				raki
				rolmopsy
				sola
				szprotki wędzone
				węgorz
			`,
			frozen: `
				filety z mintaja mrożone
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Camembert', quantity: 120, unit: 'g', aliases: ['brie', 'ser pleśniowy'] },
			{ name: 'Feta', quantity: 200, unit: 'g', aliases: ['ser feta', 'ser sałatkowy'] },
			{ name: 'Gouda', quantity: 250, unit: 'g', aliases: ['ser żółty', 'ser gouda', 'ser żółty w plastrach'] },
			{ name: 'Jajka', quantity: 10, unit: 'piece', aliases: ['jajko', 'jaja', 'jaj', 'jajek'] },
			{ name: 'Jogurt grecki', quantity: 400, unit: 'g' },
			{ name: 'Jogurt naturalny', quantity: 400, unit: 'g', aliases: ['jogurt'] },
			{ name: 'Jogurty', quantity: 4, unit: 'piece', aliases: ['jogurty owocowe', 'jogurt owocowy'] },
			{ name: 'Kefir', quantity: 400, unit: 'mL', container: 'bottle' },
			{ name: 'Margaryna', quantity: 400, unit: 'g', aliases: ['margaryna do pieczenia'] },
			{ name: 'Masło', quantity: 200, unit: 'g', aliases: ['masło ekstra', 'masła', 'osełka'] },
			{ name: 'Maślanka', quantity: 500, unit: 'mL', container: 'carton' },
			{ name: 'Mleko', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['mleko świeże', 'mleka'] },
			{ name: 'Mleko kokosowe', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{
				name: 'Mleko UHT',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['mleko w kartonie'],
			},
			{ name: 'Mozzarella', quantity: 125, unit: 'g', aliases: ['mozarella'] },
			{
				name: 'Napój owsiany',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['mleko owsiane'],
			},
			{ name: 'Oscypek', quantity: 1, unit: 'piece', aliases: ['oscypki', 'ser góralski'] },
			{ name: 'Parmezan', quantity: 150, unit: 'g', aliases: ['parmezanu', 'grana padano'] },
			{ name: 'Serek homogenizowany', quantity: 200, unit: 'g', aliases: ['danio', 'homogenizowany'] },
			{ name: 'Serek śmietankowy', quantity: 135, unit: 'g', aliases: ['philadelphia', 'almette', 'serek kanapkowy'] },
			{ name: 'Serek wiejski', quantity: 200, unit: 'g' },
			{ name: 'Skyr', quantity: 150, unit: 'g' },
			{ name: 'Śmietana', quantity: 200, unit: 'g', aliases: ['śmietana 18', 'kwaśna śmietana', 'śmietany'] },
			{
				name: 'Śmietanka 30%',
				quantity: 200,
				unit: 'mL',
				container: 'carton',
				aliases: ['śmietanka', 'śmietanka kremówka', 'kremówka'],
			},
			{ name: 'Twaróg', quantity: 250, unit: 'g', aliases: ['biały ser', 'ser biały', 'twaróg półtłusty'] },
		],
		names: {
			fresh: `
				białka jaj w kartonie
				budyń w kubku
				bundz
				burrata
				cheddar
				crème fraîche
				deser mleczny
				deser sojowy
				edam
				emmental
				gorgonzola
				halloumi
				jajka ekologiczne
				jajka przepiórcze
				jajka wiejskie
				jogurt pitny
				jogurt wanilia
				manchego
				margaryna do smarowania
				mascarpone
				masło extra
				masło roślinne
				mleko 1,5%
				mleko 2%
				mleko 3,2%
				mleko bez laktozy
				mleko kozie
				mleko owcze
				mozzarella light
				pecorino
				ricotta
				scamorza
				ser brie
				ser cottage
				ser do raclette
				ser halloumi
				ser kozi
				ser topiony
				ser topiony w plastrach
				ser wegański
				ser żółty tarty
				serek Danio
				serek mascarpone
				śmietana 12%
				śmietana 30%
				śmietana kwaśna
				twarożek
				twarożek ze szczypiorkiem
				twaróg chudy
			`,
			dry: `
				masło klarowane
				mleko długotrwałe
				mleko skondensowane
				napój kokosowy
				napój kokosowy słodzony
				napój migdałowy
				napój ryżowy
				napój sojowy
				napój sojowy smakowy
				śmietanka 30% do zup
				śmietanka UHT do kawy
			`,
		},
		examples: {
			fresh: `
				1 l mleka 3,2
				1 litr mleka
				200 g sera żółtego
				250 g twarogu
				30 jaj ściółkowych
				400 g sera feta
				500 g twarogu
				6 jajek wiejskich
				Actimel
				Activia
				Almette serek
				Alpro
				Ayran
				Babybel
				Bakoma deser
				Bakuś
				Boursin
				bryndza
				budyń gotowy
				budyń waniliowy na mleku
				ćwiartka masła
				ćwierć kilo sera
				Danette
				Danio truskawkowe
				Danio Vanilla
				Danone
				Danone Actimel
				Danone Activia
				Danone Danonki
				Delma
				Galbani
				Hochland
				Hochland plastry
				Hochland serek
				jog. grecki 0%
				jog. nat.
				jog. owocowy 150 g
				Jogobella
				Jogurt Activia naturalna
				Jogurt bez laktozy
				Jogurt Danone Bio
				Jogurt grecki Fage
				Jogurt grecki Oikos
				Jogurt kokosowy roślinny
				Jogurt light
				Jogurt Mleczna Dolina
				Jogurt Müller Corner
				Jogurt owsiany
				Jogurt pitny Danone
				Jogurt sojowy naturalny
				Jogurt z granolą
				Jogurt z musli
				Jogurt Zott Primo
				Kasia margaryna
				Kasztelan Gouda
				kefir 2%
				kefor
				Kiri
				kostka masła 200 g
				kostka masła 82%
				La Vache qui rit
				Leerdammer
				Lurpak
				Łaciate masło
				Łowicz mleko
				masło czosnkowe
				masło ziołowe
				Milandia
				mleko 2 proc
				mleko 3,2 proc
				Mlekovita jogurt
				Mlekovita ser
				Mlekovita śmietana
				Monte
				Mozzarella di bufala
				Mozzarella do pizzy
				Mozzarella kulki
				Mozzarella w zalewie
				Müller jogurt
				Oikos
				Oscypek wędzony
				Osełka masła
				paczka 6 jaj
				Parmigiano reggiano
				Philadelphia klasyczny
				Philadelphia light
				Piątnica
				Piątnica ricotta
				President Brie
				President Camembert
				President masło extra
				President Mozzarella
				Rama
				Redykołka
				Saint Agur
				Ser Burrata
				Ser Cheddar Mature
				Ser feta w zalewie
				Ser feta z oliwkami
				Ser Gorgonzola
				Ser halloumi grillowany
				Ser Havarti
				Ser Lazur
				Ser Maasdam
				Ser Madera
				Ser Morbier
				Ser Mozzarella Galbani
				Ser parmigiano
				Ser pizzowy
				Ser pizzowy tarty
				Ser Provolone
				Ser Raclette
				Ser Stracciatella
				Ser Tilsit
				Ser wiejski
				Ser z czosnkiem
				Ser z oliwkami
				Ser z suszonymi pomidorami
				Ser z ziołami
				ser żółt.
				ser żółt. tarty
				Ser żółty w kostce
				Serek Fresco
				Serek homo naturalny
				Serek homo truskawkowy
				Serek homo waniliowy
				serek topiony
				szt. jogurtu
				śm. 18%
				śm. 30% kremówka
				twarog pólt
				Twarożek z ogórkiem
				Twarożek z rzodkiewką
				Twaróg sernikowy
				Twaróg wiejski
				Yakult
				Zott
				Zott Jogobella
				Zott Monte
				zsiadłe mleko
			`,
			dry: `
				0,5 l śmietanki 30
				Bebiko
				Bebilon
				Łaciate UHT
				masło w puszce
				mleko kokosowe w kartonie
				mleko kokosowe w puszce
				mleko modyfikowane
				mleko w proszku
				mleko zagęszczone słodzone
				Nido
				Oatly
				śmietanka kokosowa
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Bagietka', quantity: 1, unit: 'piece', aliases: ['bagietki', 'bagietka czosnkowa'] },
			{ name: 'Bułki', quantity: 6, unit: 'piece', aliases: ['bułka', 'kajzerki', 'kajzerka'] },
			{ name: 'Bułki do burgerów', quantity: 4, unit: 'piece', aliases: ['bułki do hamburgerów'] },
			{
				name: 'Chleb',
				quantity: 1,
				unit: 'piece',
				aliases: ['chleb krojony', 'chleb pszenno-żytni', 'chleb pszenny', 'bochenek'],
			},
			{ name: 'Chleb na zakwasie', quantity: 1, unit: 'piece', aliases: ['chleb żytni', 'chleb razowy'] },
			{ name: 'Chleb tostowy', quantity: 500, unit: 'g', aliases: ['tosty', 'chleb na tosty'] },
			{
				name: 'Cukier',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['cukier biały', 'cukru'],
			},
			{ name: 'Cukier puder', quantity: 400, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Cukier wanilinowy',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['cukier waniliowy'],
			},
			{
				name: 'Drożdże suszone',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['drożdże instant'],
			},
			{ name: 'Drożdże świeże', quantity: 100, unit: 'g', aliases: ['drożdże', 'świeże drożdże'] },
			{ name: 'Drożdżówki', quantity: 4, unit: 'piece', aliases: ['drożdżówka'] },
			{ name: 'Kakao', quantity: 150, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Mąka pszenna',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['mąka', 'mąki', 'mąka tortowa'],
			},
			{
				name: 'Mąka ziemniaczana',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['skrobia ziemniaczana', 'krochmal'],
			},
			{ name: 'Pączki', quantity: 4, unit: 'piece', aliases: ['pączek'] },
			{ name: 'Proszek do pieczenia', quantity: 1, unit: 'piece', container: 'packet', state: 'dry' },
			{ name: 'Rogale', quantity: 4, unit: 'piece', aliases: ['rogal', 'rogaliki', 'croissanty'] },
			{ name: 'Soda oczyszczona', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['soda'] },
			{ name: 'Tortille', quantity: 6, unit: 'piece', aliases: ['tortilla', 'wrapy', 'placki tortilla'] },
		],
		names: {
			fresh: `
				bajgiel
				bajgle
				bliny
				bułeczki do hot dogów
				bułka do hamburgera
				bułka do hot doga
				bułka grahamka
				bułka hamburgerowa
				bułka kajzerka
				bułka maślana
				bułka paryska
				bułka pszenna
				bułka pszenno-żytnia
				bułka wrocławska
				bułka z ziarnami
				bułka żytnia
				bułki maślane
				chałka
				chleb bezglutenowy
				chleb czosnkowy
				chleb francuski
				chleb graham
				chleb kukurydziany
				chleb orkiszowy
				chleb pełnoziarnisty
				chleb pita
				chleb słonecznikowy
				chleb tostowy pełnoziarnisty
				chleb wiejski
				chleb włoski
				chleb z suszonymi pomidorami
				chleb z ziarnami
				chleb żytnio-pszenny
				chlebek naan
				ciabatta
				ciabatta mini
				croissant
				focaccia
				kajzerka pełnoziarnista
				naan
				pieczywo żytnie
				pita
				pumpernikiel
				rogal francuski
				rogalik maślany
				strucla
				tortilla kukurydziana
				tortilla pszenna
				wrap
			`,
			dry: `
				agar
				barwnik spożywczy
				chlebki kukurydziane
				cukier brązowy
				cukier demerara
				cukier kokosowy
				cukier trzcinowy
				ekstrakt waniliowy
				erytrytol
				groszek ptysiowy
				grzanki
				guma ksantanowa
				kakao gorzkie
				ksylitol
				laska wanilii
				lukier
				lukier w tubce
				mak
				mak mielony
				mąka bezglutenowa
				mąka chlebowa
				mąka gryczana
				mąka jaglana
				mąka kokosowa
				mąka kukurydziana
				mąka orkiszowa
				mąka pszenna pełnoziarnista
				mąka pszenna typ 500
				mąka pszenna typ 650
				mąka razowa
				mąka ryżowa
				mąka z ciecierzycy
				mąka żytnia
				pandoro
				panettone
				pektyna
				pieczywo chrupkie
				polewa czekoladowa
				posypka
				słodzik
				stevia
				stewia
				sucharki
				suchary
				syrop glukozowy
				wafle kukurydziane
				wafle ryżowe
				wiórki czekoladowe
				zakwas
				żelatyna
			`,
		},
		examples: {
			fresh: `
				1 bochenek chleba
				10 bułek
				2 opakowania tortilli
				3 szt. bułek
				6 bułek kajzerek
				8 tortilli
				bułka cynamonowa
				bułka z jagodami
				bułka z powidłami
				bułka z rodzynkami
				bułki do hot dogów
				drożdże śwież.
				drożdżówka z jagodami
				drożdżówka z makiem
				drożdżówka z serem
				kostka 100 g drożdży
				kostka 50 g drożdży
				lawasz
				obwarzanki
				pączki z różą
				pół bochenka chleba
				rogal z makiem
				rogalik z czekoladą
			`,
			dry: `
				2 kg mąki pszennej
				500 g mąki pszennej
				andruty
				aromat waniliowy
				bakalie na ciasto
				ciasto biszkoptowe w proszku
				cuk. puder
				cukier w kostkach
				cukier z wanilią
				cukr. puder
				Delecta
				Dr. Oetker drożdże
				Dr. Oetker mąka
				Dr. Oetker proszek
				Dr. Oetker wanilina
				kakao w proszku
				kruszonka z cynamonem
				masa krówkowa
				masa makowa
				masło kakaowe
				mąk. pszenna
				mąk. ziemn.
				mąk. żytnia
				Melvit mąka
				mieszanka do ciasta
				mieszanka do pancakes
				mieszanka na naleśniki
				mieszanka na pierniki
				paluszki grissini
				proszek do piecz.
				proszek do pieczenia ciast
				saszetka 20 g drożdży
				saszetka 7 g drożdży
				wafle tortowe
				Winiary żelatyna
				Żelfix
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Barszcz czerwony', quantity: 500, unit: 'mL', container: 'carton', aliases: ['barszcz'] },
			{ name: 'Bigos', quantity: 500, unit: 'g' },
			{ name: 'Ciasto francuskie', quantity: 1, unit: 'piece' },
			{ name: 'Ciasto na pizzę', quantity: 1, unit: 'piece' },
			{ name: 'Gołąbki', quantity: 2, unit: 'piece', aliases: ['gołąbek'] },
			{ name: 'Gotowe danie', quantity: 1, unit: 'piece', aliases: ['danie gotowe'] },
			{ name: 'Naleśniki', quantity: 4, unit: 'piece', aliases: ['naleśnik'] },
			{ name: 'Paluszki rybne', quantity: 300, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Pierogi', quantity: 400, unit: 'g', aliases: ['pierogi ruskie', 'pierogi z mięsem'] },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza mrożona', quantity: 1, unit: 'piece', state: 'frozen', aliases: ['mrożona pizza'] },
			{ name: 'Sałatka jarzynowa', quantity: 400, unit: 'g', aliases: ['sałatka warzywna', 'sałatka'] },
			{ name: 'Surówka', quantity: 300, unit: 'g', aliases: ['surówka z kapusty', 'coleslaw'] },
			{ name: 'Tofu', quantity: 180, unit: 'g' },
			{ name: 'Żurek', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['żur'] },
		],
		names: {
			fresh: `
				ciasto drożdżowe
				ciasto na pierogi
				flaki
				gazpacho
				gołąbki w liściach winogron
				kotlet mielony
				kotlety z tofu
				krupnik
				lasagne
				musaka
				naleśniki gotowe
				pierogi z kapustą i grzybami
				pierogi z kaszą
				pierogi z serem
				pierogi z soczewicą
				pierogi z ziemniakami
				pierożki gyoza
				pizza margherita
				pulpety
				ravioli
				sajgonki
				sałatka cezar
				sałatka grecka
				samosy
				seitan
				sushi
				tapas
				tempeh
				tofu jedwabne
				tofu wędzone
				tortellini
				wegańskie burgery
				wegańskie kiełbaski
				zapiekanka makaronowa
				zupa brokułowa
				zupa grochowa
				zupa jarzynowa
				zupa kalafiorowa
				zupa ogórkowa
				zupa pomidorowa
			`,
			frozen: `
				burger wołowy mrożony
				kotlety panierowane mrożone
				krokiety mrożone
				nuggetsy
				nuggetsy rybne
				nuggetsy z kurczaka
				paluszki rybne mrożone
				pierogi bezglutenowe
				pierogi mrożone
				pierogi ruskie mrożone
				placki ziemniaczane mrożone
				tortellini mrożone
				uszka mrożone
			`,
			dry: `
				zupki instant
			`,
		},
		examples: {
			fresh: `
				bagietka z szynką
				barszcz biały
				barszcz z uszkami
				bibimbap
				bigos domowy
				bigos staropolski
				bigos z kapustą kiszoną
				bigos z kapusty kiszonej z grzybami
				bitki wołowe
				bułka z kiełbasą
				buraczki zasmażane
				burger wołowy
				burrito
				carbonara
				cheeseburger
				chili con carne
				ciasto francuskie gotowe
				ciasto kruche gotowe
				ciasto na chleb
				ciasto na kluski
				ciasto na naleśniki
				ciasto na pasztet
				ciasto na pączki
				ciasto na pierniki
				ciasto na placki
				ciasto na sernik
				ciasto na strudel
				ciasto na wafle
				ciasto parzone
				dim sum
				dwie porcje pierogów
				falafel
				fasolka z boczkiem
				flaczki
				flaki wołowe
				frytki z McDonalda
				gołąbki w sosie pomidorowym
				gołąbki z kaszą gryczaną
				gratin ziemniaczany
				groch z kiełbasą
				gulasz wołowy
				gulasz z dziczyzny
				gyros z kurczaka
				hamburger
				hot dog z parówką
				kanapka z kurczakiem
				kanapka z szynką
				kapusta z grochem
				kapustka zasmażana
				kapuśniak z kiszonej kapusty
				karp po żydowsku
				karp w galarecie
				kaszanka z cebulą
				kebab
				kebab w bułce
				kebab w pita
				kluski leniwe z cukrem
				kluski śląskie gotowane
				kotlet de volaille
				kotlet drobiowy panierowany
				kotlet schabowy panierowany
				kotlety mielone
				kotlety rybne
				krem z dyni z pestkami
				krem z kalafiora
				krokiety
				krokiety z kapustą
				krokiety z mięsem
				kurczak teriyaki
				kurczak tikka masala
				kurczak w panierce
				kurczak w sosie słodko-kwaśnym
				kurczak z rożna
				kurczak z ryżem w pudełku
				leczo domowe
				leczo z kiełbasą
				mizeria
				naleśniki z mięsem
				naleśniki z serem
				onigiri
				pad thai
				pad thai w kartonie
				paella
				pancakes
				pancakes gotowe
				panini z mozzarellą
				pasta jajeczna
				pho wołowe
				pieczony kurczak z ziemniakami
				pierogi leniwe
				pierożki z kaczką
				pilaw z kurczakiem
				pilaw z kurczakiem w pudełku
				pizza capricciosa
				pizza ciasto gotowe
				pizza cztery sery
				pizza domowa
				pizza na cienkim cieście
				pizza w kartonie
				pizza z kebabem
				pizza z salami
				pizza z szynką i pieczarkami
				placki po węgiersku
				placki ziemniaczane
				placki ziemniaczane z cebulą
				plov
				plov z baraniną
				poke bowl
				pomidorówka z makaronem
				porcja 150 g sałatki
				porcja 300 g bigosu
				pół kilo pierogów
				pstrąg w migdałach
				pulpety w sosie
				pyzy z mięsem
				pyzy z okrasą
				racuchy z jabłkami
				ramen
				risotto grzybowe
				roladki z kapusty
				rosół z kury
				rosół z makaronem
				ryba po grecku
				ryba w occie
				sajgonki świeże
				sałatka caprese
				sałatka śledziowa
				sałatka z buraczkami
				sałatka z fetą
				sałatka z kurczakiem
				sałatka z tuńczykiem
				sałatka ziemniaczana
				shawarma
				spaghetti bolognese
				surówka z kapusty pekińskiej
				surówka z marchwi
				sushi w zestawie
				sushi z łososiem
				śledzie po kaszubsku
				tabbouleh
				tacos
				tofu w sosie teriyaki
				tom kha gai
				tom yum
				uszka
				wok z kurczakiem
				zapiekane ziemniaki
				zapiekanka bagietka
				zapiekanka z pieczarkami
				zielone curry
				zrazy wołowe
				zrazy zawijane z ogórkiem
				zupa cebulowa z grzankami
				zupa fasolowa po góralsku
				zupa koperkowa z ziemniakami
				zupa krem z batata
				zupa krem z brokułów
				zupa krem z marchewki
				zupa miso
				zupa ogórkowa z kiszonych ogórków
				zupa pho
				zupa pieczarkowa ze śmietaną
				zupa z ciecierzycy
				zupa z ryżem i pomidorami
				zupa z soczewicy
				żurek na zakwasie
			`,
			frozen: `
				bao z wieprzowiną
				chicken nuggets
				ciasto na pizzę mrożone
				danie gotowe mrożone
				dim sum mrożone
				falafele mrożone
				Frosta paluszki
				gołąbki mrożone
				gotowy obiad mrożony
				Guseppe pizza
				gyros mrożony
				kapusta z grochem mrożona
				knedle mrożone
				kotlety schabowe mrożone
				kurczak nuggets mrożony
				kurczak w panierce mrożony
				kurczak w sosie słodko-kwaśnym mrożony
				lasagne bolognese mrożone
				naleśniki mrożone
				pierogi z jagodami mrożone
				pierogi z kapustą mrożone
				pierogi z mięsem mrożone
				pierogi z serem mrożone
				pierogi z truskawkami mrożone
				pierożki gyoza mrożone
				pilaw z kurczakiem mrożony
				pizza hawajska mrożona
				pizza margarita mrożona
				pizza mrożona Dr Oetker
				pizza mrożona Italia
				pizza pepperoni mrożona
				pulpety mrożone
				pyzy mrożone
				risotto mrożone
				rosół mrożony
				ryba w panierce mrożona
				sajgonki mrożone
				tikka masala mrożona
				wok mrożony
				wok z kurczakiem mrożony
				zestaw obiadowy mrożony
				zupa jarzynowa mrożona
				zupa minestrone mrożona
			`,
			dry: `
				barszcz w proszku
				Bobovita
				Gerber
				Gorący Kubek
				gotowa zupa w kartonie
				gotowe danie w kartonie
				kaszka dla dzieci
				Knorr zupa
				Knorr zupa krem
				Knorr zupa pomidorowa
				krem z pomidorów w kartonie
				Maggi zupa
				obiadek w słoiczku
				ramen instant
				Vifon
				Winiary zupa
				Winiary żurek
				zupa błyskawiczna
				zupa chińska w proszku
				zupa krem pomidorowy w proszku
				zupa krem w proszku
				zupa miso błyskawiczna
				zupa w proszku
				żurek w proszku
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Fasola biała', quantity: 400, unit: 'g', container: 'packet', aliases: ['fasola'] },
			{ name: 'Frytki mrożone', quantity: 750, unit: 'g', container: 'packet', state: 'frozen', aliases: ['frytki'] },
			{ name: 'Kasza gryczana', quantity: 400, unit: 'g', container: 'packet', aliases: ['gryczana'] },
			{ name: 'Kasza jaglana', quantity: 400, unit: 'g', container: 'packet', aliases: ['jaglana', 'proso'] },
			{ name: 'Kasza jęczmienna', quantity: 400, unit: 'g', container: 'packet', aliases: ['kasza', 'pęczak'] },
			{ name: 'Kasza manna', quantity: 500, unit: 'g', container: 'packet', aliases: ['manna', 'grysik'] },
			{ name: 'Komosa ryżowa', quantity: 250, unit: 'g', container: 'packet', aliases: ['quinoa'] },
			{ name: 'Kopytka', quantity: 500, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Kuskus', quantity: 400, unit: 'g', container: 'packet', aliases: ['couscous'] },
			{ name: 'Makaron', quantity: 500, unit: 'g', container: 'packet', aliases: ['makaron nitki', 'kluski suche'] },
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet', aliases: ['makaron penne', 'rurki'] },
			{
				name: 'Płatki owsiane',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['owsianka', 'płatki górskie'],
			},
			{ name: 'Ryż arborio', quantity: 500, unit: 'g', container: 'packet', aliases: ['ryż do risotto'] },
			{ name: 'Ryż basmati', quantity: 1000, unit: 'g', container: 'packet', aliases: ['ryż jaśminowy'] },
			{
				name: 'Ryż biały',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				aliases: ['ryż', 'ryżu', 'ryż długoziarnisty'],
			},
			{
				name: 'Soczewica czerwona',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				aliases: ['soczewica', 'czerwona soczewica'],
			},
			{ name: 'Spaghetti', quantity: 500, unit: 'g', container: 'packet', aliases: ['makaron spaghetti'] },
		],
		names: {
			fresh: `
				gnocchi
				kluski śląskie
			`,
			frozen: `
				gnocchi mrożone
				kopytka mrożone
			`,
			dry: `
				amarantus
				bób suszony
				bulgur
				cannelloni
				dziki ryż
				fasola adzuki
				fasola azuki
				fasola czarna
				fasola jaś
				fasola mung
				fasola piękny jaś
				fonio
				groch łuskany
				groch suchy
				kasza kukurydziana
				kasza perłowa
				kasza pęczak
				kluski na rosół
				kotlet sojowy
				kuskus pełnoziarnisty
				makaron farfalle
				makaron fusilli
				makaron gniazdka
				makaron jajeczny
				makaron kokardki
				makaron konjac
				makaron linguine
				makaron łazanki
				makaron muszelki
				makaron orzo
				makaron pappardelle
				makaron rurki
				makaron ryżowy
				makaron soba
				makaron sojowy
				makaron świderki
				makaron tagliatelle
				makaron udon
				makaron wstążki
				nudle chińskie
				orkisz
				otręby owsiane
				otręby pszenne
				płatki gryczane
				płatki jaglane
				płatki jęczmienne
				płatki ziemniaczane
				płatki żytnie
				płaty lasagne
				puree ziemniaczane
				puree ziemniaczane w proszku
				ryż brązowy
				ryż camargue
				ryż czerwony
				ryż do sushi
				ryż dziki
				ryż kleisty
				ryż parboiled
				soczewica beluga
				soczewica zielona
				tapioka
				zarodki pszenne
				ziemniaki suszone
			`,
		},
		examples: {
			fresh: `
				kopytka świeże
				świeży makaron
			`,
			dry: `
				1 kg kaszy gryczanej
				1 kg makaronu
				1 kg płatków owsianych
				200 g płatków owsianych
				400 g makaronu
				500 g makaronu
				500 g płatków owsianych
				Barilla
				Barilla penne
				Barilla spaghetti
				Ben’s Original
				Britta ryż
				De Cecco
				Garofalo
				kasza bulgur
				kasza kuskus
				kg soczewicy
				kotlety sojowe
				Kupiec
				Lubella
				Lubella spaghetti
				Lubella świderki
				Malma
				opakowanie 250 g kaszy
				otręby
				paczka 1 kg makaronu
				paczka 500 g spaghetti
				Panzani
				płatki owsian.
				purée w proszku
				Rummo
				ryż w woreczkach
				Sonko
				Tipiak
				Uncle Ben’s
			`,
		},
	},
	canned: {
		usual: [
			{
				name: 'Ciecierzyca',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['cieciorka', 'ciecierzyca w puszce'],
			},
			{ name: 'Fasola czerwona', quantity: 1, unit: 'piece', container: 'box', aliases: ['czerwona fasola'] },
			{ name: 'Fasolka po bretońsku', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Groszek konserwowy', quantity: 1, unit: 'piece', container: 'box', aliases: ['groszek w puszce'] },
			{
				name: 'Konserwa mięsna',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['mielonka', 'konserwa turystyczna'],
			},
			{
				name: 'Kukurydza',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['kukurydza konserwowa', 'kukurydza w puszce'],
			},
			{
				name: 'Passata',
				quantity: 500,
				unit: 'g',
				container: 'carton',
				aliases: ['passata pomidorowa', 'przecier pomidorowy'],
			},
			{
				name: 'Pomidory krojone',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['pomidory w puszce', 'pomidory z puszki'],
			},
			{ name: 'Sardynki', quantity: 1, unit: 'piece', container: 'box', aliases: ['sardynki w oleju'] },
			{
				name: 'Tuńczyk',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['tuńczyk w puszce', 'tuńczyk w oleju'],
			},
		],
		names: {
			dry: `
				bisque z homara
				bób w puszce
				ciecierzyca gotowana w słoiku
				fasola biała w puszce
				fasola czarna w puszce
				fasola czerwona w puszce
				fasola konserwowa
				fasola w puszce
				fasola w sosie pomidorowym
				grillowana papryka w słoiku
				groszek cukrowy w puszce
				groszek z marchewką w puszce
				gulasz wieprzowy w puszce
				jackfruit
				karczochy w słoiku
				łosoś różowy w puszce
				łosoś w puszce
				makrela w pomidorach
				makrela w puszce
				paprykarz szczeciński
				passata z bazylią
				pasztet w puszce
				pędy bambusa
				pieczarki plastry w puszce
				pieczarki w puszce
				pomidory bez skórki w puszce
				pomidory krojone w puszce
				pomidory pelati
				pomidory w kawałkach
				sardynki w pomidorach
				sardynki w puszce
				sardynki w sosie pomidorowym
				serca palmowe
				soczewica w puszce
				soczewica zielona w puszce
				szparagi w puszce
				szprot w puszce
				tuńczyk w sosie własnym
				wątróbka z dorsza
				wołowina w puszce
				zielony groszek w puszce
			`,
		},
		examples: {
			dry: `
				2 puszki kukurydzy
				2 x 400 g pomidorów
				barszcz czerwony w puszce
				barszcz w słoiku
				bigos w słoiku
				bigos z puszki
				Bonduelle fasolka szparagowa
				Bonduelle groszek konserwowy
				Bonduelle kukurydza
				Bonduelle kukurydza konserwowa
				Bonduelle mieszanka warzyw
				buraczki
				chili con carne w puszce
				czerwone curry w puszce
				danie gotowe w puszce
				danie gotowe w słoiku
				fasolka po bretońsku w puszce
				flaki w słoiku
				Graal
				groch z kiełbasą w puszce
				groszek konserw.
				kukur. konserw.
				leczo w słoiku
				Lisner konserwa
				papryka konserwowa
				pasta z tuńczyka
				pom. krojone
				pomid. krojone
				pomid. w puszce
				Pudliszki fasolka
				Pudliszki passata
				puszka 400 g ciecierzycy
				puszka 400 g fasoli
				puszka 400 g pomidorów
				puszka 425 g kukurydzy
				Rolnik
				słoik 350 g kapusty kiszonej
				szprotki w pomidorach
				zupa grzybowa w słoiku
				zupa jarzynowa w puszce
				zupa pomidorowa w słoiku
				zupa pomidorowa z puszki
				żurek w słoiku
			`,
		},
	},
	condiments: {
		usual: [
			{
				name: 'Bazylia',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'fresh',
				aliases: ['bazylia świeża', 'świeża bazylia'],
			},
			{
				name: 'Bulion w kostkach',
				quantity: 6,
				unit: 'piece',
				aliases: ['kostki rosołowe', 'bulion', 'kostka rosołowa', 'rosół'],
			},
			{ name: 'Bułka tarta', quantity: 450, unit: 'g', container: 'packet', aliases: ['panierka'] },
			{
				name: 'Chili',
				quantity: 20,
				unit: 'g',
				container: 'packet',
				aliases: ['papryka ostra', 'ostra papryka', 'płatki chili'],
			},
			{ name: 'Chrzan', quantity: 180, unit: 'g', container: 'jar', aliases: ['chrzan tarty'] },
			{ name: 'Cynamon', quantity: 20, unit: 'g', container: 'packet' },
			{ name: 'Gałka muszkatołowa', quantity: 10, unit: 'g', container: 'packet' },
			{ name: 'Imbir', quantity: 1, unit: 'piece', state: 'fresh', aliases: ['świeży imbir'] },
			{ name: 'Keczup', quantity: 450, unit: 'g', container: 'bottle', aliases: ['ketchup'] },
			{ name: 'Koncentrat pomidorowy', quantity: 200, unit: 'g', container: 'jar', aliases: ['koncentrat'] },
			{ name: 'Koperek', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['koper'] },
			{ name: 'Korniszony', quantity: 500, unit: 'g', container: 'jar', aliases: ['ogórki konserwowe', 'pikle'] },
			{ name: 'Kurkuma', quantity: 20, unit: 'g', container: 'packet' },
			{ name: 'Liść laurowy', quantity: 10, unit: 'g', container: 'packet', aliases: ['liście laurowe'] },
			{ name: 'Majeranek', quantity: 10, unit: 'g', container: 'packet' },
			{ name: 'Majonez', quantity: 400, unit: 'g', container: 'jar', aliases: ['majonez kielecki', 'majonez winiary'] },
			{ name: 'Mięta', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['świeża mięta'] },
			{ name: 'Musztarda', quantity: 200, unit: 'g', container: 'jar', aliases: ['musztarda sarepska'] },
			{
				name: 'Natka pietruszki',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'fresh',
				aliases: ['natka', 'zielona pietruszka'],
			},
			{ name: 'Ocet', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['ocet spirytusowy'] },
			{
				name: 'Ogórki kiszone',
				quantity: 500,
				unit: 'g',
				state: 'fresh',
				aliases: ['ogórek kiszony', 'ogórki kwaszone'],
			},
			{ name: 'Olej rzepakowy', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['olej', 'oleju'] },
			{ name: 'Olej słonecznikowy', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Oliwa z oliwek', quantity: 500, unit: 'mL', container: 'bottle', aliases: ['oliwa', 'oliwy'] },
			{ name: 'Oregano', quantity: 10, unit: 'g', container: 'packet' },
			{
				name: 'Papryka słodka',
				quantity: 20,
				unit: 'g',
				container: 'packet',
				aliases: ['papryka mielona', 'papryka w proszku'],
			},
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar', aliases: ['pesto bazyliowe'] },
			{
				name: 'Pieprz czarny',
				quantity: 20,
				unit: 'g',
				container: 'packet',
				aliases: ['pieprz', 'pieprz mielony', 'pieprzu'],
			},
			{
				name: 'Sos do makaronu',
				quantity: 400,
				unit: 'g',
				container: 'jar',
				aliases: ['sos pomidorowy', 'sos boloński'],
			},
			{ name: 'Sos sojowy', quantity: 150, unit: 'mL', container: 'bottle' },
			{ name: 'Sól', quantity: 1000, unit: 'g', container: 'packet', aliases: ['sól kuchenna', 'soli'] },
			{ name: 'Szczypiorek', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['szczypior'] },
			{ name: 'Tymianek', quantity: 10, unit: 'g', container: 'packet' },
			{
				name: 'Vegeta',
				quantity: 200,
				unit: 'g',
				container: 'packet',
				aliases: ['przyprawa uniwersalna', 'kucharek', 'jarzynka'],
			},
			{ name: 'Ziele angielskie', quantity: 15, unit: 'g', container: 'packet' },
			{ name: 'Zioła prowansalskie', quantity: 10, unit: 'g', container: 'packet' },
		],
		names: {
			fresh: `
				estragon świeży
				imbir świeży
				kimchi
				koperek świeży
				lubczyk świeży
				ogórki małosolne
				olej lniany
				oregano świeże
				rozmaryn świeży
				sos śmietanowy
				szałwia świeża
				tymianek świeży
			`,
			dry: `
				ajvar
				anyż
				anyż gwiazdkowy
				bazylia mielona
				bazylia suszona
				bulion w proszku
				bulion warzywny
				cebulka marynowana
				chili mielone
				chutney
				curry
				cynamon mielony
				cząber
				czosnek granulowany
				ćwikła
				estragon
				fond drobiowy
				garam masala
				gochujang
				gorczyca nasiona
				goździki
				grzybki marynowane
				harissa
				imbir marynowany
				imbir mielony
				kapary
				kardamon
				ketchup pikantny
				kiszone cytryny
				kmin rzymski
				kminek
				kminek mielony
				koperek suszony
				lubczyk
				majonez light
				majonez wegański
				miso
				musztarda francuska
				ocet balsamiczny
				ocet estragonowy
				ocet jabłkowy
				ocet ryżowy
				ocet winny
				ocet z czerwonego wina
				olej arachidowy
				olej kokosowy
				olej kukurydziany
				olej sezamowy
				olej sojowy
				olej z awokado
				olej z orzechów włoskich
				olej z pestek winogron
				oliwa extra virgin
				oliwa light
				oliwa z pierwszego tłoczenia
				panko
				papryczki jalapeño
				papryka wędzona
				pasta paprykowa
				pieprz biały
				pieprz cayenne
				pieprz cytrynowy
				pieprz różowy
				pieprz ziołowy
				płatki drożdżowe
				prażona cebulka
				przyprawa do grilla
				przyprawa do kurczaka
				przyprawa do mięsa
				przyprawa do ryb
				przyprawa do ryżu
				przyprawa do zup
				przyprawa piernikowa
				przyprawa Vegeta
				ras el hanout
				rozmaryn suszony
				sos barbecue
				sos BBQ
				sos bolognese gotowy
				sos carbonara gotowy
				sos chili
				sos czosnkowy
				sos czosnkowy do kebaba
				sos do makaronu gotowy
				sos do pizzy
				sos do sushi
				sos hoisin
				sos holenderski
				sos ketchupowy
				sos ogórkowy
				sos ostry
				sos ostry do kebaba
				sos ostrygowy
				sos pesto
				sos piri piri
				sos pomidorowy gotowy
				sos rybny
				sos rybny nam pla
				sos sweet chili
				sos śliwkowy
				sos tabasco
				sos tatarski
				sos teriyaki
				sos worcestershire
				sos z ananasem
				sól himalajska
				sól morska
				sumak
				szafran
				szałwia
				tahini
				tymianek suszony
				wasabi
				zatar
				zioła włoskie
			`,
		},
		examples: {
			fresh: `
				czosnek w oleju
				kimchi domowe
				kiszony ogor.
				kolendra świeża
				ogór. kisz.
				ogórki kisz.
				ogórki kiszone w worku
				ogurki kiszone
				ogurki kiszonne
				pasta imbirowa
				pasta z czosnku
				pęczek koperku
				pęczek natki
				pęczek szczypiorku
			`,
			dry: `
				bulion drobiowy w kartonie
				bulion wołowy w kartonie
				bułka tart.
				bułka tarta świeża
				cebulka smażona do posypania
				cebulka smażona w płatkach
				Cieszyńska sól
				czarnuszka
				dressing cezar
				dressing vinaigrette
				Heinz ketchup
				Heinz majonez
				Heinz musztarda
				Hellmann’s
				Hellmann’s majonez
				Hellmann’s majonez light
				Kamis
				Kamis musztarda
				Kamis sos
				Kielecki majonez
				Kikkoman
				Knorr bulion
				Knorr fix
				Knorr kostka
				Knorr sos holenderski
				kolendra mielona
				koncentrat imbirowy
				kostka bulionowa
				Kotlin
				Krakus ketchup
				Krakus ogórki
				Kujawski
				Lea & Perrins
				Maggi
				Maggi kostka
				Maggi sos
				Maille
				majonez czosnkowy
				majonez z oliwą
				mieszanka pieprzów
				mieszanka przypraw do gyrosa
				mieszanka ziół do ryb
				mini ogórki konserwowe
				musztarda miodowa
				musztarda z chrzanem
				ocet do sałatek
				ocet malinowy
				ocet z miodem
				ogórki kiszone w słoiku
				oliw. extra
				oliw. z oliwek
				Oliwa Monini
				pasta miso
				pasta sezamowa
				pasta z pomidorów suszonych
				Pesto Barilla
				pesto czerwone
				pesto z bazylii
				pieczarki marynowane
				pom. koncentrat
				pom. suszone
				pomidory suszone w oleju
				Prymat
				przyprawa do bigosu
				przyprawa do kebaba
				przyprawa do pierogów
				przyprawa do pizzy
				przyprawa do tacos
				przyprawa gyros
				Pudliszki ketchup
				Pudliszki ketchup łagodny
				Pudliszki koncentrat
				Roleski
				rosół w kostce
				słoik 370 ml ogórków kiszonych
				słoik 480 g ogórków konserwowych
				słoik 900 g ogórków
				sos chilli słodki
				sos do burgera
				sos do grilla
				sos do sałatek
				sos do spaghetti w proszku
				sos grzybowy w proszku
				sos słodko-kwaśny
				sos śmietanowy w proszku
				sos w proszku
				Sriracha
				Sriracha Huy Fong
				Tabasco
				tubka 200 g koncentratu
				tubka 70 g koncentratu pomidorowego
				Viandox
				Winiary majonez
				Winiary przyprawa do kurczaka
				Winiary sos
				Winiary sos do spaghetti
				Winiary sos pieczeniowy
				wiśnie w occie
				żurawina do mięs
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Batony', quantity: 5, unit: 'piece', aliases: ['baton', 'batoniki', 'batony zbożowe'] },
			{ name: 'Budyń', quantity: 1, unit: 'piece', container: 'packet', aliases: ['budyń waniliowy'] },
			{ name: 'Ciastka', quantity: 1, unit: 'piece', container: 'packet', aliases: ['ciasteczka', 'herbatniki'] },
			{ name: 'Ciasto', quantity: 1, unit: 'piece', state: 'fresh', aliases: ['sernik', 'makowiec', 'szarlotka'] },
			{ name: 'Cukierki', quantity: 200, unit: 'g', container: 'packet', aliases: ['krówki', 'żelki'] },
			{ name: 'Czekolada gorzka', quantity: 100, unit: 'g', aliases: ['gorzka czekolada', 'czekolada deserowa'] },
			{ name: 'Czekolada mleczna', quantity: 100, unit: 'g', aliases: ['czekolada'] },
			{
				name: 'Dżem',
				quantity: 280,
				unit: 'g',
				container: 'jar',
				aliases: ['dżem truskawkowy', 'konfitura', 'dżem morelowy'],
			},
			{ name: 'Galaretka', quantity: 1, unit: 'piece', container: 'packet', aliases: ['galaretka owocowa'] },
			{ name: 'Krem czekoladowy', quantity: 350, unit: 'g', container: 'jar', aliases: ['nutella', 'krem orzechowy'] },
			{ name: 'Lody', quantity: 1000, unit: 'mL', state: 'frozen' },
			{ name: 'Masło orzechowe', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Miód', quantity: 400, unit: 'g', container: 'jar', aliases: ['miód wielokwiatowy', 'miód lipowy'] },
			{ name: 'Musli', quantity: 350, unit: 'g', container: 'packet', aliases: ['granola'] },
			{
				name: 'Płatki kukurydziane',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				aliases: ['płatki śniadaniowe', 'corn flakes'],
			},
			{ name: 'Wafle', quantity: 1, unit: 'piece', container: 'packet', aliases: ['wafelki', 'prince polo'] },
		],
		names: {
			fresh: `
				babka
				eklery
				karpatka
				ptysie
			`,
			frozen: `
				lody czekoladowe
				lody mochi
				lody na patyku
				lody waniliowe
				sorbet cytrynowy
			`,
			dry: `
				amaretti
				ananas w kawałkach w puszce
				ananas w puszce
				baklawa
				baton musli
				batonik
				biszkopty
				brzoskwinie połówki w puszce
				brzoskwinie w puszce
				budyń w proszku
				chałwa
				ciastka maślane
				czekolada 70%
				czekolada 90%
				czekolada biała
				czekolada z chili
				czekolada z orzechami
				dżem brzoskwiniowy
				dżem jabłkowy
				dżem malinowy
				dżem truskawkowy light
				dżem wieloowocowy
				dżem z czarnej porzeczki
				gęsty dżem z pigwy
				gumy do żucia
				kalendarz adwentowy
				kasztany kandyzowane
				kompot w puszce
				konfitura wiśniowa
				krem kakaowy
				lizaki
				lukrecja
				mandarynki w puszce
				marmolada
				melasa
				migdały w cukrze
				miód akacjowy
				miód gryczany
				miód rzepakowy
				miód spadziowy
				morele w puszce
				nugat
				pianki marshmallow
				pierniki
				powidła śliwkowe
				praliny
				rachatłukum
				rurki waflowe
				syrop klonowy
				syrop z agawy
				wafelek
				wiśnie w czekoladzie
			`,
		},
		examples: {
			fresh: `
				babeczki czekoladowe
				babka cytrynowa
				babka piaskowa
				brownie
				brownie domowe
				ciasto bananowe
				ciasto marchewkowe
				deser z musem czekoladowym
				eklerki z kremem
				gofry
				Kinder Pingui
				kisiel gotowy
				kremówka papieska
				makowiec z rodzynkami
				muffinki
				muffinki bananowe
				mus owocowy
				napoleonka
				owoce w galarecie
				panna cotta
				placek drożdżowy ze śliwkami
				sernik krakowski
				sernik na zimno
				sernik w słoiku
				strudel wiedeński
				strudel z jabłkami
				szarlotka z kruszonką
				tarta z jabłkami
				tarta z owocami
				tarta z serem
				tiramisu
				tort bezowy z owocami
				tort czekoladowy
			`,
			frozen: `
				Ben & Jerry’s
				Calippo
				Cornetto
				gofry mrożone
				Häagen-Dazs
				Magnum
			`,
			dry: `
				After Eight
				ananas w syropie
				Belvita
				Bounty
				brzoskwinie w syropie
				Celebrations
				Cheerios
				Chocapic
				chrust
				Chupa Chups
				ciast. maślane
				ciasteczka kakaowe
				ciasteczka owsiane
				Coco Pops
				Côte d’Or
				cukierki czekoladowe
				cukierki toffi
				czek. gorz.
				czek. mleczna
				Delicje
				delicje szampańskie
				Digestive
				Dr. Oetker galaretka
				Dr. Oetker pudding
				faworki
				Ferrero
				Ferrero Rocher
				Fishermans Friend
				Frosties
				Fruittella
				gofry belgijskie
				Goplana
				gruszki w syropie
				Grześki
				Grześki waflowe
				guma do żucia
				Halls
				Haribo
				Haribo Goldbears
				Haribo Happy Cola
				Hit ciastka
				Hollywood chewing-gum
				Hubba Bubba
				jagody w syropie
				Jelly Belly
				Jeżyki
				Jutrzenka
				kandyzowana skórka pomarańczy
				keks z bakaliami
				Kellogg’s
				Kinder
				Kinder Bueno
				Kinder Delice
				Kinder Maxi
				Kinder Surprise
				kisiel owocowy
				kisiel w proszku
				Kit Kat
				KitKat
				Knoppers
				Krakus dżem
				krówka mleczna
				krówki mleczne
				Kukułki
				landrynki
				Lindor
				Lindt
				Lindt czekolada
				Lotus Speculoos
				Lubisie
				Łowicz dżem
				M&M’s
				Maltesers
				Mamba
				marcepan z migdałów
				Mars
				masło migdałowe
				masło orzech.
				masło orzechowe chrupiące
				masło z orzeszków ziemnych
				Mentos
				Merci
				Michałki
				Mieszanka krakowska
				mikołaj czekoladowy
				Milka
				Milky Way
				Mon Chéri
				morele w syropie
				Nature Valley
				Nimm2
				Orbit
				Oreo
				Ovomaltine krem
				owoce w syropie
				Pawełek
				Petitki
				piernik toruński
				pisanki czekoladowe
				powidła
				Princessa
				Ptasie mleczko
				Quality Street
				Raffaello
				Ricola
				Ritter Sport
				sezamki
				sękacz
				Skittles
				słoik 250 g miodu
				słoik 400 g nutelli
				Smarties
				Snickers
				Special K
				Tic Tac
				Toblerone
				Toffifee
				Twix
				wafle belgijskie
				Wawel czekolada
				Wedel
				Werther’s
				Werther’s Original
				Winiary budyń
				Winiary galaretka
				Winiary kisiel
				wiśnie w syropie
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Chipsy', quantity: 1, unit: 'piece', container: 'packet', aliases: ['czipsy'] },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh' },
			{ name: 'Migdały', quantity: 100, unit: 'g', container: 'packet', aliases: ['migdał'] },
			{ name: 'Oliwki zielone', quantity: 300, unit: 'g', container: 'jar', aliases: ['oliwki', 'zielone oliwki'] },
			{ name: 'Orzechy nerkowca', quantity: 100, unit: 'g', container: 'packet', aliases: ['nerkowce'] },
			{ name: 'Orzechy włoskie', quantity: 100, unit: 'g', container: 'packet', aliases: ['orzechy'] },
			{ name: 'Paluszki', quantity: 1, unit: 'piece', container: 'packet', aliases: ['słone paluszki', 'krakersy'] },
		],
		names: {
			fresh: `
				hummus gotowy
				pasta z ciecierzycy
				tzatziki
			`,
			dry: `
				chipsy bananowe
				chipsy krewetkowe
				chipsy ziemniaczane
				chrupki kukurydziane
				chrupki kukurydziane słone
				chrupki ryżowe
				krakersy ryżowe
				łubin w zalewie
				nasiona chia
				nasiona dyni
				nasiona konopi
				nasiona lnu mielone
				oliwki czarne
				oliwki nadziewane
				orzechy laskowe
				orzechy makadamia
				orzeszki arachidowe
				orzeszki piniowe
				orzeszki w miodzie
				orzeszki ziemne solone
				pestki arbuza
				pestki dyni
				pestki słonecznika
				pistacje
				pistacje solone
				popcorn
				prażynki
				sezam
				siemię lniane
				suszona wołowina
				ziarna słonecznika łuskane
			`,
		},
		examples: {
			fresh: `
				baba ganoush
				guacamole
			`,
			dry: `
				3D Bugles
				Bakalland
				Beskidzkie
				Cheetos
				Chio
				chipsy cebulowe
				chipsy czosnkowe
				chipsy jabłkowe
				chipsy paprykowe
				Crunchips
				Doritos
				Felix orzeszki
				Lajkonik
				Lay’s
				Lay’s Maxx
				mieszanka bakalii
				mieszanka orzechów i suszonych owoców
				mieszanka studencka
				nachosy
				orzeszki ziemne
				popcorn do mikrofalówki
				precelki
				Pringles
				Ritz
				słoik 300 g oliwek
				słonecznik
				talarki
				Tuc
				Tyrrells
			`,
		},
	},
	drinks: {
		usual: [
			{
				name: 'Cola',
				quantity: 1500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['coca cola', 'pepsi', 'napój gazowany'],
			},
			{
				name: 'Herbata czarna',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['herbata', 'czarna herbata'],
			},
			{ name: 'Herbata zielona', quantity: 1, unit: 'piece', container: 'packet', aliases: ['zielona herbata'] },
			{ name: 'Kapsułki do kawy', quantity: 10, unit: 'piece', aliases: ['kapsułki', 'kawa w kapsułkach'] },
			{ name: 'Kawa mielona', quantity: 250, unit: 'g', container: 'packet', aliases: ['kawa', 'kawa parzona'] },
			{ name: 'Kawa rozpuszczalna', quantity: 200, unit: 'g', container: 'jar' },
			{ name: 'Kawa ziarnista', quantity: 1000, unit: 'g', container: 'packet', aliases: ['kawa w ziarnach'] },
			{ name: 'Piwo', quantity: 4, unit: 'piece', container: 'bottle', aliases: ['piwa'] },
			{ name: 'Sok jabłkowy', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Sok pomarańczowy', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['sok'] },
			{
				name: 'Syrop malinowy',
				quantity: 400,
				unit: 'mL',
				container: 'bottle',
				aliases: ['sok malinowy', 'syrop owocowy'],
			},
			{ name: 'Wino białe', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['białe wino'] },
			{ name: 'Wino czerwone', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['wino', 'czerwone wino'] },
			{ name: 'Woda gazowana', quantity: 1500, unit: 'mL', container: 'bottle' },
			{
				name: 'Woda niegazowana',
				quantity: 1500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['woda', 'woda mineralna'],
			},
		],
		names: {
			fresh: `
				smoothie
				smoothie owocowe
			`,
			dry: `
				armaniak
				bitter
				cava
				cola bez cukru
				cola vanilla
				cola zero
				cream soda
				cydr
				czerwone wino półwytrawne
				Fanta
				Frugo
				gin
				ginger ale
				grzane wino
				herbata assam
				herbata biała
				herbata ceylon
				herbata czerwona
				herbata Earl Grey
				herbata ekspresowa
				herbata miętowa
				herbata owocowa
				herbata rumiankowa
				Jacobs
				kakao rozpuszczalne
				kawa arabica
				kawa robusta
				kawa zbożowa
				kawa ziarnista Lavazza
				kombucha
				kompot
				Kubuś
				lemoniada
				likier miętowy
				limoncello
				Lipton
				miód pitny
				Mirinda
				mojito
				nalewka
				napój energetyczny
				napój izotoniczny
				nektar brzoskwiniowy
				Nescafé
				Nesquik
				Oshee
				Pepsi bez cukru
				piña colada
				piwo bezalkoholowe
				piwo ciemne
				piwo imbirowe
				piwo jasne
				piwo kraftowe
				piwo mocne
				piwo pszeniczne
				prosecco
				Red Bull
				rooibos
				rum
				sake
				sangria
				Schweppes
				shake proteinowy
				sok ananasowy
				sok grejpfrutowy
				sok jabłko-marchew
				sok marchwiowy
				sok multiwitamina
				sok pomidorowy
				sok wiśniowy
				sok z aronii
				sok z cytryny
				sok z czarnej porzeczki
				sok z mango
				Sprite
				spritz
				syrop cytrynowy
				syrop grenadinowy
				syrop miętowy
				syrop z bzu
				szampan
				Tchibo
				tequila
				tonik
				tonik bez cukru
				Tymbark
				wermut
				whisky
				wino musujące
				wino owocowe
				wino słodkie
				wino wytrawne
				woda kokosowa
				woda smakowa
				woda z bąbelkami
				wódka
				wódka żołądkowa
				yerba mate
			`,
		},
		examples: {
			fresh: `
				Innocent
				kawa mrożona
				kawa z mlekiem
				lemoniada domowa
				sok z buraka
				sok z marchwi
				woda z cytryną
			`,
			dry: `
				2 butelki coli
				2 x 0,5 l wody
				6 x 1,5 l wody
				7Up
				Absolut
				Amarena
				Amaretto
				Aperol
				Bacardi
				Baileys
				Ballantine’s
				Bifix
				Bombay Sapphire
				Budweiser
				butelka 0,7 l wódki
				butelka 0,75 l wina
				butelka 1,5 l coli
				butelka 2 l coli
				Cabernet Sauvignon
				Campari
				cappuccino w proszku
				Capri-Sun
				Captain Morgan
				Carlsberg
				Chardonnay
				Chianti
				Cisowianka
				Coca
				Coca Zero
				Coca-Cola Light
				Coca-Cola Zero
				Cointreau
				Corona
				czekolada do picia
				Desperados
				Dilmah
				Dolce Gusto
				Evian
				Fanta pomarańczowa
				Fortuna sok
				Fuze Tea
				Gatorade
				Get 27
				Gewurztraminer
				Gordon’s
				Grand Marnier
				grzaniec
				Guinness
				hard seltzer
				Havana Club
				Heineken
				Hellena oranżada
				Hellena sok
				herb. ekspr.
				Herbapol zioła
				herbata jaśminowa
				herbata matcha
				herbata z cytryną
				herbata z hibiskusem
				herbata z imbirem
				herbata z malinami
				herbata z pigwą
				herbatka dla dzieci
				herbatka ziołowa
				Hortex
				Illy
				Inka
				izotonik
				Jack Daniel’s
				Jacobs 3w1
				Jägermeister
				Johnnie Walker
				karton 1 l soku pomarańczowego
				karton 2 l soku jabłkowego
				kawa 3w1
				kawa bezkofeinowa
				kawa w saszetkach
				kawa zbożowa Inka
				kompot wieloowocowy
				kompot z truskawek
				kompot z wiśni
				Kronenbourg
				Kropla Beskidu
				Książęce
				Kubuś Smoothie
				Kusmi Tea
				kwas chlebowy
				Lambrusco
				Lavazza
				Lech
				Leffe
				lemoniada cytrynowa
				Lipton Ice Tea
				Lipton Yellow Label
				Loyd
				Malibu
				Martini
				matcha
				Merlot
				Minutka
				Mogu Mogu
				Monster
				Monster Energy
				mrożona herbata
				Muszynianka
				Nałęczowianka
				napój owocowy
				napój z bzu
				Nescafé 3w1
				Nescafé Classic
				Nescafe Dolce Gusto
				Nespresso
				Nesquik kakao
				Nestea
				Okocim
				oranżada
				Oshee witaminowa
				Ovomaltine
				Passoã
				Pepsi Max
				Perła
				Peroni
				Perrier
				Pickwick
				Pinot grigio
				Pinot noir
				podpiwek
				Porto
				Powerade
				Prima kawa
				puszka 0,5 l piwa
				puszka 330 ml coli
				Ramune
				Red Bull Energy
				Riesling
				Rioja
				Saga herbata
				San Pellegrino
				Sauvignon
				scotch
				Senseo
				Smirnoff
				sok z cytryny w butelce
				sok z kiszonej kapusty
				sok z limonki
				Somersby
				Soplica
				Sprite Zero
				Starbucks
				Stella Artois
				Syrah
				syrop bzowy dla dzieci
				syrop cytrynowy do herbaty
				syrop malinowy do wody
				syrop z cebuli
				Tassimo
				Tchibo Family
				Tetley
				Tiger
				Tropicana
				Twinings
				Tymbark wieloowocowy
				Tyskie
				Vittel
				Volvic
				Warka
				Wyborowa
				zgrzewka 6 piw
				zgrzewka piwa 0,5 l
				zielona herbata z miętą
				Żołądkowa Gorzka
				Żubr
				Żubrówka
				Żywiec
				Żywiec Zdrój
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Chusteczki higieniczne', quantity: 1, unit: 'piece', container: 'packet', aliases: ['chusteczki'] },
			{ name: 'Folia aluminiowa', quantity: 1, unit: 'piece', container: 'roll', aliases: ['folia'] },
			{ name: 'Folia spożywcza', quantity: 1, unit: 'piece', container: 'roll' },
			{
				name: 'Gąbki',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['gąbka', 'zmywaki', 'gąbki do naczyń'],
			},
			{ name: 'Mydło', quantity: 1, unit: 'piece', aliases: ['mydło w płynie'] },
			{ name: 'Papier do pieczenia', quantity: 1, unit: 'piece', container: 'roll', aliases: ['pergamin'] },
			{ name: 'Papier toaletowy', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Pasta do zębów', quantity: 1, unit: 'piece' },
			{ name: 'Płyn do naczyń', quantity: 1, unit: 'piece', container: 'bottle', aliases: ['ludwik'] },
			{
				name: 'Płyn do prania',
				quantity: 1,
				unit: 'piece',
				container: 'bottle',
				aliases: ['proszek do prania', 'kapsułki do prania'],
			},
			{ name: 'Ręczniki papierowe', quantity: 1, unit: 'piece', container: 'roll', aliases: ['ręcznik papierowy'] },
			{
				name: 'Tabletki do zmywarki',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['kapsułki do zmywarki'],
			},
			{ name: 'Worki na śmieci', quantity: 1, unit: 'piece', container: 'packet', aliases: ['worki'] },
		],
		names: {
			dry: `
				Ajax
				alkomat
				Always wkładki
				Ariel
				aspiryna
				balony
				balsam do ust
				baterie AA
				baterie AAA
				bielizna
				bukiet kwiatów
				butelki dla niemowląt
				choinka
				chusteczki dla dzieci
				chusteczki nawilżane
				cienie do powiek
				dezodorant
				długopisy
				Domestos
				doniczka
				drewno opałowe
				dywanik łazienkowy
				eyeliner
				Fairy
				farba do włosów
				Finish tabletki
				folia do pieczenia
				folia do zamrażania
				foremki papierowe do muffinek
				gąbka kuchenna
				gumki do włosów
				gumki recepturki
				ibuprofen
				kalkulator
				karma dla kota
				karma dla królika
				karma dla psa
				karma dla ptaków
				karma dla rybek
				karta pamięci
				klamerki do bielizny
				klej
				kołdra
				kołki rozporowe
				koperty
				kostka do WC
				koszulka
				krem do butów
				krem do depilacji
				krem do rąk
				krem na odparzenia
				krem przeciwsłoneczny
				krople do nosa
				krople do oczu
				kubeczek menstruacyjny
				kubki jednorazowe
				kulki na mole
				kwiaty
				lakier do paznokci
				lampki choinkowe
				ładowarka
				magnez w tabletkach
				majtki menstruacyjne
				maść
				miotła
				mop
				mydło antybakteryjne
				mydło w kostce
				nabłyszczacz do zmywarki
				nadwęglan sodu
				nasiona pomidorów
				nasiona trawy
				nawóz do kwiatów
				neutralizator zapachów
				nici dentystyczne
				nożyczki
				nożyczki kuchenne
				obroża
				obroża przeciw pchłom
				odkamieniacz
				odmrażacz do szyb
				odświeżacz do WC
				odświeżacz powietrza
				odżywka do włosów
				okulary przeciwsłoneczne
				olej silnikowy
				olejek do masażu
				olejki eteryczne
				ołówki
				Pampers
				papier do drukarki
				papier kuchenny
				papier ozdobny
				papierosy
				papilotki
				paracetamol
				parasol
				pasta do butów
				patelnia
				patyczki kosmetyczne
				pellet
				pendrive
				perfumy
				Persil
				pęseta
				pianka do mycia podłóg
				pieluchy
				pilnik do paznokci
				plastry
				plastry na pęcherze
				płyn do dezynfekcji
				płyn do dezynfekcji rąk
				płyn do mebli
				płyn do mycia naczyń cytrynowy
				płyn do mycia podłóg
				płyn do płukania
				płyn do płukania jamy ustnej
				płyn do soczewek
				płyn do szyb
				płyn do WC
				płyn do zmywarki
				podkład do twarzy
				poduszka
				pojemniki na żywność
				pomadka
				pościel
				prezerwatywy
				proszek do zmywarki
				przedłużacz
				przysmaki dla kota
				przysmaki dla psa
				puder dla niemowląt
				pułapki na myszy
				rajstopy
				ręczniki kąpielowe
				rękaw do pieczenia
				rękawice gumowe
				rękawice jednorazowe
				rozpałka
				róż do policzków
				samoopalacz
				saszetki dla kota
				serwetki
				siano dla gryzoni
				silikon
				skarpetki
				słomki
				słuchawki
				smoczek
				smycz
				soczewki kontaktowe
				sól do zmywarki
				spray na komary
				suplementy diety
				syrop na kaszel
				szampon
				szampon dla psa
				szampon na wszy
				szczoteczka do zębów
				szczoteczki do butów
				szczotka do WC
				szmatka do podłogi
				szminka
				sznurek kuchenny
				sztućce jednorazowe
				ściereczki do kurzu
				ścierki z mikrofibry
				środek do czyszczenia piekarnika
				środek na chwasty
				śruby
				świeczki
				tabletki na gardło
				talerze jednorazowe
				taśma klejąca
				termofor
				termometr
				test ciążowy
				torebki do mrożenia
				torebki do odkurzacza
				tusz do drukarki
				tusz do rzęs
				Vanish
				wata kosmetyczna
				węgiel do grilla
				wiadro
				wieszaki
				witaminy
				wkład do mopa
				wkładki laktacyjne
				wkładki na nietrzymanie moczu
				wkłady do odświeżacza
				woreczki strunowe
				worki do kosza
				wycieraczki samochodowe
				zabawka
				zapalniczka
				zapałki
				zeszyt
				ziemia do kwiatów
				zmywacz do paznokci
				znaczki pocztowe
				znicze
				żarówki
				żel antybakteryjny
				żel do włosów
				żel pod prysznic
				żwir do akwarium
				żwirek dla kota
			`,
		},
		examples: {
			dry: `
				Adidas żel
				Air Wick
				Ambi Pur
				apap
				Avène
				Axe
				Bambino
				Barbie
				Barwa
				Baygon
				Bella podpaski
				Bepanthen
				Biały Jeleń
				Bic
				bidon
				biustonosz
				Blend-a-med
				blender
				bluza
				bokserki
				brita
				Bryza
				budzik
				buty
				Calgon
				Carmex
				cedzak
				CeraVe
				Chappi
				Cilit
				ciśnieniomierz
				Clin
				Cocolino
				czajnik
				czapka
				Dada pieluchy
				Dash
				deska do krojenia
				deska do prasowania
				Dolina Noteci
				Dosia
				drabinka
				drapak
				Duracell
				E proszek
				Elmex
				Elmex Junior
				Elseve
				Energizer
				etykiety
				Eucerin
				Fa
				farba
				fartuch
				Finish
				flamastry
				forma do ciasta
				Foxy
				garnek
				Garnier
				gazeta
				gra planszowa
				Gripex
				grzebień
				grzejnik
				gumka do ścierania
				gwiazda betlejemska
				gwoździe
				haczyki samoprzylepne
				Head & Shoulders
				Hot Wheels
				Huggies
				Ibuprom
				iPhone
				Jan Niezbędny
				jeansy
				K2r
				kadzidełka
				kalendarz
				kapcie
				karta podarunkowa
				karty do gry
				koc
				kolorowanka
				korektor
				kosz na pranie
				kosz na śmieci
				koszula
				kość dla psa
				Kropelka
				książka
				kubki
				kurtka
				L’Oréal
				La Roche-Posay
				Lacalut
				lakier do włosów
				lalka
				lampa
				latarka
				legginsy
				Lego
				linijka
				Listerine
				lubrykant
				Ludwik płyn
				Luksja
				lustro
				majtki
				maseczka do twarzy
				maska do włosów
				maskotka
				masło shea
				materac
				Maybelline
				miska dla psa
				młotek
				Mola
				Mr. Proper
				naczynie żaroodporne
				Nana
				Naturella
				niania elektroniczna
				Nivea Baby
				noże
				obrus
				Octenisept
				odplamiacz
				odżywka w sprayu
				okulary do czytania
				Old Spice
				Paclan
				Pantene
				Parodontax
				Pattex
				peeling
				pelargonie
				pędzel
				Philips Hue
				piżama
				plastelina
				Plastry Viscoplast
				Playmobil
				plecak
				płaszcz
				pochłaniacz wilgoci
				podkładki na stół
				poduszka ozdobna
				Polopiryna
				popielniczka
				portfel
				poszewka
				poszwa
				Pritt
				prześcieradło
				pudełko na leki
				Pur
				puzzle
				Raid
				ramka na zdjęcia
				Regina papier
				Rex proszek
				Rexona
				rękawiczki
				roślina doniczkowa
				róże
				Rutinoscorbin
				salaterka
				Sanex
				segregator
				sekator
				Sensodyne
				serum
				Sidolux
				Signal
				Silan
				Skip
				spinacze
				spodnie
				Spontex
				spódnica
				stabilizator kolana
				Stabilo
				strój kąpielowy
				suchy szampon
				sukienka
				suszarka na pranie
				sweter
				szalik
				szczotka do włosów
				szklanki
				szlafrok
				sznurowadła
				szpachla
				sztućce
				szufelka
				śliniak
				talerze
				taśma malarska
				temperówka
				termos
				Timotei
				tipsy
				tonik do twarzy
				tornister
				toster
				tupperware
				Tytan
				Varta
				Veet
				Velvet
				Vichy
				Vizir
				walizka
				wąż ogrodowy
				WD-40
				wentylator
				wibrator
				wiertarka
				Wilkinson
				wkładki do butów
				woda po goleniu
				Woolite Perła
				wstążka
				Yplon
				zakreślacze
				zasłony
				zegar
				zestaw do szycia
				Ziaja
				Ziploc
				zszywacz
				żelazko
			`,
		},
	},
};
