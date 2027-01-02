import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const italianProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Aglio', quantity: 1, unit: 'piece' },
			{ name: 'Asparagi', quantity: 500, unit: 'g', aliases: ['asparago'] },
			{ name: 'Barbabietole', quantity: 500, unit: 'g', aliases: ['barbabietola', 'rape rosse', 'rapa rossa'] },
			{ name: 'Bietole', quantity: 500, unit: 'g', aliases: ['bietola', 'biete', 'coste'] },
			{ name: 'Broccoli', quantity: 1, unit: 'piece', aliases: ['broccolo'] },
			{ name: 'Carciofi', quantity: 4, unit: 'piece', aliases: ['carciofo'] },
			{ name: 'Carote', quantity: 1000, unit: 'g', aliases: ['carota'] },
			{ name: 'Cavolfiore', quantity: 1, unit: 'piece' },
			{ name: 'Cavolini di Bruxelles', quantity: 500, unit: 'g', aliases: ['cavoletti di Bruxelles', 'cavolini'] },
			{ name: 'Cavolo cappuccio', quantity: 1, unit: 'piece', aliases: ['cavolo', 'cappuccio'] },
			{ name: 'Cavolo nero', quantity: 500, unit: 'g' },
			{ name: 'Cavolo viola', quantity: 1, unit: 'piece', aliases: ['cavolo rosso'] },
			{ name: 'Cetrioli', quantity: 1, unit: 'piece', aliases: ['cetriolo'] },
			{ name: 'Champignon', quantity: 250, unit: 'g', aliases: ['funghi', 'funghi champignon', 'prataioli', 'fungo'] },
			{ name: 'Cicoria', quantity: 500, unit: 'g', aliases: ['catalogna'] },
			{ name: 'Cime di rapa', quantity: 500, unit: 'g', aliases: ['friarielli', 'broccoletti'] },
			{ name: 'Cipolle', quantity: 1000, unit: 'g', aliases: ['cipolla', 'cipolle dorate', 'cipolle bianche'] },
			{ name: 'Cipolle rosse', quantity: 1000, unit: 'g', aliases: ['cipolla rossa', 'cipolle di Tropea'] },
			{
				name: 'Cipollotti',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['cipollotto', 'cipolle fresche'],
			},
			{ name: 'Fagiolini', quantity: 500, unit: 'g', aliases: ['fagiolino'] },
			{ name: 'Fagiolini surgelati', quantity: 450, unit: 'g', container: 'packet', state: 'frozen' },
			{ name: 'Finocchi', quantity: 2, unit: 'piece', aliases: ['finocchio'] },
			{ name: 'Funghi porcini', quantity: 250, unit: 'g', aliases: ['porcini'] },
			{ name: 'Indivia', quantity: 1, unit: 'piece', aliases: ['scarola', 'indivia belga'] },
			{ name: 'Insalata mista', quantity: 150, unit: 'g', aliases: ['insalata', 'misticanza', 'insalata in busta'] },
			{
				name: 'Lattuga',
				quantity: 1,
				unit: 'piece',
				aliases: ['insalata verde', 'lattuga romana', 'iceberg', 'gentile'],
			},
			{ name: 'Melanzane', quantity: 2, unit: 'piece', aliases: ['melanzana'] },
			{
				name: 'Minestrone surgelato',
				quantity: 750,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['minestrone', 'verdure per minestrone'],
			},
			{ name: 'Patate', quantity: 2000, unit: 'g', aliases: ['patata'] },
			{ name: 'Patate dolci', quantity: 2, unit: 'piece', aliases: ['patata dolce', 'patate americane', 'batata'] },
			{ name: 'Peperoni', quantity: 3, unit: 'piece', aliases: ['peperone', 'peperoni rossi', 'peperoni gialli'] },
			{ name: 'Piselli freschi', quantity: 500, unit: 'g' },
			{
				name: 'Piselli surgelati',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['piselli', 'pisellini', 'piselli finissimi'],
			},
			{ name: 'Pomodori', quantity: 500, unit: 'g', aliases: ['pomodoro', 'pomodori ramati', 'pomodori da insalata'] },
			{ name: 'Pomodorini', quantity: 500, unit: 'g', aliases: ['pomodorino', 'ciliegini', 'datterini', 'pachino'] },
			{ name: 'Porri', quantity: 2, unit: 'piece', aliases: ['porro'] },
			{ name: 'Radicchio', quantity: 1, unit: 'piece', aliases: ['radicchio rosso', 'trevigiano'] },
			{ name: 'Ravanelli', quantity: 1, unit: 'piece', container: 'packet', aliases: ['ravanello'] },
			{ name: 'Rucola', quantity: 100, unit: 'g', aliases: ['rughetta'] },
			{ name: 'Scalogni', quantity: 3, unit: 'piece', aliases: ['scalogno'] },
			{ name: 'Sedano', quantity: 1, unit: 'piece', aliases: ['coste di sedano'] },
			{ name: 'Songino', quantity: 100, unit: 'g', aliases: ['valeriana', 'soncino'] },
			{ name: 'Spinaci', quantity: 500, unit: 'g', aliases: ['spinacino'] },
			{
				name: 'Spinaci surgelati',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['cubetti di spinaci'],
			},
			{
				name: 'Verdure grigliate surgelate',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['verdure surgelate'],
			},
			{ name: 'Verza', quantity: 1, unit: 'piece', aliases: ['cavolo verza'] },
			{ name: 'Zucca', quantity: 1000, unit: 'g', aliases: ['zucca mantovana', 'zucca delica'] },
			{ name: 'Zucchine', quantity: 3, unit: 'piece', aliases: ['zucchina', 'zucchini'] },
		],
		names: {
			fresh: `
				agretti
				asparagi verdi
				barbabietola rossa
				bieta
				bietola da costa
				broccoli di rapa
				carciofi romani
				cardi
				carote novelle
				cavolfiore romanesco
				cavolo riccio
				cipolle borettane
				crescione
				erbette
				fave
				finferli
				funghi cardoncelli
				funghi misti
				funghi ostrica
				funghi pioppini
				funghi pleurotus
				funghi shiitake
				germogli di ravanello
				germogli di soia
				insalata iceberg
				insalata riccia
				insalata romana
				lattughino
				melanzane tonde
				pak choi
				pannocchie di mais
				pastinaca
				patate gialle
				patate novelle
				patate rosse
				peperoncini freschi
				peperoni friggitelli
				peperoni verdi
				pisello
				pomodori ciliegini
				pomodori cuore di bue
				pomodori datterini
				pomodori verdi
				puntarelle
				radicchio di Chioggia
				radicchio rosso di Treviso
				rape
				salicornia
				sedano rapa
				spinaci baby
				spinacini
				taccole
				topinambur
				valerianella
				zucca butternut
				zucca spaghetti
				zucca violina
				zucchine gialle
				zucchine trombetta
			`,
			frozen: `
				asparagi surgelati
				bietole surgelate
				broccoli surgelati
				carciofi surgelati
				carote surgelate
				cavolfiore surgelato
				cavolini di Bruxelles surgelati
				cipolline surgelate
				fave surgelate
				funghi misti surgelati
				funghi porcini surgelati
				mais surgelato
				melanzane surgelate
				peperoni surgelati
				verdure miste surgelate
				verdure per minestrone surgelate
				zucca surgelata
				zucchine surgelate
			`,
		},
		examples: {
			fresh: `
				bietol.
				cassetta di pomodori
				cav. nero
				cavol. verza
				cavolf.
				cestino di pomodorini
				cetriol.
				cipoll.
				cipoll. rosse
				finoc.
				ins. iceberg
				ins. mista
				melanz.
				melanzanne
				melazane
				mezzo cavolo
				misticanza per insalata
				misto per minestrone
				mix per insalata
				pom. ciliegini
				rucol.
				sacchetto da 2 kg di patate
				sacco di patate
				soffritto
				soffritto di cipolla carota e sedano
				trito per soffritto
				un cavolfiore
				un cespo di indivia
				un cespo di lattuga
				un chilo di patate
				un mazzetto di rucola
				un mazzo di ravanelli
				un mazzo di spinaci
				zuc. trombetta
				zuchine
				zuchini
			`,
			frozen: `
				Findus piselli
				Findus spinaci
				mix di verdure surgelate
				trito per soffritto surgelato
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Albicocche', quantity: 500, unit: 'g', aliases: ['albicocca'] },
			{ name: 'Ananas', quantity: 1, unit: 'piece' },
			{ name: 'Anguria', quantity: 1, unit: 'piece', aliases: ['cocomero'] },
			{ name: 'Arance', quantity: 1000, unit: 'g', aliases: ['arancia', 'arance da spremuta', 'tarocchi'] },
			{ name: 'Avocado', quantity: 2, unit: 'piece' },
			{ name: 'Banane', quantity: 5, unit: 'piece', aliases: ['banana'] },
			{ name: 'Cachi', quantity: 4, unit: 'piece', aliases: ['caco', 'kaki'] },
			{ name: 'Ciliegie', quantity: 500, unit: 'g', aliases: ['ciliegia'] },
			{ name: 'Clementine', quantity: 1000, unit: 'g', aliases: ['clementina', 'mandaranci'] },
			{ name: 'Datteri', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['dattero'] },
			{ name: 'Fichi', quantity: 500, unit: 'g', aliases: ['fico'] },
			{ name: 'Fragole', quantity: 250, unit: 'g', aliases: ['fragola'] },
			{
				name: 'Frutti di bosco surgelati',
				quantity: 300,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['frutti di bosco'],
			},
			{ name: 'Kiwi', quantity: 6, unit: 'piece' },
			{ name: 'Lamponi', quantity: 125, unit: 'g', aliases: ['lampone'] },
			{ name: 'Lime', quantity: 2, unit: 'piece' },
			{ name: 'Limoni', quantity: 500, unit: 'g', aliases: ['limone'] },
			{ name: 'Mandarini', quantity: 1000, unit: 'g', aliases: ['mandarino'] },
			{ name: 'Mango', quantity: 1, unit: 'piece' },
			{ name: 'Melagrana', quantity: 1, unit: 'piece', aliases: ['melograno'] },
			{ name: 'Mele', quantity: 1000, unit: 'g', aliases: ['mela'] },
			{ name: 'Melone', quantity: 1, unit: 'piece', aliases: ['melone retato'] },
			{ name: 'Mirtilli', quantity: 125, unit: 'g', aliases: ['mirtillo'] },
			{ name: 'More', quantity: 125, unit: 'g', aliases: ['mora'] },
			{ name: 'Pere', quantity: 1000, unit: 'g', aliases: ['pera'] },
			{ name: 'Pesche', quantity: 1000, unit: 'g', aliases: ['pesca', 'percoche'] },
			{ name: 'Pesche noci', quantity: 1000, unit: 'g', aliases: ['pesca noce', 'nettarine', 'nettarina'] },
			{ name: 'Pompelmi', quantity: 2, unit: 'piece', aliases: ['pompelmo'] },
			{ name: 'Prugne', quantity: 500, unit: 'g', aliases: ['prugna', 'susine', 'susina'] },
			{ name: 'Uva', quantity: 500, unit: 'g', aliases: ['uva bianca', 'uva nera'] },
			{
				name: 'Uvetta',
				quantity: 200,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['uva passa', 'uva sultanina'],
			},
		],
		names: {
			fresh: `
				alchechengi
				arancia rossa
				arancia tarocco
				cocco
				fichi d’India
				fragoline di bosco
				frutto della passione
				litchi
				mela fuji
				mela golden
				mela granny smith
				mela pink lady
				mela renetta
				mela stark
				mele cotogne
				melone cantalupo
				melone giallo
				mirabelle
				nespole
				papaya
				pera abate
				pera nashi
				pera williams
				pesca gialla
				pitaya
				platano
				pomelo
				pompelmo rosa
				ribes
				uva fragola
				uva senza semi
			`,
			frozen: `
				albicocche surgelate
				ananas surgelato
				banane surgelate
				ciliegie surgelate
				fragole surgelate
				frutta mista surgelata
				lamponi surgelati
				mango surgelato
				mirtilli surgelati
				mix di frutta surgelata
				more surgelate
				pesche surgelate
			`,
			dry: `
				albicocche secche
				ananas essiccato
				bacche di goji
				banane essiccate
				datteri medjoul
				datteri secchi
				fichi secchi
				mango essiccato
				mele essiccate
				mirtilli essiccati
				mirtilli rossi secchi
				prugne secche
			`,
		},
		examples: {
			fresh: `
				cassetta di fragole
				cestino di fragole
				mezzo limone
				un kg di mele
				un limone
				una banana
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Arrosto di vitello', quantity: 1000, unit: 'g', aliases: ['arrosto'] },
			{
				name: 'Bistecche di manzo',
				quantity: 2,
				unit: 'piece',
				aliases: ['bistecca', 'bistecche', 'costata', 'fiorentina'],
			},
			{
				name: 'Braciole di maiale',
				quantity: 2,
				unit: 'piece',
				aliases: ['braciola', 'braciole', 'costolette di maiale'],
			},
			{ name: 'Bresaola', quantity: 100, unit: 'g' },
			{
				name: 'Carne macinata',
				quantity: 500,
				unit: 'g',
				aliases: ['macinato', 'macinata', 'carne trita', 'trita', 'macinato di manzo'],
			},
			{ name: 'Coniglio', quantity: 1000, unit: 'g' },
			{ name: 'Cosce di pollo', quantity: 600, unit: 'g', aliases: ['coscia di pollo', 'fusi di pollo', 'sovracosce'] },
			{ name: 'Costine di maiale', quantity: 1000, unit: 'g', aliases: ['costine', 'puntine', 'spuntature'] },
			{ name: 'Cotechino', quantity: 500, unit: 'g' },
			{ name: 'Fettine di manzo', quantity: 300, unit: 'g', aliases: ['fettine'] },
			{ name: 'Fettine di vitello', quantity: 300, unit: 'g', aliases: ['scaloppine'] },
			{ name: 'Guanciale', quantity: 200, unit: 'g' },
			{ name: 'Hamburger', quantity: 2, unit: 'piece', aliases: ['svizzere', 'hamburger di manzo'] },
			{ name: 'Lonza di maiale', quantity: 400, unit: 'g', aliases: ['lonza', 'arista'] },
			{ name: 'Mortadella', quantity: 120, unit: 'g', aliases: ['bologna'] },
			{ name: 'Pancetta', quantity: 150, unit: 'g', aliases: ['pancetta affumicata', 'cubetti di pancetta'] },
			{ name: 'Petto di pollo', quantity: 500, unit: 'g', aliases: ['petti di pollo', 'pollo', 'fettine di pollo'] },
			{ name: 'Petto di tacchino', quantity: 400, unit: 'g', aliases: ['tacchino', 'fettine di tacchino'] },
			{ name: 'Pollo intero', quantity: 1, unit: 'piece' },
			{ name: 'Polpette', quantity: 400, unit: 'g', aliases: ['polpetta'] },
			{ name: 'Prosciutto cotto', quantity: 120, unit: 'g', aliases: ['cotto'] },
			{
				name: 'Prosciutto crudo',
				quantity: 100,
				unit: 'g',
				aliases: ['crudo', 'prosciutto di Parma', 'San Daniele', 'prosciutto'],
			},
			{ name: 'Salame', quantity: 100, unit: 'g', aliases: ['salame Milano', 'salame Napoli'] },
			{ name: 'Salsiccia', quantity: 500, unit: 'g', aliases: ['salsicce', 'luganega'] },
			{ name: 'Speck', quantity: 100, unit: 'g' },
			{ name: 'Spezzatino di manzo', quantity: 500, unit: 'g', aliases: ['spezzatino', 'bocconcini di manzo'] },
			{ name: 'Spiedini', quantity: 4, unit: 'piece', aliases: ['spiedino', 'arrosticini'] },
			{ name: 'Tacchino a fette', quantity: 120, unit: 'g', aliases: ['fesa di tacchino', 'affettato di tacchino'] },
			{ name: 'Wurstel', quantity: 250, unit: 'g' },
		],
		names: {
			fresh: `
				agnello
				ali di pollo
				anatra
				arrosto di maiale
				arrosto di tacchino affettato
				bistecca di manzo
				bistecche di maiale
				bocconcini di pollo
				bresaola della Valtellina
				capocollo
				carne di agnello
				carne di maiale
				carne di manzo
				carne di vitello
				carne macinata di manzo
				carne macinata di vitello
				carne macinata mista
				coda di bue
				coniglio a pezzi
				coppa
				cosce d’anatra
				cosce di tacchino
				coscetti di pollo
				costata di maiale
				costolette di agnello
				culatello
				cuore di manzo
				faraona
				fegatini di pollo
				fegato di vitello
				fesa di pollo
				fesa di vitello
				filetto di manzo
				finocchiona
				foie gras
				girello
				guancia di manzo
				hamburger di pollo
				hamburger di tacchino
				lampredotto
				lardo
				lingua di manzo
				mortadella con pistacchio
				mortadella di Bologna
				nduja
				noce di manzo
				oca
				pancetta arrotolata
				pancetta dolce
				pastrami
				petto d’anatra
				petto di pollo affettato
				pollo ruspante
				porchetta
				prosciutto cotto affumicato
				prosciutto cotto alta qualità
				prosciutto crudo di Parma
				prosciutto di San Daniele
				prosciutto toscano
				quaglie
				salame napoletano
				salame piccante
				salame ungherese
				salamini
				salsiccia di maiale
				salsiccia fresca
				salsiccia stagionata
				sanguinaccio
				scamone
				soppressata
				sopressa vicentina
				sovracoscia di pollo
				spezzatino di maiale
				spezzatino di vitello
				stinco di agnello
				tagliata di manzo
				trippa
				zampone
			`,
			frozen: `
				bistecche surgelate
				carne macinata surgelata
				coscette di pollo surgelate
				fettine di pollo surgelate
				hamburger surgelati
				petto di pollo surgelato
				pollo surgelato
				tacchino surgelato
			`,
		},
		examples: {
			fresh: `
				1 kg di carne
				4 bistecche
				400 g di macinato
				AIA
				Amadori
				Beretta
				bist. di manzo
				bresaolla
				capretto
				cervo
				cinghiale
				Citterio
				due etti di speck
				fegato
				fil. di pollo
				fil. di tacchino
				Fiorucci
				hamb. di manzo
				mezzo chilo di macinato
				mezzo etto di salame
				mortadela
				Negroni
				pancetta affumicatta
				Parmacotto
				prosc. cotto
				prosc. crudo
				prosc. crudo di Parma
				prosiuto crudo
				prosiutto cotto
				rognone
				Rovagnati
				salame milanno
				strutto
				tagliata
				un etto di prosciutto
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Alici fresche', quantity: 500, unit: 'g', aliases: ['alici', 'acciughe fresche'] },
			{ name: 'Branzino', quantity: 2, unit: 'piece', aliases: ['spigola'] },
			{ name: 'Calamari', quantity: 500, unit: 'g', aliases: ['calamaro', 'totani', 'anelli di calamaro'] },
			{ name: 'Cozze', quantity: 1000, unit: 'g', aliases: ['cozza'] },
			{ name: 'Filetti di merluzzo', quantity: 400, unit: 'g', aliases: ['merluzzo', 'nasello'] },
			{
				name: 'Filetti di merluzzo surgelati',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['merluzzo surgelato', 'cuori di merluzzo', 'platessa surgelata'],
			},
			{
				name: 'Gamberetti surgelati',
				quantity: 300,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['gamberi surgelati', 'mazzancolle surgelate'],
			},
			{ name: 'Gamberi', quantity: 300, unit: 'g', aliases: ['gambero', 'gamberetti', 'mazzancolle'] },
			{ name: 'Orata', quantity: 2, unit: 'piece', aliases: ['orate'] },
			{ name: 'Pesce spada', quantity: 300, unit: 'g', aliases: ['pescespada'] },
			{ name: 'Polpo', quantity: 1000, unit: 'g', aliases: ['polipo'] },
			{
				name: 'Salmone',
				quantity: 300,
				unit: 'g',
				aliases: ['filetti di salmone', 'tranci di salmone', 'filetto di salmone'],
			},
			{ name: 'Salmone affumicato', quantity: 100, unit: 'g' },
			{ name: 'Seppie', quantity: 500, unit: 'g', aliases: ['seppia'] },
			{ name: 'Sogliola', quantity: 300, unit: 'g', aliases: ['platessa', 'filetti di platessa'] },
			{ name: 'Surimi', quantity: 250, unit: 'g', aliases: ['bastoncini di granchio'] },
			{ name: 'Tonno fresco', quantity: 300, unit: 'g', aliases: ['filetto di tonno'] },
			{ name: 'Trota', quantity: 300, unit: 'g', aliases: ['trota salmonata'] },
			{ name: 'Vongole', quantity: 1000, unit: 'g', aliases: ['vongola', 'lupini'] },
		],
		names: {
			fresh: `
				alici marinate
				astice
				baccalà ammollato
				calamaretti
				capesante
				cernia
				coda di rospo
				cosce di rana
				dentice
				gamberi rossi
				granchio
				granchio reale
				lumache
				lumachine di mare
				merluzzo fresco
				moscardini
				ostriche
				palombo
				pesce azzurro
				pesce misto
				pesce per zuppa
				polpo fresco
				rana pescatrice
				razza
				ricciola
				salmone fresco
				salmone marinato
				San Pietro
				scampi
				telline
				trancio di tonno
				triglie
				trota affumicata
				uova di lompo
				vongole veraci
			`,
			frozen: `
				calamari surgelati
				cozze surgelate
				misto mare surgelato
				pesce spada surgelato
				polpo surgelato
				salmone surgelato
				seppioline surgelate
				vongole surgelate
			`,
			dry: `
				baccalà
				bottarga
				stoccafisso
			`,
		},
		examples: {
			fresh: `
				anguilla
				cannolicchi
				caviale
				fil. merluzzo
				fil. salmone
				gamberoni
				granseola
				mezzo chilo di cozze
				ricci di mare
				rombo
				sarde
				un kg di pesce
			`,
			frozen: `
				platessa impanata
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Asiago', quantity: 200, unit: 'g' },
			{
				name: 'Bevanda all’avena',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['latte d’avena', 'latte di avena', 'bevanda d’avena'],
			},
			{
				name: 'Bevanda alla mandorla',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['latte di mandorla', 'bevanda di mandorla'],
			},
			{
				name: 'Bevanda alla soia',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['latte di soia'],
			},
			{ name: 'Burrata', quantity: 125, unit: 'g' },
			{ name: 'Burro', quantity: 250, unit: 'g', aliases: ['burro salato'] },
			{ name: 'Emmental', quantity: 200, unit: 'g', aliases: ['groviera', 'gruyère'] },
			{ name: 'Feta', quantity: 200, unit: 'g' },
			{ name: 'Fiocchi di latte', quantity: 200, unit: 'g' },
			{ name: 'Fontina', quantity: 200, unit: 'g' },
			{ name: 'Formaggio a fette', quantity: 200, unit: 'g', aliases: ['sottilette', 'fette di formaggio'] },
			{
				name: 'Formaggio grattugiato',
				quantity: 100,
				unit: 'g',
				container: 'packet',
				aliases: ['parmigiano grattugiato', 'grana grattugiato', 'grattugiato'],
			},
			{ name: 'Formaggio spalmabile', quantity: 250, unit: 'g', aliases: ['philadelphia', 'formaggio fresco'] },
			{ name: 'Gorgonzola', quantity: 200, unit: 'g' },
			{ name: 'Grana Padano', quantity: 300, unit: 'g', aliases: ['grana'] },
			{ name: 'Kefir', quantity: 500, unit: 'mL', container: 'bottle' },
			{
				name: 'Latte',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				aliases: ['latte fresco', 'latte intero', 'latte parzialmente scremato'],
			},
			{ name: 'Latte di cocco', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Latte senza lattosio', quantity: 1000, unit: 'mL', container: 'carton' },
			{
				name: 'Latte UHT',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['latte a lunga conservazione'],
			},
			{ name: 'Margarina', quantity: 250, unit: 'g' },
			{ name: 'Mascarpone', quantity: 250, unit: 'g' },
			{ name: 'Mozzarella', quantity: 125, unit: 'g', aliases: ['fior di latte', 'mozzarelle'] },
			{ name: 'Mozzarella di bufala', quantity: 250, unit: 'g', aliases: ['bufala'] },
			{
				name: 'Panna da cucina',
				quantity: 200,
				unit: 'mL',
				container: 'carton',
				state: 'dry',
				aliases: ['panna Chef'],
			},
			{
				name: 'Panna fresca',
				quantity: 250,
				unit: 'mL',
				container: 'carton',
				aliases: ['panna', 'panna da montare', 'panna liquida'],
			},
			{ name: 'Parmigiano Reggiano', quantity: 300, unit: 'g', aliases: ['parmigiano'] },
			{ name: 'Pecorino', quantity: 200, unit: 'g', aliases: ['pecorino romano', 'pecorino sardo'] },
			{ name: 'Provola', quantity: 250, unit: 'g', aliases: ['provolone', 'scamorza'] },
			{ name: 'Ricotta', quantity: 250, unit: 'g' },
			{ name: 'Skyr', quantity: 450, unit: 'g' },
			{ name: 'Stracchino', quantity: 100, unit: 'g', aliases: ['crescenza', 'certosa'] },
			{ name: 'Taleggio', quantity: 200, unit: 'g' },
			{ name: 'Uova', quantity: 6, unit: 'piece', aliases: ['uovo', 'uova fresche'] },
			{
				name: 'Yogurt',
				quantity: 2,
				unit: 'piece',
				aliases: ['yogurt alla frutta', 'yogurt bianco', 'vasetti di yogurt'],
			},
			{ name: 'Yogurt greco', quantity: 150, unit: 'g', aliases: ['fage'] },
		],
		names: {
			fresh: `
				albumi
				brie
				budino
				budino al cioccolato
				budino alla vaniglia
				burro senza sale
				caciocavallo
				cacioricotta
				caciotta
				camembert
				castelmagno
				crema pasticcera
				dessert di soia
				fiordilatte
				formaggio da raclette
				formaggio vegano
				gorgonzola dolce
				gorgonzola piccante
				grana padano grattugiato
				halloumi
				latte di capra
				latte scremato
				latticello
				mozzarella in busta
				mozzarella per pizza
				mozzarelline
				panna acida
				panna cotta
				parmigiano reggiano grattugiato
				pecorino romano grattugiato
				pecorino toscano
				primo sale
				provola affumicata
				raclette
				ricotta di pecora
				ricotta vaccina
				robiola
				scamorza affumicata
				stracciatella
				toma
				tuorli
				uova a terra
				uova bio
				uova di gallina
				uova di quaglia
				uova pastorizzate
				yogurt alla fragola
				yogurt alla vaniglia
				yogurt da bere
				yogurt di capra
				yogurt di soia
				yogurt intero
				yogurt magro
			`,
			dry: `
				burro chiarificato
				latte condensato
				latte di cocco in lattina
				latte di riso
				latte in polvere
				panna UHT
				panna vegetale
			`,
		},
		examples: {
			fresh: `
				1 litro di latte
				2 litri di latte
				Actimel
				Activia
				Alpro
				Babybel
				Bel Paese
				Boursin
				budino di riso
				burro al tartufo
				burro all’aglio
				burro alle erbe
				cartone da 1 litro di latte
				crema al mascarpone
				crema di gorgonzola
				crema di ricotta
				Danette
				Danone
				dodici uova
				Exquisa
				formaggio grattugiato al pepe
				Fruttolo
				Galbani
				Galbani mozzarella
				Galbani ricotta
				Galbani stracchino
				gorg. dolce
				grana grattug.
				Invernizzi
				Jocca
				Kiri
				La Vache qui rit
				latte p. scremato
				Leerdammer
				Lurpak
				mascarp.
				montasio
				mozarela di bufala
				mozarella
				mozz.
				mozz. di bufala
				mozz. fior di latte
				mozzarela
				mozzarella affumicata
				Müller
				Müller yogurt
				Nonno Nanni
				Oikos
				Osella
				panna cotta ai frutti di bosco
				panna da montarre
				panna montata
				parm. grattugiato
				Parmalat latte
				parmegiano
				parmig. grattugiato
				parmig. reggiano
				parmiggiano
				parmiggiano reggiano
				pecor. romano
				pecorino al pepe
				pecorino rom.
				Président Camembert
				ricotta al miele
				ricotta salata
				Saint Agur
				Santa Lucia
				sei uova
				tiramisù
				un litro di latte
				uova da 6
				uova fr.
				uova M
				uova sode
				Vallé
				Vallelata
				Yakult
				yog. bianco
				yogurt ai frutti di bosco
				yogurt al cocco
				yogurt al limone
				yogurt alla banana
				Yomo
			`,
			dry: `
				bevanda al cocco
				bevanda di avena
				bevanda di riso
				bevanda di soia
				brick di panna
				Chef panna
				Granarolo latte
				latte al caramello
				latte al cioccolato
				latte alla fragola
				latte di crescita
				Mellin latte
				Nido
				Oatly
				panna da cuc.
				Parmalat
				Plasmon latte
				Zymil
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Amido di mais', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['maizena'] },
			{ name: 'Baguette', quantity: 1, unit: 'piece', aliases: ['filone', 'sfilatino'] },
			{ name: 'Brioche', quantity: 6, unit: 'piece' },
			{
				name: 'Cacao in polvere',
				quantity: 75,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['cacao', 'cacao amaro'],
			},
			{ name: 'Cornetti', quantity: 6, unit: 'piece', aliases: ['cornetto', 'croissant'] },
			{
				name: 'Farina 00',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['farina', 'farina bianca', 'farina 0'],
			},
			{ name: 'Farina di ceci', quantity: 500, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Farina di mais',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['polenta', 'farina per polenta', 'polenta istantanea'],
			},
			{ name: 'Farina integrale', quantity: 1000, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Farina Manitoba', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['manitoba'] },
			{ name: 'Fecola di patate', quantity: 250, unit: 'g', container: 'packet', state: 'dry', aliases: ['fecola'] },
			{
				name: 'Fette biscottate',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['fetta biscottata'],
			},
			{ name: 'Focaccia', quantity: 1, unit: 'piece', aliases: ['schiacciata'] },
			{
				name: 'Gallette di riso',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['gallette', 'galletta di riso'],
			},
			{ name: 'Grissini', quantity: 1, unit: 'piece', container: 'packet', state: 'dry', aliases: ['grissino'] },
			{ name: 'Lievito di birra', quantity: 1, unit: 'piece', aliases: ['lievito fresco', 'cubetto di lievito'] },
			{
				name: 'Lievito di birra secco',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['lievito secco', 'mastro fornaio'],
			},
			{
				name: 'Lievito per dolci',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['lievito', 'lievito in polvere', 'lievito vanigliato'],
			},
			{ name: 'Pane', quantity: 1, unit: 'piece', aliases: ['pagnotta', 'pane fresco', 'pane casereccio'] },
			{ name: 'Pane arabo', quantity: 4, unit: 'piece', aliases: ['pita', 'pane pita'] },
			{
				name: 'Pane carasau',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['carta musica'],
			},
			{
				name: 'Pane in cassetta',
				quantity: 1,
				unit: 'piece',
				aliases: ['pan bauletto', 'pancarré', 'pane a fette', 'pane per toast'],
			},
			{ name: 'Pane integrale', quantity: 1, unit: 'piece' },
			{ name: 'Panini', quantity: 4, unit: 'piece', aliases: ['panino', 'rosette', 'michette'] },
			{ name: 'Panini per hamburger', quantity: 4, unit: 'piece', aliases: ['pane per hamburger', 'burger buns'] },
			{ name: 'Piadine', quantity: 3, unit: 'piece', aliases: ['piadina', 'piada'] },
			{ name: 'Tortillas', quantity: 6, unit: 'piece', aliases: ['wrap', 'tortillas di mais'] },
			{
				name: 'Vanillina',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				state: 'dry',
				aliases: ['vaniglia', 'estratto di vaniglia'],
			},
			{
				name: 'Zucchero',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['zucchero semolato'],
			},
			{ name: 'Zucchero a velo', quantity: 125, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Zucchero di canna', quantity: 500, unit: 'g', container: 'packet', state: 'dry' },
		],
		names: {
			fresh: `
				babka
				bagel
				blinis
				brioche al burro
				bun
				ciabatta
				ciabattine
				croissant al burro
				focaccia genovese
				kaiser
				michetta
				pane ai cereali
				pane all’olio
				pane bianco
				pane carasau fresco
				pane comune
				pane di Altamura
				pane di farro
				pane di Genzano
				pane di grano duro
				pane di segale
				pane di semola
				pane naan
				pane nero
				pane per hot dog
				pane per tramezzini
				pane pugliese
				pane senza glutine
				pane toscano
				panini al latte
				panino integrale
				piadina integrale
				piadina romagnola
				rosetta
				stollen
				tortilla di grano
			`,
			frozen: `
				baguette surgelata
				brioche surgelate
				cornetti surgelati
				pane surgelato
				panini surgelati
			`,
			dry: `
				agar agar
				cocco rapè
				colorante alimentare
				cremor tartaro
				dolcificante
				farina 1
				farina autolievitante
				farina di castagne
				farina di farro
				farina di grano saraceno
				farina di riso
				farina di segale
				farina per pizza
				fette biscottate integrali
				friselle
				gallette di mais
				gelatina in fogli
				glassa
				gomma di xantano
				granella di nocciole
				granella di zucchero
				grissini stirati
				lievito madre
				mandorle in scaglie
				pane azzimo
				pane croccante
				stevia
				vaniglia in bacche
				zucchero di cocco
				zucchero integrale
				zucchero vanigliato
			`,
		},
		examples: {
			fresh: `
				ciambelle
				cornetto alla crema
				crescentine
				lievito di birrra
				maritozzi
				pizza bianca
				tigelle
			`,
			dry: `
				ammoniaca per dolci
				Bertolini
				bustina di lievito per dolci
				Caputo farina
				codette colorate
				confezione di lievito
				Eridania
				farina 00 per pizza
				farina manitoba per pane
				farina per crespelle
				farina per frittelle
				mezzo chilo di farina
				mix pane e pizza
				mix per frittelle
				mix per torte
				Molino Spadoni
				Paneangeli
				preparato per biscotti
				preparato per brownies
				preparato per cheesecake
				preparato per crêpes
				preparato per focaccia
				preparato per muffin
				preparato per pancake
				preparato per pane
				preparato per pizza
				preparato per tiramisù
				preparato per torte
				sacchetto da 1 kg di farina
				un chilo di farina
				un cucchiaino di zucchero
				una bustina di lievito
				una bustina di vanillina
				zuchero a velo
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Arancini', quantity: 4, unit: 'piece', aliases: ['arancino', 'arancine', 'supplì'] },
			{
				name: 'Bastoncini di pesce',
				quantity: 18,
				unit: 'piece',
				state: 'frozen',
				aliases: ['bastoncini', 'bastoncini Findus'],
			},
			{ name: 'Cotolette di pollo', quantity: 300, unit: 'g', aliases: ['cotolette', 'cotoletta', 'cordon bleu'] },
			{ name: 'Insalata russa', quantity: 200, unit: 'g' },
			{ name: 'Lasagne', quantity: 400, unit: 'g', aliases: ['lasagna', 'lasagne pronte'] },
			{ name: 'Pasta frolla', quantity: 1, unit: 'piece', aliases: ['frolla'] },
			{ name: 'Pasta sfoglia', quantity: 1, unit: 'piece', aliases: ['sfoglia', 'sfoglia pronta'] },
			{ name: 'Piatto pronto', quantity: 1, unit: 'piece', aliases: ['piatti pronti'] },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{
				name: 'Pizza surgelata',
				quantity: 1,
				unit: 'piece',
				state: 'frozen',
				aliases: ['pizze surgelate', 'pizza Margherita surgelata'],
			},
			{ name: 'Sushi', quantity: 1, unit: 'piece' },
			{ name: 'Tofu', quantity: 250, unit: 'g' },
			{ name: 'Tramezzini', quantity: 2, unit: 'piece', aliases: ['tramezzino', 'sandwich'] },
			{ name: 'Zuppa pronta', quantity: 600, unit: 'g', aliases: ['zuppa', 'vellutata'] },
		],
		names: {
			fresh: `
				burger di legumi
				burger vegani
				cannelloni
				caponata
				coleslaw
				cotoletta alla milanese
				cotoletta di pollo
				cotolette impanate
				crema di piselli
				crocchette di patate
				fagioli all’uccelletto
				falafel
				foglie di vite ripiene
				frittata
				frittata di patate
				gazpacho
				gyoza
				hamburger vegetale
				impasto per pizza
				insalata caprese
				insalata di mare
				insalata di pasta
				insalata di pollo
				insalata di riso
				insalata greca
				involtini primavera
				lasagne alla bolognese
				lasagne verdi
				minestra
				moussaka
				pappa al pomodoro
				parmigiana di melanzane
				passato di verdura
				pasta al forno
				pasta brisée
				pasta per crostata
				pasta per pizza
				peperonata
				pinsa
				pizza al prosciutto
				pizza margherita
				pizzette
				poke bowl
				pollo al forno
				pollo arrosto
				polpette al sugo
				polpette di carne
				polpette di pesce
				polpette vegetali
				ratatouille
				ribollita
				salsicce vegane
				samosa
				seitan
				sformato di verdure
				tempeh
				tofu affumicato
				tofu naturale
				vellutata di broccoli
				vellutata di zucca
				verdure gratinate
				würstel vegetali
				zuppa di cipolle
				zuppa di farro
				zuppa di legumi
				zuppa di pesce
				zuppa di verdure
			`,
			frozen: `
				arancini surgelati
				bastoncini di mozzarella
				bastoncini di pesce surgelati
				cannelloni surgelati
				cordon bleu surgelato
				cotolette surgelate
				crocchette surgelate
				falafel surgelati
				lasagne surgelate
				nuggets di pollo
				pasta sfoglia surgelata
				pizzette surgelate
				ratatouille surgelata
				sofficini surgelati
				supplì surgelati
			`,
		},
		examples: {
			fresh: `
				amatriciana
				arrosto di tacchino al forno
				baccalà alla vicentina
				baccalà mantecato
				bruschetta
				bruschette
				bulgur con verdure
				burrito
				calamari fritti
				calamari ripieni
				calzone
				cannelloni ricotta e spinaci
				caprese
				carciofi alla romana
				carpaccio di manzo
				carpaccio di pesce
				cotoletta di melanzane
				cotoletta di pollo impanata
				cotoletta di zucchine
				cous cous di verdure
				crema di carote
				crema di funghi
				crema di zucca e carote
				crostini
				crostini al pomodoro
				farro con verdure
				farro e funghi
				filetti di merluzzo al limone
				filetto di orata al forno
				filetto di salmone al cartoccio
				filetto di salmone al forno
				focaccia ripiena
				frittata di cipolle
				frittata di spaghetti
				frittata di zucchine
				funghi trifolati
				gamberetti in salsa
				gamberi alla griglia
				Giovanni Rana lasagne
				gnocchi al burro e salvia
				gnocchi al pomodoro
				gnocchi alla sorrentina
				hamburger con formaggio
				hamburger di legumi con verdure
				hamburger di pollo con insalata
				insalata di ceci
				insalata di fagioli
				insalata di farro
				insalata di pollo e avocado
				insalata di polpo
				insalata di pomodori
				involtini di carne
				involtini di melanzane
				involtini di pesce spada
				involtini di prosciutto e formaggio
				lasagne ai funghi
				lasagne di zucca
				lasagne vegetariane
				lasagnne
				melanzane ripiene
				merluzzo al forno con limone
				minestrone di pasta
				minestrone fresco
				olive all’ascolana
				olive ascolane
				olive ripiene
				onigiri
				ossobuco
				ossobuco alla milanese
				pad thai
				panini al prosciutto
				panzerotti
				pasta al forno con ragù
				pasta al limone
				pasta al pesto
				pasta al pesto di basilico
				pasta al ragù
				pasta alla genovese
				pasta alla norma
				pasta con i broccoli
				pasta con il pesto
				pasta con le zucchine
				pasta e ceci
				pasta e fagioli
				pasta e lenticchie
				pasta e patate
				pasta e piselli
				pasta frolla alle mandorle
				pasta sfog.
				pasticcio di maccheroni
				pastina in brodo
				patate al forno
				patate al forno con rosmarino
				penne al pesto
				penne all’arrabbiata
				peperoni ripieni
				pesce impanato
				piselli al prosciutto
				poke
				polenta con funghi
				polenta concia
				pollo ai peperoni
				pollo al curry
				pollo al limone
				pollo al pomodoro
				pollo alla birra
				pollo alla cacciatora
				pollo alle olive
				pollo allo yogurt
				pollo aroso
				pollo arosto
				pollo arrosto con rosmarino
				pollo con patate al forno
				polpette di legumi
				polpette di manzo al sugo
				polpette di melanzane
				polpette di pane
				polpette di ricotta
				polpette di zucchine
				polpettone
				pomodori ripieni
				quiche di spinaci
				quiche lorraine
				ravioli cinesi
				riso al curry
				riso al salto
				riso alla cantonese
				riso con piselli
				riso e fagioli
				risotto
				risotto agli asparagi
				risotto ai frutti di mare
				risotto ai funghi porcini
				risotto al limone
				risotto al radicchio
				risotto alla milanese
				risotto alla zucca
				risotto allo zafferano
				risotto con piselli
				risotto zafferrano
				rissotto
				rotolo di pasta brisé
				salmone al limone
				sformato di patate
				sformato di spinaci
				sofficini freschi
				sogliola al limone
				spaghetti aglio olio e peperoncino
				spaghetti alla carbonara
				spaghetti alla puttanesca
				spaghetti alle vongole
				spaghetti allo scoglio
				spaghetti cacio e pepe
				stracciatella alla romana
				tacos
				timballo di riso
				torta pasqualina
				torta rustica
				torta salata
				torta salata di verdure
				vellutata di patate e porri
				verdure al forno
				verdure grigliate miste
				verdure ripiene
				vitello tonnato
				zucchine ripiene
				zuppa di cavolo
				zuppa di ceci
				zuppa di cipolla gratinata
				zuppa di fagioli
				zuppa di lenticchie
				zuppa di pane
			`,
			frozen: `
				4 Salti in Padella
				bastoncini di pesce impanati
				Bella Napoli pizza
				Buitoni pizza
				capesante gratinate
				filetti di platessa impanati
				Findus bastoncini
				Sofficini
			`,
			dry: `
				crema di riso
				kit tacos
				omogeneizzati
				pastina per neonati
				Saikebon
				zuppa in busta
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Bulgur', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Ceci secchi', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Couscous', quantity: 500, unit: 'g', container: 'packet', aliases: ['cous cous', 'cuscus'] },
			{ name: 'Fagioli secchi', quantity: 500, unit: 'g', container: 'packet', aliases: ['borlotti secchi'] },
			{ name: 'Farfalle', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Farro', quantity: 500, unit: 'g', container: 'packet', aliases: ['farro perlato'] },
			{ name: 'Fiocchi d’avena', quantity: 500, unit: 'g', container: 'packet', aliases: ['avena'] },
			{ name: 'Fusilli', quantity: 500, unit: 'g', container: 'packet' },
			{
				name: 'Gnocchi',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['gnocchi di patate'],
			},
			{ name: 'Lasagne secche', quantity: 500, unit: 'g', container: 'packet', aliases: ['sfoglie per lasagne'] },
			{
				name: 'Lenticchie',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['lenticchia', 'lenticchie secche'],
			},
			{ name: 'Lenticchie rosse', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Linguine', quantity: 500, unit: 'g', container: 'packet', aliases: ['bavette'] },
			{ name: 'Noodles', quantity: 250, unit: 'g', container: 'packet', aliases: ['spaghetti cinesi'] },
			{ name: 'Orecchiette', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Orzo', quantity: 500, unit: 'g', container: 'packet', aliases: ['orzo perlato'] },
			{ name: 'Pasta', quantity: 500, unit: 'g', container: 'packet', aliases: ['pasta corta', 'pasta secca'] },
			{
				name: 'Pasta fresca all’uovo',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['pasta fresca', 'tagliatelle fresche'],
			},
			{ name: 'Pasta integrale', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pastina', quantity: 500, unit: 'g', container: 'packet', aliases: ['stelline', 'risoni', 'ditalini'] },
			{
				name: 'Patatine fritte surgelate',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['patatine surgelate', 'patate fritte'],
			},
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet', aliases: ['penne rigate', 'pennette'] },
			{
				name: 'Purè in fiocchi',
				quantity: 225,
				unit: 'g',
				container: 'packet',
				aliases: ['purè', 'preparato per purè'],
			},
			{ name: 'Quinoa', quantity: 400, unit: 'g', container: 'packet' },
			{
				name: 'Ravioli',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['raviolo', 'agnolotti'],
			},
			{ name: 'Rigatoni', quantity: 500, unit: 'g', container: 'packet', aliases: ['mezze maniche', 'paccheri'] },
			{ name: 'Riso', quantity: 1000, unit: 'g', container: 'packet', aliases: ['riso parboiled', 'riso bianco'] },
			{
				name: 'Riso Arborio',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				aliases: ['arborio', 'riso per risotti'],
			},
			{ name: 'Riso basmati', quantity: 1000, unit: 'g', container: 'packet', aliases: ['basmati'] },
			{ name: 'Riso Carnaroli', quantity: 1000, unit: 'g', container: 'packet', aliases: ['carnaroli'] },
			{ name: 'Riso integrale', quantity: 1000, unit: 'g', container: 'packet' },
			{
				name: 'Semola',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				aliases: ['semola rimacinata', 'semolino', 'farina di semola'],
			},
			{ name: 'Spaghetti', quantity: 500, unit: 'g', container: 'packet', aliases: ['spaghettini', 'vermicelli'] },
			{ name: 'Tagliatelle', quantity: 250, unit: 'g', container: 'packet', aliases: ['fettuccine', 'pappardelle'] },
			{
				name: 'Tortellini',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['tortelloni', 'cappelletti'],
			},
		],
		names: {
			fresh: `
				gnocchi freschi
				ravioli freschi
				tortellini freschi
				tortelloni freschi
			`,
			frozen: `
				gnocchi surgelati
				patate al forno surgelate
				patate prefritte surgelate
				patate surgelate
				rösti surgelati
			`,
			dry: `
				amaranto
				anelli
				bucatini
				conchiglie
				couscous integrale
				fagioli azuki
				fagioli borlotti secchi
				fagioli cannellini secchi
				fagioli dall’occhio
				fagioli di Spagna
				fagioli mung
				fagioli neri
				fave secche
				fonio
				fusilli integrali
				lenticchie verdi
				maccheroni
				miglio
				noodles di riso
				noodles di soba
				noodles istantanei
				noodles udon
				pasta di legumi
				pasta di lenticchie
				pasta senza glutine
				penne integrali
				penne lisce
				piselli secchi
				polenta taragna
				purè istantaneo
				ramen
				riso jasmine
				riso nero
				riso originario
				riso per risotto
				riso roma
				riso rosso
				riso venere
				riso vialone nano
				semola di grano duro
				shirataki di konjac
				soba
				soia secca
				spaghetti al nero di seppia
				spaghetti di riso
				spaghetti integrali
				spaghettoni
				tagliatelle all’uovo
				tagliolini
				udon
				vermicelli di riso
				ziti
			`,
		},
		examples: {
			fresh: `
				gnocchi di paatate
				gnochi
				pizzoccheri
				ravioli di ricota
				tortelini
				trofie
			`,
			frozen: `
				tortellini surgelati
			`,
			dry: `
				Agnesi
				Barilla
				Barilla fusilli
				Barilla penne
				Barilla spaghetti
				Ben’s Original
				bucat.
				ceci sec.
				cicerchie
				Curtiriso
				De Cecco
				De Cecco penne
				De Cecco spaghetti
				Divella
				fag. borlotti
				fag. cann.
				fregola
				Gallo riso
				Garofalo
				La Molisana
				lenticchie di Castelluccio
				mezzo chilo di pasta
				mix di cereali
				mix di legumi
				Panzani
				penne rig.
				rigat.
				Riso Scotti
				Rummo
				Rummo spaghetti
				Scotti riso
				soia disidratata
				spag.
				spagetti
				spagheti
				Tipiak
				un pacco di pasta
				Uncle Ben’s
				Voiello
			`,
		},
	},
	canned: {
		usual: [
			{
				name: 'Acciughe sott’olio',
				quantity: 80,
				unit: 'g',
				container: 'jar',
				aliases: ['acciughe', 'filetti di acciughe'],
			},
			{ name: 'Carciofini sott’olio', quantity: 280, unit: 'g', container: 'jar', aliases: ['carciofini'] },
			{
				name: 'Carne in scatola',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['simmenthal', 'carne in gelatina'],
			},
			{ name: 'Ceci', quantity: 1, unit: 'piece', container: 'box', aliases: ['ceci in scatola', 'ceci lessati'] },
			{ name: 'Concentrato di pomodoro', quantity: 130, unit: 'g', aliases: ['doppio concentrato', 'concentrato'] },
			{ name: 'Fagioli borlotti', quantity: 1, unit: 'piece', container: 'box', aliases: ['borlotti', 'fagioli'] },
			{ name: 'Fagioli cannellini', quantity: 1, unit: 'piece', container: 'box', aliases: ['cannellini'] },
			{ name: 'Fagioli rossi', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Funghi sott’olio', quantity: 280, unit: 'g', container: 'jar', aliases: ['funghetti'] },
			{ name: 'Lenticchie in scatola', quantity: 1, unit: 'piece', container: 'box', aliases: ['lenticchie lessate'] },
			{ name: 'Mais', quantity: 1, unit: 'piece', container: 'box', aliases: ['mais dolce', 'mais in scatola'] },
			{ name: 'Passata di pomodoro', quantity: 700, unit: 'g', container: 'bottle', aliases: ['passata'] },
			{ name: 'Piselli in scatola', quantity: 1, unit: 'piece', container: 'box' },
			{
				name: 'Polpa di pomodoro',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['polpa', 'pomodori a pezzetti'],
			},
			{ name: 'Pomodori pelati', quantity: 1, unit: 'piece', container: 'box', aliases: ['pelati'] },
			{
				name: 'Sardine',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['sardine sott’olio', 'sardine in scatola'],
			},
			{
				name: 'Sgombro in scatola',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['sgombro', 'filetti di sgombro'],
			},
			{
				name: 'Tonno',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['tonno sott’olio', 'tonno in scatola', 'tonno al naturale', 'scatolette di tonno'],
			},
		],
		names: {
			dry: `
				alici sott’olio
				bisque di astice
				carciofi sott’olio
				ceci cotti
				cipolline in agrodolce
				cipolline sott’aceto
				corned beef
				cuori di palma
				doppio concentrato di pomodoro
				fagioli borlotti in scatola
				fagioli cannellini in scatola
				fagioli in scatola
				fagioli rossi in scatola
				fegato di merluzzo
				filetti di alici
				germogli di bambù
				lenticchie cotte
				melanzane sott’olio
				passata rustica
				peperoni sott’olio
				pomodori a cubetti
				tonno all’olio d’oliva
				zucchine sott’olio
				zuppa di legumi in lattina
			`,
		},
		examples: {
			dry: `
				1 litro di passata
				As do Mar
				Bonduelle mais
				Bonduelle piselli
				Callipo tonno
				carc. sott’olio
				ceci al pomodoro
				ceci al rosmarino
				Cirio
				Cirio passata
				Cirio pelati
				fagioli al pomodoro
				filetto di sgombro al pepe
				funghi trifolati in scatola
				lattina da 400 g di tonno
				lenticchie al pomodoro
				mais al burro
				mais e fagioli
				Mareblu
				melanzane grigliate sott’olio
				Montana carne
				Mutti passata
				Mutti pelati
				Mutti polpa
				Nostromo
				passata di pomodorini
				passata di pomodoro al basilico
				peperoni grigliati sott’olio
				polpa di pomodoro al basilico
				pom. pelati
				pomod. a cubetti
				pomod. pelati
				pomodori pelati al basilico
				Rio Mare
				Rio Mare tonno
				sardine al limone
				sardine al pomodoro
				sardine all’olio di oliva
				scatola di tonno da 160 g
				scatoletta di tonno
				sgombro al pomodoro
				tonno al limone
				tonno al pomodoro
				tonno ol. d’oliva
				tubetto di concentrato di pomodoro
				un barattolo di fagioli
				una lattina di fagioli
				una scatola di tonno
				Valfrutta legumi
				zucchine grigliate sott’olio
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Aceto balsamico', quantity: 250, unit: 'mL', container: 'bottle', aliases: ['balsamico'] },
			{ name: 'Aceto di mele', quantity: 500, unit: 'mL', container: 'bottle' },
			{
				name: 'Aceto di vino',
				quantity: 1000,
				unit: 'mL',
				container: 'bottle',
				aliases: ['aceto', 'aceto bianco', 'aceto rosso'],
			},
			{ name: 'Aglio in polvere', quantity: 50, unit: 'g', container: 'jar' },
			{ name: 'Alloro', quantity: 1, unit: 'piece', container: 'packet', aliases: ['foglie di alloro', 'lauro'] },
			{ name: 'Basilico', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Bicarbonato', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Cannella', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Capperi', quantity: 100, unit: 'g', container: 'jar', aliases: ['cappero'] },
			{ name: 'Cetriolini', quantity: 300, unit: 'g', container: 'jar', aliases: ['cetriolini sottaceto'] },
			{ name: 'Chiodi di garofano', quantity: 20, unit: 'g', container: 'jar', aliases: ['garofano'] },
			{ name: 'Coriandolo', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Cumino', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Curcuma', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Curry', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Dado', quantity: 10, unit: 'piece', aliases: ['dadi', 'brodo', 'dado vegetale', 'dado Knorr'] },
			{ name: 'Erba cipollina', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Giardiniera', quantity: 300, unit: 'g', container: 'jar', aliases: ['sottaceti'] },
			{ name: 'Ketchup', quantity: 450, unit: 'g', container: 'bottle' },
			{ name: 'Maionese', quantity: 450, unit: 'g', container: 'jar', aliases: ['mayo'] },
			{ name: 'Menta', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Noce moscata', quantity: 30, unit: 'g', container: 'jar' },
			{
				name: 'Olio di semi',
				quantity: 1000,
				unit: 'mL',
				container: 'bottle',
				aliases: ['olio di semi di girasole', 'olio di girasole', 'olio di arachide'],
			},
			{ name: 'Olio di sesamo', quantity: 250, unit: 'mL', container: 'bottle' },
			{
				name: 'Olio extravergine d’oliva',
				quantity: 1000,
				unit: 'mL',
				container: 'bottle',
				aliases: ['olio d’oliva', 'olio', 'olio evo', 'extravergine'],
			},
			{ name: 'Origano', quantity: 20, unit: 'g', container: 'jar' },
			{
				name: 'Pangrattato',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				aliases: ['pane grattugiato', 'pan grattato'],
			},
			{ name: 'Paprika', quantity: 40, unit: 'g', container: 'jar', aliases: ['paprica'] },
			{ name: 'Pepe nero', quantity: 50, unit: 'g', container: 'jar', aliases: ['pepe'] },
			{ name: 'Peperoncino', quantity: 20, unit: 'g', container: 'jar', aliases: ['peperoncini'] },
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar', aliases: ['pesto alla genovese'] },
			{ name: 'Pomodori secchi', quantity: 280, unit: 'g', container: 'jar', aliases: ['pomodori secchi sott’olio'] },
			{ name: 'Prezzemolo', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Ragù pronto', quantity: 180, unit: 'g', container: 'jar', aliases: ['ragù', 'sugo alla bolognese'] },
			{ name: 'Rosmarino', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Sale fino', quantity: 1000, unit: 'g', container: 'packet', aliases: ['sale'] },
			{ name: 'Sale grosso', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Salsa barbecue', quantity: 250, unit: 'g', container: 'bottle', aliases: ['bbq'] },
			{ name: 'Salsa di soia', quantity: 150, unit: 'mL', container: 'bottle', aliases: ['soia'] },
			{ name: 'Salsa piccante', quantity: 60, unit: 'mL', container: 'bottle', aliases: ['tabasco'] },
			{ name: 'Salvia', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Senape', quantity: 200, unit: 'g', container: 'jar' },
			{
				name: 'Sugo pronto',
				quantity: 400,
				unit: 'g',
				container: 'jar',
				aliases: ['sugo', 'sugo al pomodoro', 'sugo al basilico'],
			},
			{ name: 'Tahina', quantity: 300, unit: 'g', container: 'jar', aliases: ['tahin', 'crema di sesamo'] },
			{ name: 'Timo', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Zafferano', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bustine di zafferano'] },
			{ name: 'Zenzero', quantity: 1, unit: 'piece', state: 'fresh', aliases: ['radice di zenzero'] },
		],
		names: {
			fresh: `
				aneto
				basilico fresco
				coriandolo fresco
				kimchi
				maionese light
				menta fresca
				origano fresco
				pesto di rucola
				pesto rosso
				prezzemolo fresco
				salsa aioli
				salsa rosa
				salsa tartara
				salsa verde
				zenzero fresco
			`,
			frozen: `
				basilico surgelato
				erba cipollina surgelata
				prezzemolo surgelato
			`,
			dry: `
				aceto balsamico di Modena
				aceto di riso
				aceto di vino bianco
				aceto di vino rosso
				anice stellato
				bacche di ginepro
				besciamella
				brodo di carne
				brodo di pollo
				brodo vegetale
				cannella in polvere
				capperi sotto sale
				cardamomo
				chili in polvere
				cinque spezie
				cipolla in polvere
				cipolle fritte croccanti
				colatura di alici
				cumino in polvere
				curry in polvere
				dado da brodo
				erbe di Provenza
				garam masala
				harissa
				lievito alimentare in scaglie
				limoni sotto sale
				maggiorana
				miso
				mix di spezie
				mostarda
				mostarda di fichi
				olio al peperoncino
				olio di cocco
				olio di mais
				olio di oliva
				olio di semi di arachidi
				olio di vinacciolo
				olio extravergine di oliva
				origano secco
				paprika affumicata
				paprika dolce
				pepe bianco
				pepe in grani
				pepe nero macinato
				pepe rosa
				peperoncino in polvere
				peperoncino secco
				ragù in barattolo
				ras el hanout
				rosmarino secco
				sale affumicato
				sale integrale
				sale marino
				sale rosa dell’Himalaya
				salsa al formaggio
				salsa di pesce
				salsa di pomodoro
				salsa hoisin
				salsa olandese
				salsa teriyaki
				salsa Worcestershire
				salvia secca
				semi di coriandolo
				semi di finocchio
				semi di senape
				senape di Digione
				senape dolce
				sommacco
				sriracha
				sugo all’arrabbiata
				sugo in barattolo
				sumac
				timo secco
				wasabi
				zaatar
				zenzero in polvere
			`,
		},
		examples: {
			fresh: `
				basilicoo
				Calvè
				Hellmann’s
				mazzetto di menta
				mazzetto di prezzemolo
				mix di erbe fresche
				pesto alla genovesse
				pesto di noci
				pesto di olive
				pesto di piselli
				pesto di pistacchi
				pesto di zucchine
				prezzemolo fresco tritato
				rosmarinno
				salsa al gorgonzola
				salsa al peperone
				salsa al pesto
				salsa di peperoni
				un ciuffo di prezzemolo
				un mazzo di basilico
			`,
			dry: `
				aceto al basilico
				aceto alle erbe
				aceto aromatizzato alla frutta
				acetto balsamico
				Barilla pesto
				Bertolli
				bicarbonatto
				bottiglia d’olio
				brod. vegetale
				brodo di gallina
				brodo di manzo
				brodo di pollo granulare
				bustina di zafferano
				Calvé
				Cannamela
				cannella in poolvere
				crema al tartufo
				crema di basilico
				crema di peperoni
				crema di pomodori secchi
				crema di tartufo
				dado per brodo
				erbe per carne
				Farchioni
				Gemma di Mare
				glassa di aceto
				Heinz ketchup
				Kikkoman
				Knorr dado
				Kraft maionese
				Lea & Perrins
				Maggi
				Maille
				mix di spezie per carne
				mix per brodo
				Monari Federzoni
				Monini
				olio al basilico
				olio al tartufo
				olio all’aglio
				olio di lino
				olio extra vergine
				origno
				pang.
				pasta d’acciughe
				pasta di acciughe
				pasta di curry
				pasta di miso
				pasta di peperoncino
				pepe al limone
				pepe di cayenna
				pepe e peperoncino
				pepe nero in polvere
				peperocino
				Ponti aceto
				Saclà
				sale al rosmarino
				sale al tartufo
				sale all’aglio
				sale alle erbe
				sale aromatico
				sale e pepe
				sale grosso marinno
				salsa d soia
				salsa tonnata
				salsa Worcester
				Sriracha Huy Fong
				Star dado
				succo di limone
				tartufata
				Tigullio pesto
				tubetto di pasta d’acciughe
				Viandox
				zenzero in pezzi
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Ananas sciroppato', quantity: 1, unit: 'piece', container: 'box', aliases: ['ananas in scatola'] },
			{
				name: 'Biscotti',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['biscotto', 'frollini', 'savoiardi'],
			},
			{ name: 'Burro di arachidi', quantity: 350, unit: 'g', container: 'jar' },
			{ name: 'Caramelle', quantity: 200, unit: 'g', container: 'packet', aliases: ['caramella'] },
			{
				name: 'Cereali',
				quantity: 375,
				unit: 'g',
				container: 'packet',
				aliases: ['cereali per la colazione', 'corn flakes', 'muesli', 'granola'],
			},
			{ name: 'Cioccolato al latte', quantity: 100, unit: 'g' },
			{ name: 'Cioccolato fondente', quantity: 100, unit: 'g', aliases: ['cioccolato', 'cioccolata', 'fondente'] },
			{
				name: 'Crema di nocciole',
				quantity: 400,
				unit: 'g',
				container: 'jar',
				aliases: ['nutella', 'crema spalmabile'],
			},
			{ name: 'Gelato', quantity: 500, unit: 'g', state: 'frozen', aliases: ['gelati'] },
			{ name: 'Gocce di cioccolato', quantity: 125, unit: 'g', container: 'packet' },
			{
				name: 'Marmellata',
				quantity: 340,
				unit: 'g',
				container: 'jar',
				aliases: ['confettura', 'marmellata di albicocche', 'marmellata di fragole'],
			},
			{ name: 'Merendine', quantity: 6, unit: 'piece', aliases: ['merendina'] },
			{ name: 'Miele', quantity: 400, unit: 'g', container: 'jar' },
			{ name: 'Pesche sciroppate', quantity: 1, unit: 'piece', container: 'box' },
		],
		names: {
			fresh: `
				babà
				bignè
				cassata
				ciambella
				crostata
				crostata di marmellata
				millefoglie
				pan di spagna
				profiteroles
				torta
				torta al cioccolato
				torta di mele
			`,
			frozen: `
				gelato al cioccolato
				gelato al pistacchio
				gelato alla crema
				gelato alla fragola
				gelato alla nocciola
				gelato alla vaniglia
				ghiaccioli
				mochi gelato
				sorbetto
				sorbetto al limone
			`,
			dry: `
				albicocche sciroppate
				amaretti
				baci di dama
				baklava
				barretta di cioccolato
				barrette ai cereali
				biscotti ai cereali
				biscotti al burro
				biscotti al cioccolato
				biscotti al limone
				biscotti con gocce di cioccolato
				biscotti frollini
				biscotti integrali
				biscotti per la colazione
				biscotti secchi
				burro di mandorle
				calendario dell’avvento
				canditi
				cantucci
				caramelle alla menta
				caramelle gommose
				cedro candito
				cereali al cioccolato
				cialde per gelato
				cioccolatini
				cioccolato al caramello
				cioccolato alla nocciola
				cioccolato bianco
				cioccolato extra fondente
				cocktail di frutta
				colomba pasquale
				confetti
				confettura di albicocche
				confettura di fragole
				coni gelato
				crema di pistacchio
				crema spalmabile al cacao
				croccante
				fiocchi di riso soffiati
				frutta candita
				frutta sciroppata
				gomme da masticare
				halva
				liquirizia
				lokum
				marmellata di arance
				marmellata di ciliegie
				marmellata di frutti di bosco
				marmellata di mirtilli
				marmellata light
				marron glacé
				marshmallow
				marzapane
				miele di acacia
				miele di castagno
				miele di millefiori
				miele di tiglio
				pandoro
				panettone
				pasta di mandorle
				pere sciroppate
				plumcake
				pralinato
				ricciarelli
				riso soffiato
				sciroppo d’acero
				sciroppo d’agave
				sciroppo di agave
				torrone
			`,
		},
		examples: {
			fresh: `
				baba al rum
				bomboloni
				bomboloni alla crema
				brownie al cioccolato
				brownies
				cannoli siciliani
				cassata siciliana
				castagnaccio
				cheesecake
				cheesecake ai frutti di bosco
				ciambellone
				ciambellone al limone
				ciambellone allo yogurt
				crepes
				crostata alla nutella
				crostata alle albicocche
				crostata di frutti di bosco
				crostata di ricotta
				cupcake
				frittelle di mele
				graffe
				muffin ai mirtilli
				muffin al cioccolato
				pan di spagna al cioccolato
				pan di spagna al limone
				pancake
				pancake al cioccolato
				pizza dolce
				sbriciolata alla frutta
				sbriciolata di mele
				sfogliatella
				strudel di mele
				torta ai frutti di bosco
				torta al cioccolato e nocciole
				torta al limone
				torta all’arancia
				torta alle carote
				torta alle fragole
				torta allo yogurt
				torta caprese
				torta della nonna
				torta di carote
				torta di castagne
				torta di mele e cannella
				torta di pere
				torta di ricotta
				torta di riso
				torta di zucca
				torta paradiso
				tortine al cioccolato
				zeppole
				zuppa inglese
			`,
			frozen: `
				Algida
				Ben & Jerry’s
				Calippo
				gelato al limone
				granita al caffè
				granita al limone
				Häagen-Dazs
				Magnum
				Sammontana
				semifreddo
				semifreddo al caffè
				semifreddo al limone
				sfogliatelle surgelate
				tortine surgelate
			`,
			dry: `
				Abbracci
				After Eight
				Baci Perugina
				Baiocchi
				Balocco
				Bauli
				Belvita
				biscotti ai fiocchi d’avena
				biscotti al burro di arachidi
				biscotti al caffè
				biscotti di pasta frolla
				Bounty
				Brooklyn gomme
				Buondì
				burro d’archidi
				burro di arachide
				caramelle al limone
				caramelle al mentolo
				caramelle al miele
				Celebrations
				Cheerios
				Chocapic
				Chupa Chups
				cioccolato al lampone
				cioccolato al peperoncino
				cioccolato all’arancia
				cioccolato alla menta
				cioccolato fondete
				cioccolatto fondente
				Coco Pops
				cookies
				cookies al cioccolato
				cookies alle gocce di cioccolato
				Côte d’Or
				crema al cioccolato
				crema di cioccolato bianco
				crostatine
				Digestive
				Ferrero Rocher
				Fiesta
				Frosties
				Fruittella
				Galbusera
				Gianduiotti
				gocce di cioccolato bianco
				Gocciole
				Goleador
				Golia
				Haribo
				Hollywood chewing-gum
				Kellogg’s
				Kinder
				Kinder Brioss
				Kinder Bueno
				Kinder Cioccolato
				Kinder Delice
				Kinder Maxi
				Kinder Surprise
				KitKat
				Knoppers
				Lindor
				Lindt
				Loacker
				Lotus Speculoos
				M&M’s
				Macine
				Maltesers
				Mars
				Mentos
				Merci
				Milka
				Milky Way
				Mon Chéri
				Morositas
				Motta
				Mulino Bianco
				Nature Valley
				Novi cioccolato
				Oreo
				Pan di Stelle
				panforte
				Perugina
				Plasmon biscotti
				plumcake al cioccolato
				plumcake al limone
				plumcake allo yogurt
				Pocket Coffee
				Quality Street
				Raffaello
				Ricola
				Rigoni di Asiago
				Ringo
				Ritter Sport
				Rossana
				Saiwa
				Santa Rosa confettura
				Skittles
				Smarties
				Snickers
				sorprese di cioccolato
				Special K
				Tegolino
				Tic Tac
				Toblerone
				Togo
				Twix
				un cucchiaio di miele
				uova di Pasqua
				Vigorsol
				Vivident
				wafer
				Werther’s Original
				zenzero candito
				Zuegg
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Anacardi', quantity: 150, unit: 'g', container: 'packet', aliases: ['anacardo'] },
			{ name: 'Arachidi', quantity: 200, unit: 'g', container: 'packet', aliases: ['noccioline'] },
			{ name: 'Cracker', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh', aliases: ['crema di ceci'] },
			{ name: 'Mandorle', quantity: 200, unit: 'g', container: 'packet', aliases: ['mandorla'] },
			{ name: 'Nocciole', quantity: 200, unit: 'g', container: 'packet', aliases: ['nocciola'] },
			{ name: 'Noci', quantity: 200, unit: 'g', container: 'packet', aliases: ['noce', 'gherigli di noci'] },
			{ name: 'Olive nere', quantity: 300, unit: 'g', container: 'jar', aliases: ['olive taggiasche'] },
			{ name: 'Olive verdi', quantity: 300, unit: 'g', container: 'jar', aliases: ['olive', 'oliva'] },
			{ name: 'Patatine', quantity: 1, unit: 'piece', container: 'packet', aliases: ['patatine in busta', 'chips'] },
			{ name: 'Pinoli', quantity: 50, unit: 'g', container: 'packet', aliases: ['pinolo'] },
			{ name: 'Pistacchi', quantity: 150, unit: 'g', container: 'packet', aliases: ['pistacchio'] },
			{ name: 'Popcorn', quantity: 250, unit: 'g', container: 'packet', aliases: ['mais per popcorn'] },
			{ name: 'Taralli', quantity: 1, unit: 'piece', container: 'packet', aliases: ['tarallini', 'tarallucci'] },
		],
		names: {
			fresh: `
				guacamole
				tzatziki
			`,
			dry: `
				arachidi salate
				arachidi tostate
				carne secca
				chips di banana
				cracker di riso
				cracker salati
				crackers integrali
				frutta secca mista
				mandorle pelate
				nachos
				nocciole sgusciate
				nocciole tostate
				noci del Brasile
				noci di macadamia
				noci macadamia
				noci pecan
				noci sgusciate
				nuvole di drago
				olive denocciolate
				olive in salamoia
				patatine al gusto di paprika
				patatine croccanti
				patatine fritte in busta
				pistacchi salati
				pistacchi sgusciati
				popcorn al microonde
				pretzel
				salatini
				semi di chia
				semi di girasole
				semi di lino
				semi di papavero
				semi di sesamo
				semi di zucca
				tortilla chips
			`,
		},
		examples: {
			dry: `
				3D Bugles
				Amica Chips
				bruschettine
				Cheetos
				chips di aglio
				chips di cipolla
				Cipster
				Crik Crok
				Doritos
				Fonzies
				Gran Pavesi
				Lay’s
				mandorle salate
				mandorle sgusciate
				mix aperitivo
				mix di semi
				nocciolle
				oliv. verdi
				olive al limone
				olive al peperoncino
				olive farcite
				patatine all’aglio
				Pavesi cracker
				pistacci
				pistachi
				pop corn
				Pringles
				Ritz
				San Carlo patatine
				schiacciatine
				Tuc
				Tyrrells
				Wacko’s
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Acqua frizzante', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['acqua gassata'] },
			{ name: 'Acqua naturale', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['acqua'] },
			{ name: 'Aperitivo', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['aperol', 'campari', 'spritz'] },
			{ name: 'Aranciata', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['fanta'] },
			{ name: 'Birra', quantity: 3, unit: 'piece', container: 'bottle', aliases: ['birre'] },
			{
				name: 'Caffè in capsule',
				quantity: 10,
				unit: 'piece',
				aliases: ['capsule di caffè', 'cialde', 'cialde di caffè'],
			},
			{ name: 'Caffè in grani', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Caffè macinato', quantity: 250, unit: 'g', container: 'packet', aliases: ['caffè', 'caffè per moka'] },
			{ name: 'Caffè solubile', quantity: 100, unit: 'g', container: 'jar' },
			{ name: 'Camomilla', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Cola', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['coca-cola', 'coca', 'pepsi'] },
			{ name: 'Prosecco', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['spumante'] },
			{ name: 'Succo d’arancia', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['spremuta d’arancia'] },
			{
				name: 'Succo di frutta',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				aliases: ['succo', 'succhi di frutta', 'succo di pera', 'succo alla pesca'],
			},
			{ name: 'Succo di mela', quantity: 1000, unit: 'mL', container: 'carton' },
			{
				name: 'Tè',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['tè nero', 'bustine di tè', 'tè verde', 'the'],
			},
			{ name: 'Tè freddo', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['estathé', 'thè freddo'] },
			{ name: 'Tisana', quantity: 1, unit: 'piece', container: 'packet', aliases: ['tisane', 'infuso'] },
			{ name: 'Vino bianco', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Vino rosso', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['vino'] },
		],
		names: {
			fresh: `
				frullato
				smoothie
			`,
			dry: `
				acqua di cocco
				acqua minerale
				acqua oligominerale
				acqua tonica
				amaro
				aranciata amara
				armagnac
				bevanda isotonica
				birra analcolica
				birra chiara
				birra scura
				cacao zuccherato
				caffè decaffeinato
				cava
				chinotto
				cioccolato in polvere
				energy drink
				gazzosa
				gin
				ginger beer
				grappa
				idromele
				karkadè
				kombucha
				lambrusco
				limonata
				limoncello
				liquore al caffè
				mojito
				nettare di albicocca
				nettare di pesca
				orzata
				orzo solubile
				piña colada
				rooibos
				rum
				sake
				sangria
				sciroppo di fragola
				sciroppo di limone
				sciroppo di menta
				sciroppo di orzata
				Sprite
				succo di ananas
				succo di pesca
				succo di pomodoro
				succo multifrutta
				tè alla menta
				tè matcha
				tequila
				vermouth
				vino rosé
				vodka
				whisky
			`,
		},
		examples: {
			fresh: `
				frullato ai frutti di bosco
				frullato di frutta
				smoothie ai frutti di bosco
			`,
			dry: `
				1 litro di succo d’arancia
				7Up
				Absolut
				Amaretto
				amaro al limone
				Averna
				Bacardi
				Baileys
				Ballantine’s
				Barbera
				Bombay Sapphire
				Borbone caffè
				bottiglia da 1,5 litri d’acqua
				bottiglia di succo
				Budweiser
				Cabernet Sauvignon
				cafe in grani
				cafè macinato
				caff. macinato
				caffè al ginseng
				caffè macin.
				cappuccino in polvere
				cappucino
				Capri-Sun
				Captain Morgan
				capuccino
				Carlsberg
				cedrata
				Chardonnay
				Chianti
				Chinò
				cialde caffè
				Coca Zero
				Coca-Cola Light
				Cointreau
				Corona
				Crodino
				Cynar
				Derby succhi
				Desperados
				Disaronno
				Dolce Gusto
				Evian
				Falanghina
				Fernet Branca
				Ferrarelle
				Franciacorta
				Fuze Tea
				gassosa
				Gatorade
				Get 27
				Gewurztraminer
				Gordon’s
				Grand Marnier
				Greco di Tufo
				Guinness
				Havana Club
				Heineken
				Ichnusa
				Illy
				infuso al limone
				Innocent
				Jack Daniel’s
				Jägermeister
				Johnnie Walker
				Kimbo
				Kronenbourg
				Kusmi Tea
				lattina di birra
				lattina di coca cola
				Lavazza
				Leffe
				Lete
				Levissima
				Lipton
				Lipton Ice Tea
				liquore al limone
				Lucano
				Lurisia
				Malibu
				Martini
				Menabrea
				Merlot
				miscela di tè
				Mogu Mogu
				Monster Energy
				Montenegro amaro
				Montepulciano
				Moretti
				Moscato d’Asti
				Nastro Azzurro
				Nero d’Avola
				Nescafé
				Nespresso
				Nesquik
				Nestea
				nettare di pera
				Orzo Bimbo
				Ovomaltine
				Passoã
				Pepsi Max
				Peroni
				Perrier
				Pinot grigio
				Pinot noir
				Porto
				Powerade
				Primitivo
				Ramune
				Red Bull
				Riesling
				Rioja
				Rocchetta
				sambuca
				San Benedetto
				San Pellegrino
				Sanbittèr
				Sanpellegrino
				Sant’Anna
				Santal
				Sauvignon
				Schweppes
				sciroppo d’orzata
				Segafredo
				Senseo
				Skipper
				Smirnoff
				Starbucks
				Stella Artois
				Strega
				succo di arancia rossa
				succo di frutta al mango
				Syrah
				Tassimo
				tè al gelsomino
				tè alla pesca
				tè nero al limone
				the al limone
				tisana al finocchio
				tisana alla camomilla
				tisana allo zenzero
				Trebbiano
				Tropicana
				Twinings
				Uliveto
				una bottiglia d’acqua
				una tazzina di caffè
				Valfrutta succhi
				Vecchia Romagna
				Vergnano
				Vermentino
				Vittel
				Volvic
				Yoga succhi
			`,
		},
	},
	household: {
		usual: [
			{
				name: 'Carta da cucina',
				quantity: 1,
				unit: 'piece',
				container: 'roll',
				aliases: ['scottex', 'rotoloni', 'carta assorbente', 'carta casa'],
			},
			{ name: 'Carta forno', quantity: 1, unit: 'piece', container: 'roll', aliases: ['carta da forno'] },
			{ name: 'Carta igienica', quantity: 1, unit: 'piece', container: 'roll' },
			{
				name: 'Carta stagnola',
				quantity: 1,
				unit: 'piece',
				container: 'roll',
				aliases: ['alluminio', 'carta alluminio', 'domopak'],
			},
			{ name: 'Dentifricio', quantity: 1, unit: 'piece' },
			{
				name: 'Detersivo per lavatrice',
				quantity: 1,
				unit: 'piece',
				container: 'bottle',
				aliases: ['detersivo lavatrice', 'detersivo bucato'],
			},
			{
				name: 'Detersivo per piatti',
				quantity: 1,
				unit: 'piece',
				container: 'bottle',
				aliases: ['detersivo piatti', 'svelto'],
			},
			{ name: 'Fazzoletti di carta', quantity: 1, unit: 'piece', container: 'packet', aliases: ['fazzoletti'] },
			{
				name: 'Pastiglie per lavastoviglie',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['pastiglie lavastoviglie', 'tabs lavastoviglie'],
			},
			{ name: 'Pellicola trasparente', quantity: 1, unit: 'piece', container: 'roll', aliases: ['pellicola'] },
			{
				name: 'Sacchi della spazzatura',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['sacchetti della spazzatura', 'sacchi immondizia'],
			},
			{ name: 'Sapone', quantity: 1, unit: 'piece', aliases: ['sapone per le mani', 'saponetta'] },
			{ name: 'Spugne', quantity: 1, unit: 'piece', container: 'packet', aliases: ['spugna', 'spugnette'] },
			{ name: 'Tovaglioli di carta', quantity: 1, unit: 'piece', container: 'packet', aliases: ['tovaglioli'] },
		],
		names: {
			dry: `
				accendifuoco
				accendini
				albero di Natale
				ammorbidente
				anticalcare
				antizanzare
				asciugamani
				aspirina
				assorbenti
				assorbenti interni
				assorbenti per incontinenza
				auricolari
				autoabbronzante
				bagnoschiuma
				balsamo
				batterie
				biancheria da letto
				biancheria intima
				biberon
				bicchieri di plastica
				bigiotteria
				bloc-notes
				bocconcini per cani
				borotalco
				borsa dell’acqua calda
				brillantante
				burro di cacao per labbra
				buste da lettera
				calcolatrice
				calze
				calzini
				candeggina
				candele
				cannucce
				carbonella
				caricabatterie
				carta asciugatutto
				carta da regalo
				carta per stampante
				cartuccia per stampante
				cera per pavimenti
				cerotti
				cerotti per vesciche
				chiavetta USB
				cibo per cani
				cibo per gatti
				ciuccio
				colla
				collant
				collare antipulci
				colliri
				collutorio
				concime
				coppetta mestruale
				coppette assorbilatte
				cotton fioc
				crema depilatoria
				crema idratante
				crema mani
				crema per pannolino
				crocchette per cani
				crocchette per gatti
				cuscino
				decongelante
				deodorante
				deodorante per ambienti
				deodorante spray
				detergente multiuso
				detergente per il bagno
				detergente per wc
				detersivo lavastoviglie
				detersivo per pavimenti
				detersivo per vetri
				diserbante
				disincrostante
				elastici per capelli
				esca per topi
				etilometro
				eyeliner
				fard
				fertilizzante
				fiammiferi
				fieno
				filo interdentale
				filtri per caffè
				fiori
				forbici
				francobolli
				gel doccia
				gel per capelli
				giocattolo
				gocce nasali
				grucce
				guanti in lattice
				guanti monouso
				guinzaglio
				ibuprofene
				insetticida
				integratori alimentari
				lampadine
				legna da ardere
				lenti a contatto
				lettiera per gatti
				lima per unghie
				liquido per lenti a contatto
				luci di Natale
				lucido da scarpe
				lucido per mobili
				maglietta
				magnesio in compresse
				mangime per pesci
				mascara
				matite
				mazzo di fiori
				mollette per il bucato
				naftalina
				nastro adesivo
				occhiali da sole
				oli essenziali
				olio motore
				olio per massaggi
				ombrello
				ombretto
				padella
				palloncini
				panno microfibra
				pannolini
				paracetamolo
				pellet
				penne a sfera
				percarbonato
				piatti di plastica
				pile
				pinzette
				piumone
				posate di plastica
				preservativi
				profumo
				prolunga elettrica
				pulisci forno
				quaderno
				rossetto
				rotolo di carta assorbente
				sacchetti igienici per cani
				sacchetti per alimenti
				sacchetti per il congelatore
				sacchetti per la spazzatura
				sacchi per la spazzatura
				sale per lavastoviglie
				salviette detergenti
				salviette umidificate
				sapone di Marsiglia
				sapone liquido
				scheda di memoria
				sciroppo per la tosse
				scopa
				secchio
				semi di pomodoro
				semi per prato
				sgrassatore
				shampoo
				shampoo antipidocchi
				sigarette
				silicone sigillante
				smacchiatore
				smalto per unghie
				snack per cani
				solvente per unghie
				spago da cucina
				spazzolino da denti
				spazzolone
				stracci
				strofinacci
				stuzzicadenti
				tappetino da bagno
				tasselli
				tergicristalli
				termometro
				terriccio
				test di gravidanza
				trappole per topi
				trucchi
				vaschette per alimenti
				vitamine
				viti
			`,
		},
		examples: {
			dry: `
				accappatoio
				Ace
				Ace candeggina
				Air Wick
				Ambi Pur
				Anitra WC
				asse da stiro
				Autan
				Avène
				Axe
				AZ dentifricio
				baby monitor
				Badedas
				bambola
				Barbie
				bavaglini
				Baygon
				Bepanthen
				berretto
				bianchetto
				Bic
				bicchieri
				Bio Presto
				bollitore
				Borotalco Roberts
				borraccia
				boxer
				Breeze
				brillantante lavastoviglie
				brita
				Calgon
				camicia
				cappotto
				Carmex
				carta regalo prepagata
				carte da gioco
				casseruola
				CeraVe
				Cerotti Hansaplast
				Cesar
				cesoie
				cesto della biancheria
				Chanteclair
				Chicco
				chiodi
				Cif
				ciotola per cani
				Clear shampoo
				Coccoina
				Coccolino
				Colgate
				coltelli
				contenitori per alimenti
				coperta
				copripiumino
				cornice
				costume da bagno
				cucitrice
				Cuki
				cuscino decorativo
				Dash
				Dash detersivo
				deumidificatore
				Dixan
				dopobarba
				Duracell
				Elmex
				Elseve
				Energizer
				etichette
				Eucerin
				evidenziatori
				federa
				Felce Azzurra
				felpa
				ferro da stiro
				Finish
				Fissan
				Friskies
				frullatore
				ganci adesivi
				Garnier
				gerani
				giacca
				ginocchiera
				gioco da tavolo
				gomma da cancellare
				gonna
				Gourmet gatto
				graffette
				grembiule
				guanti
				Head & Shoulders
				Hot Wheels
				Huggies
				incenso
				Infasil
				insalatiera
				iPhone
				jeans
				kit da cucito
				L’Oréal
				La Roche-Posay
				lacca
				lacci
				leggings
				Lego
				Lenor
				lenzuola
				libro
				libro da colorare
				Lines
				Linidor
				Listerine
				Listerine collutorio
				lubrificante
				maglione
				martello
				maschera capelli
				maschera viso
				Mastro Lindo
				materasso
				Maybelline
				Mentadent
				misuratore di pressione
				Moment
				Mr. Muscle
				Mr. Proper
				mutande
				Nana
				Napisan
				nastro carta
				nastro per regali
				Nelsen
				Neutro Roberts
				Nuvenia
				occhiali da lettura
				Omino Bianco
				Oral-B
				orologio
				osso per cani
				paletta
				Pampers
				pantaloni
				Pantene
				pantofole
				Parodontax
				Pasta del Capitano
				pasta modellabile
				Pattex
				pattumiera
				peluche
				pennarelli
				pennello
				pentola
				pettine
				Philips Hue
				pianta da appartamento
				piatti
				pigiama
				plaid
				Playmobil
				portafoglio
				portapillole
				posacenere
				posate
				post-it
				Pril
				Pritt
				prolunga
				Purina
				puzzle
				raccoglitore
				Raid
				reggiseno
				Regina carta
				Rexona
				righello
				rivista
				rose
				Royal Canin
				Sanex
				scala
				Scala detersivo
				scarpe
				sciarpa
				scolapasta
				scotch
				scrub
				Sensodyne
				shampoo secco
				Sheba
				siero viso
				Signal
				Skip
				Smac
				Sole detersivo
				solette
				spazzola per capelli
				specchio
				Spontex
				Spuma di Sciampagna
				Stabilo
				stella di Natale
				stendino
				stucco
				stufetta
				Sunsilk
				sveglia
				Swiffer
				tachipirina
				tagliere
				tazze
				temperamatite
				Tempo fazzoletti
				tende
				Tenderly
				Timotei
				tiragraffi
				tonico viso
				torcia
				tortiera
				tostapane
				tovaglia
				tovaglietta
				trapano
				tubo da giardino
				tupperware
				unghie finte
				valigia
				Vape
				Varta
				Veet
				ventilatore
				Vernel
				vernice
				vestito
				Viakal
				vibratore
				Vichy
				Vidal bagnoschiuma
				Vileda
				Vivin C
				WC Net
				WD-40
				Whiskas
				Wilkinson
				zaino
				Ziploc
			`,
		},
	},
};
