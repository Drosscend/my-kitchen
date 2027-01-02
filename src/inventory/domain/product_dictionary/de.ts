import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const germanProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Aubergine', quantity: 1, unit: 'piece', aliases: ['Auberginen', 'Melanzani'] },
			{ name: 'Avocados', quantity: 2, unit: 'piece' },
			{ name: 'Blumenkohl', quantity: 1, unit: 'piece', aliases: ['Karfiol'] },
			{ name: 'Brokkoli', quantity: 500, unit: 'g', aliases: ['Broccoli'] },
			{ name: 'Champignons', quantity: 400, unit: 'g', aliases: ['Pilze'] },
			{ name: 'Eisbergsalat', quantity: 1, unit: 'piece' },
			{ name: 'Feldsalat', quantity: 150, unit: 'g', aliases: ['Rapunzel', 'Vogerlsalat'] },
			{ name: 'Frühlingszwiebeln', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Lauchzwiebeln'] },
			{ name: 'Grüne Bohnen', quantity: 500, unit: 'g', aliases: ['Bohnen', 'Buschbohnen'] },
			{ name: 'Gurke', quantity: 1, unit: 'piece', aliases: ['Gurken', 'Salatgurke'] },
			{ name: 'Hokkaidokürbis', quantity: 1, unit: 'piece', aliases: ['Kürbis', 'Hokkaido'] },
			{ name: 'Ingwer', quantity: 1, unit: 'piece' },
			{
				name: 'Karotten',
				quantity: 1000,
				unit: 'g',
				aliases: ['Möhren', 'Möhre', 'Karotte', 'Mohrrüben', 'Gelbe Rüben'],
			},
			{ name: 'Kartoffeln', quantity: 2500, unit: 'g', aliases: ['Kartoffel', 'Erdäpfel'] },
			{ name: 'Kirschtomaten', quantity: 250, unit: 'g', aliases: ['Cherrytomaten', 'Cocktailtomaten'] },
			{ name: 'Knoblauch', quantity: 1, unit: 'piece', aliases: ['Knoblauchknolle'] },
			{ name: 'Kohlrabi', quantity: 1, unit: 'piece' },
			{ name: 'Lauch', quantity: 2, unit: 'piece', aliases: ['Porree'] },
			{ name: 'Paprika', quantity: 3, unit: 'piece', aliases: ['Paprikaschoten', 'rote Paprika'] },
			{ name: 'Radieschen', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Rote Bete', quantity: 500, unit: 'g', aliases: ['Rote Beete', 'Rote Rüben'] },
			{ name: 'Rote Zwiebeln', quantity: 500, unit: 'g', aliases: ['Rote Zwiebel'] },
			{ name: 'Rotkohl', quantity: 1, unit: 'piece', aliases: ['Blaukraut'] },
			{ name: 'Rucola', quantity: 125, unit: 'g', aliases: ['Rauke'] },
			{ name: 'Salatmischung', quantity: 150, unit: 'g', aliases: ['Schnittsalat', 'Salatmix'] },
			{ name: 'Spargel', quantity: 500, unit: 'g', aliases: ['weißer Spargel', 'grüner Spargel'] },
			{ name: 'Spinat', quantity: 250, unit: 'g', aliases: ['Babyspinat', 'Blattspinat'] },
			{ name: 'Suppengrün', quantity: 1, unit: 'piece', aliases: ['Suppengemüse'] },
			{ name: 'Süßkartoffeln', quantity: 2, unit: 'piece', aliases: ['Süßkartoffel'] },
			{
				name: 'TK-Erbsen',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Tiefkühlerbsen', 'Erbsen'],
			},
			{
				name: 'TK-Gemüse',
				quantity: 750,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Tiefkühlgemüse', 'Gemüsemischung', 'Buttergemüse'],
			},
			{
				name: 'TK-Spinat',
				quantity: 450,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Tiefkühlspinat', 'Rahmspinat'],
			},
			{ name: 'Tomaten', quantity: 500, unit: 'g', aliases: ['Tomate', 'Rispentomaten', 'Paradeiser'] },
			{ name: 'Weißkohl', quantity: 1, unit: 'piece', aliases: ['Weißkraut', 'Kraut'] },
			{ name: 'Wirsing', quantity: 1, unit: 'piece' },
			{ name: 'Zucchini', quantity: 2, unit: 'piece' },
			{ name: 'Zwiebeln', quantity: 1000, unit: 'g', aliases: ['Zwiebel'] },
		],
		names: {
			fresh: `
				Artischocken
				Austernpilze
				Braune Champignons
				Brokkoli Röschen
				Brunnenkresse
				Butternusskürbis
				Butternutkürbis
				Chicorée
				Chilischote
				Chinakohl
				Drillinge
				Eierschwammerl
				Endiviensalat
				Feldsalat Beutel
				Fenchel
				Festkochende Kartoffeln
				Fisolen
				Frischer Ingwer
				Gelbe Paprika
				Grüne Paprika
				Grünkohl
				Knollensellerie
				Kopfsalat
				Kräuterseitlinge
				Kresse
				Kurkuma frisch
				Lollo Rosso
				Maiskolben
				Mangold
				Mehligkochende Kartoffeln
				Minigurke
				Okra
				Pak Choi
				Pastinaken
				Peperoni
				Petersilienwurzel
				Pfifferlinge
				Pflücksalat
				Portobello
				Queller
				Radicchio
				Rettich
				Rhabarber
				Roma-Tomaten
				Romanesco
				Römersalat
				Rosenkohl
				Rotkraut
				Schalotten
				Schwarzwurzeln
				Sellerie
				Shiitake
				Snackgurke
				Sojasprossen
				Spaghettikürbis
				Speisekartoffeln
				Spitzkohl
				Spitzpaprika
				Stangenbohnen
				Staudensellerie
				Steinpilze
				Strauchtomaten
				Topinambur
				Zuckererbsen
				Zuckerhut
				Zuckerschoten
			`,
			frozen: `
				Blumenkohl TK
				Brokkoli TK
				Gemüsepfanne TK
				Rosenkohl TK
				Suppengemüse TK
				Tiefkühl-Gemüse
				Tiefkühl-Pilze
				Tiefkühlbohnen
			`,
		},
		examples: {
			fresh: `
				1 kg Möhren
				1 Zehe Knoblauch
				2 Zehen Knoblauch
				Beutel Feldsalat
				Beutel Spinat
				Blumenk.
				Blumenkol
				Brokk.
				Brokoli
				Bund Frühlingszwiebeln
				Bund Lauchzwiebeln
				Bund Möhren
				Bund Radicchio
				Bund Radieschen
				Bund Rhabarber
				Bund Rucola
				Bund Spargel
				Bund Suppengrün
				Champ.
				Champinions
				Eine Zwiebel
				Karott.
				Karottten
				Kartofeln
				Kartoff.
				Kartoffeln fest.
				Kartofflen
				Kiste Tomaten
				Knolle Fenchel
				Knolle Sellerie
				Kohlraby
				Kopf Blumenkohl
				Kopf Chinakohl
				Kopf Eisbergsalat
				Kopf Knoblauch
				Kopf Kohlrabi
				Kopf Salat
				Kopf Weißkohl
				Kopf Wirsing
				Körbchen Tomaten
				Kürbiss
				Netz Kartoffeln
				Netz Zwiebeln
				Paprica
				Paprk.
				Pfund Kartoffeln
				Pfund Tomaten
				Pfund Zwiebeln
				Radies.
				Radiesschen
				Rucoala
				Schale Tomaten
				Sellerei
				Stange Lauch
				Stange Porree
				Stange Sellerie
				Stangen Lauch
				Stück Ingwer
				Zucc.
				Zuccini
				Zuckini
				Zwibeln
				Zwiebl.
			`,
			frozen: `
				Iglo Erbsen
				Iglo Frischgemüse
				Iglo Spinat
				Packung TK Erbsen
				TK Gem.
				TK Rahmgemüse
				TK Rahmspinat
				TK Rahmspinat Blockform
				Tüte Erbsen TK
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Ananas', quantity: 1, unit: 'piece' },
			{ name: 'Äpfel', quantity: 1000, unit: 'g' },
			{ name: 'Bananen', quantity: 5, unit: 'piece', aliases: ['Banane'] },
			{ name: 'Birnen', quantity: 4, unit: 'piece', aliases: ['Birne'] },
			{ name: 'Clementinen', quantity: 1000, unit: 'g', aliases: ['Mandarinen', 'Mandarine', 'Clementine'] },
			{ name: 'Erdbeeren', quantity: 500, unit: 'g', aliases: ['Erdbeere'] },
			{ name: 'Heidelbeeren', quantity: 250, unit: 'g', aliases: ['Blaubeeren'] },
			{ name: 'Himbeeren', quantity: 125, unit: 'g' },
			{ name: 'Honigmelone', quantity: 1, unit: 'piece', aliases: ['Melone'] },
			{ name: 'Kirschen', quantity: 500, unit: 'g' },
			{ name: 'Kiwis', quantity: 6, unit: 'piece' },
			{ name: 'Limetten', quantity: 3, unit: 'piece', aliases: ['Limette'] },
			{ name: 'Mango', quantity: 1, unit: 'piece' },
			{ name: 'Orangen', quantity: 1000, unit: 'g', aliases: ['Orange', 'Apfelsinen'] },
			{ name: 'Pfirsiche', quantity: 4, unit: 'piece', aliases: ['Pfirsich'] },
			{ name: 'Pflaumen', quantity: 500, unit: 'g', aliases: ['Zwetschgen', 'Zwetschen'] },
			{ name: 'Rosinen', quantity: 200, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'TK-Beeren',
				quantity: 750,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Beerenmischung', 'Tiefkühlbeeren'],
			},
			{ name: 'Wassermelone', quantity: 1, unit: 'piece' },
			{ name: 'Weintrauben', quantity: 500, unit: 'g', aliases: ['Trauben'] },
			{ name: 'Zitronen', quantity: 3, unit: 'piece', aliases: ['Zitrone'] },
		],
		names: {
			fresh: `
				Aprikosen
				Brombeeren
				Drachenfrucht
				Feigen
				Granatapfel
				Grapefruit
				Johannisbeeren
				Kaki
				Kernlose Trauben
				Kochbananen
				Kokosnuss
				Litschi
				Maracuja
				Marillen
				Mirabellen
				Nashi
				Nektarine
				Papaya
				Passionsfrucht
				Physalis
				Pomelo
				Quitte
				Quitten
				Renekloden
				Sauerkirschen
				Stachelbeeren
				Zwetschken
			`,
			frozen: `
				Tiefkühl-Beeren
				TK Erdbeeren
				TK Heidelbeeren
				TK Himbeeren
				TK Kirschen
				TK Mango
			`,
			dry: `
				Apfelringe getrocknet
				Datteln
				Getrocknete Aprikosen
				Getrocknete Bananen
				Getrocknete Cranberries
				getrocknete Cranberrys
				Getrocknete Feigen
				Getrocknete Mango
				Gojibeeren
				Medjool-Datteln
				Sultaninen
				Trockenpflaumen
			`,
		},
		examples: {
			fresh: `
				Bannanen
				Erdbeern
				Himbern
				Kiste Äpfel
				Kiste Bananen
				Kiste Orangen
				Mandarienen
				Melonne
				Netz Äpfel
				Netz Orangen
				Netz Zitronen
				Pfund Äpfel
				Schale Erdbeeren
				Schale Heidelbeeren
				Schale Himbeeren
				Schale Kirschen
				Zitr.
				Zittrone
			`,
			dry: `
				Apfelchips
				Bananenchips
			`,
		},
	},
	meat: {
		usual: [
			{ name: 'Bacon', quantity: 150, unit: 'g', aliases: ['Frühstücksspeck'] },
			{ name: 'Bratwürste', quantity: 5, unit: 'piece', aliases: ['Bratwurst', 'Rostbratwürste', 'Grillwürste'] },
			{ name: 'Fleischwurst', quantity: 400, unit: 'g', aliases: ['Lyoner'] },
			{ name: 'Gemischtes Hackfleisch', quantity: 500, unit: 'g', aliases: ['Hackfleisch', 'Hack', 'Gehacktes'] },
			{ name: 'Gulasch', quantity: 500, unit: 'g', aliases: ['Rindergulasch'] },
			{ name: 'Hähnchen', quantity: 1, unit: 'piece', aliases: ['Brathähnchen', 'Hendl'] },
			{ name: 'Hähnchenbrustfilet', quantity: 400, unit: 'g', aliases: ['Hähnchenbrust', 'Hühnerbrust'] },
			{ name: 'Hähnchenschenkel', quantity: 1000, unit: 'g', aliases: ['Hähnchenkeulen'] },
			{ name: 'Kochschinken', quantity: 150, unit: 'g', aliases: ['Schinken', 'gekochter Schinken'] },
			{ name: 'Leberkäse', quantity: 200, unit: 'g', aliases: ['Fleischkäse'] },
			{ name: 'Leberwurst', quantity: 150, unit: 'g', aliases: ['Streichwurst'] },
			{ name: 'Mett', quantity: 250, unit: 'g', aliases: ['Hackepeter', 'Thüringer Mett'] },
			{ name: 'Putenbrust', quantity: 400, unit: 'g', aliases: ['Putenschnitzel', 'Pute'] },
			{ name: 'Rinderhackfleisch', quantity: 500, unit: 'g', aliases: ['Rinderhack'] },
			{ name: 'Rindersteaks', quantity: 2, unit: 'piece', aliases: ['Steak', 'Rumpsteak', 'Hüftsteak'] },
			{ name: 'Salami', quantity: 100, unit: 'g' },
			{ name: 'Schinkenwürfel', quantity: 250, unit: 'g', aliases: ['Speckwürfel', 'Speck'] },
			{ name: 'Schweinefilet', quantity: 500, unit: 'g' },
			{ name: 'Schweinekoteletts', quantity: 2, unit: 'piece', aliases: ['Kotelett'] },
			{ name: 'Schweineschnitzel', quantity: 4, unit: 'piece', aliases: ['Schnitzel'] },
			{ name: 'Wiener Würstchen', quantity: 6, unit: 'piece', aliases: ['Würstchen', 'Wiener', 'Frankfurter'] },
		],
		names: {
			fresh: `
				Aspik
				Aufschnitt
				Bauchspeck
				Bierschinken
				Blutwurst
				Bockwurst
				Bratspeck
				Bresaola
				Bündnerfleisch
				Cabanossi
				Chorizo
				Coppa
				Currywurst
				Eisbein
				Entenbrust
				Entenkeulen
				Entenleberpastete
				Faschiertes
				Filetsteak
				Frankfurter Würstchen
				Gans
				Gänseleberpastete
				Ganzes Hähnchen
				Geflügelwurst
				Gelbwurst
				Grieben
				Hähnchenbrustaufschnitt
				Hähnchenflügel
				Hähnchenleber
				Hühnerleber
				Jagdwurst
				Kabanos
				Kalbsbraten
				Kalbsleber
				Kalbsschnitzel
				Kaninchen
				Käsewurst
				Kasseler
				Kassler
				Krakauer
				Kutteln
				Lachsschinken
				Lammhaxe
				Lammkeule
				Lammkoteletts
				Landjäger
				Leberpastete
				Mettwurst
				Milano Salami
				Mortadella
				Nürnberger
				Ochsenbacken
				Ochsenschwanz
				Parmaschinken
				Pastrami
				Perlhuhn
				Pfälzer
				Presssack
				Prosciutto
				Putenaufschnitt
				Putenbrustfilet
				Putenkeule
				Putenschinken
				Rinderbraten
				Rinderroulade
				Rindfleisch
				Ringelwurst
				Rohschinken
				Salamistreifen
				Schinkenspeck
				Schinkenspeck Würfel
				Schwarzwälder Schinken
				Schweinebauch
				Schweinebraten
				Schweinegulasch
				Schweinenacken
				Schweinshaxe
				Serrano
				Serranoschinken
				Spareribs
				Sülze
				Suppenfleisch
				Tafelspitz
				Teewurst
				Thüringer
				Wachteln
				Weißwurst
				Wildschweinsalami
				Wurstaufschnitt
				Zwiebelmett
			`,
			frozen: `
				Tiefkühl-Hähnchenbrust
				TK Bratwurst
				TK Entenbrust
				TK Hähnchenflügel
				TK Hähnchenschenkel
				TK Putenschnitzel
				TK Rinderhack
				TK Schweineschnitzel
			`,
		},
		examples: {
			fresh: `
				3 Scheiben Schinken
				4 Scheiben Salami
				Bratwust
				Cervelatwurst
				Cevapcici
				Ente
				Entrecôte
				Gutfried
				Hack gem.
				Hack gemischt
				Hähnchenbrustf.
				Hähnchenbrustfile
				Hänchen
				Herta
				Herta Schinken
				Herta Würstchen
				Hirsch
				Leberaufstrich
				Leberkaese
				Leberkas
				Meica
				Nürnberger Rostbratwürste
				Packung Bacon
				Packung Hack
				Packung Schinken
				Pfund Hack
				Reh
				Rügenwalder
				Schweinebr.
				Schwienefilet
				Stange Wurst
				Suppenhuhn
				Wiesenhof
				Wildgulasch
				Wildschwein
				Wiltmann
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Forelle', quantity: 1, unit: 'piece', aliases: ['Forellenfilet'] },
			{ name: 'Garnelen', quantity: 200, unit: 'g', aliases: ['Shrimps', 'Krabben'] },
			{ name: 'Kabeljaufilet', quantity: 300, unit: 'g', aliases: ['Kabeljau', 'Dorsch'] },
			{ name: 'Lachsfilet', quantity: 250, unit: 'g', aliases: ['Lachs'] },
			{ name: 'Räucherlachs', quantity: 100, unit: 'g', aliases: ['geräucherter Lachs'] },
			{
				name: 'TK-Fischfilet',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Seelachsfilet', 'Seelachs', 'Alaska-Seelachs'],
			},
			{
				name: 'TK-Garnelen',
				quantity: 225,
				unit: 'g',
				container: 'packet',
				state: 'frozen',
				aliases: ['Tiefkühlgarnelen'],
			},
		],
		names: {
			fresh: `
				Austern
				Bismarckhering
				Calamari
				Dorade
				Froschschenkel
				geräucherte Forelle
				Graved Lachs
				Heilbutt
				Hering
				Hummer
				Jakobsmuscheln
				Karpfen
				Krebse
				Langusten
				Makrele
				Matjes
				Miesmuscheln
				Muscheln
				Nordseekrabben
				Oktopus
				Pangasius
				Räucherfisch
				Räuchermakrele
				Riesengarnelen
				Rochen
				Rotbarsch
				Schnecken
				Scholle
				Seehasenrogen
				Seeteufel
				Seezunge
				Thunfischsteak
				Tintenfisch
				Venusmuscheln
				Wolfsbarsch
				Zander
			`,
			frozen: `
				Tiefkühl-Lachs
				TK Kabeljau
				TK Krabben
				TK Lachsfilet
				TK Miesmuscheln
				TK Rotbarschfilet
				TK Scholle
				TK Seelachsfilet
				TK Tintenfisch
			`,
		},
		examples: {
			fresh: `
				Aal
				Bratheringe
				Flusskrebse
				Garnellen
				Kaviar
				Lachsfile
				Rollmops
				Schillerlocken
				Steinbutt
				Surimi
			`,
			frozen: `
				Schlemmerfilet
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Butter', quantity: 250, unit: 'g', container: 'packet', aliases: ['Süßrahmbutter'] },
			{ name: 'Camembert', quantity: 250, unit: 'g' },
			{ name: 'Crème fraîche', quantity: 200, unit: 'g' },
			{ name: 'Eier', quantity: 10, unit: 'piece', aliases: ['Ei'] },
			{ name: 'Emmentaler', quantity: 250, unit: 'g' },
			{ name: 'Feta', quantity: 200, unit: 'g', aliases: ['Hirtenkäse', 'Schafskäse'] },
			{ name: 'Frischkäse', quantity: 200, unit: 'g', aliases: ['Philadelphia'] },
			{ name: 'Fruchtjoghurt', quantity: 4, unit: 'piece' },
			{ name: 'Gouda', quantity: 400, unit: 'g', aliases: ['Käse', 'Käsescheiben', 'Schnittkäse'] },
			{ name: 'H-Milch', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry', aliases: ['haltbare Milch'] },
			{ name: 'Haferdrink', quantity: 1000, unit: 'mL', container: 'carton', state: 'dry', aliases: ['Hafermilch'] },
			{ name: 'Hüttenkäse', quantity: 200, unit: 'g', aliases: ['körniger Frischkäse'] },
			{ name: 'Kochsahne', quantity: 200, unit: 'mL', container: 'carton', aliases: ['Kochcreme', 'Cremefine'] },
			{ name: 'Kokosmilch', quantity: 400, unit: 'mL', container: 'box', state: 'dry' },
			{ name: 'Margarine', quantity: 500, unit: 'g' },
			{ name: 'Mascarpone', quantity: 250, unit: 'g' },
			{
				name: 'Milch',
				quantity: 1000,
				unit: 'mL',
				container: 'carton',
				aliases: ['Frischmilch', 'Vollmilch', 'fettarme Milch'],
			},
			{ name: 'Mozzarella', quantity: 125, unit: 'g' },
			{ name: 'Naturjoghurt', quantity: 500, unit: 'g', aliases: ['Joghurt', 'Jogurt'] },
			{ name: 'Parmesan', quantity: 200, unit: 'g', aliases: ['Grana Padano'] },
			{ name: 'Quark', quantity: 500, unit: 'g', aliases: ['Magerquark', 'Speisequark', 'Topfen'] },
			{
				name: 'Reibekäse',
				quantity: 200,
				unit: 'g',
				container: 'packet',
				aliases: ['geriebener Käse', 'Streukäse', 'Pizzakäse'],
			},
			{ name: 'Sahne', quantity: 200, unit: 'mL', aliases: ['Schlagsahne', 'Schlagobers'] },
			{ name: 'Saure Sahne', quantity: 200, unit: 'g', aliases: ['Sauerrahm'] },
			{ name: 'Schmand', quantity: 200, unit: 'g' },
			{ name: 'Skyr', quantity: 450, unit: 'g' },
			{ name: 'Ziegenkäse', quantity: 150, unit: 'g', aliases: ['Ziegenfrischkäse'] },
		],
		names: {
			fresh: `
				Allgäuer Bergkäse
				Bergkäse
				Bio-Eier
				Brie
				Büffelmozzarella
				Burrata
				Butterkäse
				Buttermilch
				Creme brûlée
				Crème dessert
				Dessert Vanille
				Edamer
				Freilandeier
				Frische Milch 1,5%
				Gorgonzola
				Griechischer Joghurt
				Grießpudding
				Halloumi
				Handkäse
				Harzer
				Harzer Käse
				Joghurtdessert
				Junger Gouda
				Kaffeesahne
				Käsefondue
				Kefir
				Länger haltbare Milch
				Limburger
				Magermilch
				Manchego
				Munster
				Obers
				Panna cotta
				Parmigiano
				Pecorino
				Pflanzenjoghurt
				Pudding
				Quarkspeise
				Raclette
				Raclettekäse
				Ricotta
				Scamorza
				Scheibenkäse
				Schmelzkäse
				Schokoladenpudding
				Soja-Joghurt
				Sojadessert
				Tilsiter
				Vanillepudding
				Vegane Butter
				Vegane Margarine
				Veganer Käse
				Wachteleier
			`,
			dry: `
				Butterschmalz
				Dinkeldrink
				Dosenmilch
				Ghee
				Kokosdrink
				Kondensmilch
				Mandeldrink
				Mandelmilch
				Reisdrink
				Reismilch
				Sojadrink
				Sojamilch
			`,
		},
		examples: {
			fresh: `
				1 Liter Frischmilch
				1 Liter Milch
				2 Liter Milch
				2 Scheiben Käse
				Actimel
				Activia
				Almette
				Babybel
				Bananenmilch
				Becher Crème fraîche
				Becher Frischkäse
				Becher Joghurt
				Becher Pudding
				Becher Quark
				Becher Sahne
				Becher Schmand
				Boursin
				Bresso
				Camenbert
				Cr. fraîche
				Crème caramel
				Creme frch
				Crème légère
				Danette
				Danone
				Dutzend Eier
				Ehrmann
				Eierpackung
				Erdbeerjogh.
				Erdbeerjoghurt
				Erdbeermilch
				Exquisa
				Frischk.
				Frischli
				Froop
				Fruchtzwerge
				Galbani
				Gorgonzolla
				Grießbrei
				Grießpudding mit Kirschen
				Hafermilch frisch
				Joghur
				Joghurd
				Joghurt nat.
				Kakaomilch
				Kerrygold
				Kerrygold Butter
				Kiri
				Knoblauchbutter
				Kräuterbutter
				Kräuterq.
				Kräuterquark
				La Vache qui rit
				Landliebe
				Lätta
				Leerdamer
				Leerdammer
				Lurpak
				Milchreis mit Zimt
				Milram
				Monte
				Mousse au Chocolat
				Mozarella
				Müller Joghurt
				Müller Milchreis
				Müllermilch
				Oikos
				Packung Butter
				Packung Käse
				Paneer
				Parmesan ger.
				Parmesan gerieb.
				Parmeson
				Patros
				Pfund Butter
				Président Camembert
				Rama
				Rote Grütze mit Vanillesoße
				Rotkäppchen Camembert
				Sa. Rahm
				Sahne 30%
				Sahne 32%
				Sahnepudding
				Saint Agur
				Scheibe Käse
				Schmand 24%
				Schnittlauchquark
				Schokoladenmousse
				Schokomilch
				Schokomousse
				Stück Butter
				Stück Käse
				Stück Parmesan
				Vanillemilch
				Vanillesauce
				Vanillesoße
				Vollm.
				Vollmilch 3,5%
				Weihenstephan
				Yakult
				Zott Sahnejoghurt
			`,
			dry: `
				1 l Milch H
				Alpro
				Alpro Sojadrink
				Aptamil
				Bärenmarke
				Bärenmarke Kakao
				Dose Kokosmilch
				Folgemilch
				Hafermilch Barista
				Hipp Milch
				Kokoscreme
				Kokosmilch Dose
				Kokosmilch Tetra
				Kokosnusscreme
				Kokusmilch
				Milchpulver
				Nido
				Oatly
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Aufbackbrötchen', quantity: 6, unit: 'piece' },
			{ name: 'Backpulver', quantity: 6, unit: 'piece', state: 'dry' },
			{ name: 'Baguette', quantity: 1, unit: 'piece' },
			{ name: 'Brezeln', quantity: 4, unit: 'piece', aliases: ['Brezel', 'Brezn', 'Laugenbrezeln'] },
			{ name: 'Brötchen', quantity: 6, unit: 'piece', aliases: ['Semmeln', 'Schrippen', 'Wecken'] },
			{ name: 'Burgerbrötchen', quantity: 4, unit: 'piece', aliases: ['Hamburgerbrötchen', 'Burger Buns'] },
			{ name: 'Croissants', quantity: 4, unit: 'piece' },
			{ name: 'Gemahlene Mandeln', quantity: 200, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Hefe', quantity: 1, unit: 'piece', aliases: ['frische Hefe', 'Hefewürfel'] },
			{
				name: 'Kakaopulver',
				quantity: 250,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['Backkakao', 'Kakao'],
			},
			{ name: 'Knäckebrot', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{
				name: 'Mehl',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['Weizenmehl', 'Mehl Typ 405'],
			},
			{ name: 'Mischbrot', quantity: 1, unit: 'piece', aliases: ['Brot', 'Graubrot', 'Bauernbrot'] },
			{ name: 'Puderzucker', quantity: 250, unit: 'g', container: 'packet', state: 'dry' },
			{ name: 'Roggenbrot', quantity: 1, unit: 'piece' },
			{
				name: 'Speisestärke',
				quantity: 400,
				unit: 'g',
				container: 'packet',
				state: 'dry',
				aliases: ['Stärke', 'Maisstärke', 'Mondamin'],
			},
			{ name: 'Toastbrot', quantity: 1, unit: 'piece', aliases: ['Toast', 'Buttertoast'] },
			{ name: 'Trockenhefe', quantity: 3, unit: 'piece', state: 'dry' },
			{ name: 'Vanillezucker', quantity: 8, unit: 'piece', state: 'dry', aliases: ['Vanillinzucker'] },
			{ name: 'Vollkornbrot', quantity: 1, unit: 'piece' },
			{ name: 'Wraps', quantity: 6, unit: 'piece', aliases: ['Tortillas', 'Weizentortillas'] },
			{ name: 'Zucker', quantity: 1000, unit: 'g', container: 'packet', state: 'dry', aliases: ['Haushaltszucker'] },
		],
		names: {
			fresh: `
				Babka
				Bagel
				Blinis
				Burgerbuns
				Butterhörnchen
				Ciabatta
				Dinkelbrot
				Dinkelbrötchen
				Dreikönigskuchen
				Fladenbrot
				Fladenbrote
				Focaccia
				Frischhefe
				Frühstücksbrot
				Hefezopf
				Hot-Dog-Brötchen
				Kaisersemmel
				Kartoffelbrot
				Käsestange
				Körnerbrötchen
				Kürbiskernbrot
				Landbrot
				Laugenbrezel
				Laugenbrötchen
				Laugencroissant
				Laugenstange
				Laugenstangen
				Mehrkornbrot
				Milchbrötchen
				Mohnbrötchen
				Naan
				Pandoro
				Panettone
				Pita
				Pitabrot
				Pizzabrötchen
				Plunder
				Pumpernickel
				Roggenmischbrot
				Sandwichtoast
				Sauerteigbrot
				Schwarzbrot
				Semmel
				Striezel
				Stutenkerl
				Toastbrötchen
				Tortilla Wraps
				Vollkornbrötchen
				Weckerl
				Weizenbrot
				Weizenmischbrot
				Würfelhefe
				Zopf
			`,
			dry: `
				Agar-Agar
				Bittermandelaroma
				Blaumohn
				Brauner Zucker
				Buchweizenmehl
				Dinkelknäcke
				Dinkelmehl
				Feinkristallzucker
				Fondant
				Früchtebrot
				Gelatine
				Gelierzucker
				Grissini
				Hagelzucker
				Hellbrauner Zucker
				Hirschhornsalz
				Kandiszucker
				Kartoffelmehl
				Kartoffelstärke
				Knäckebrote
				Kokosblütenzucker
				Kokosflocken
				Kokosraspel
				Kristallzucker
				Maismehl
				Mandelstifte
				Marzipanrohmasse
				Mehl 550
				Mehl Typ 1050
				Mehl Typ 550
				Mehl Type 00
				Mehl Type 405
				Mohn
				Muscovado
				Orangenschale
				Pizzamehl
				Reiswaffeln
				Roggenmehl
				Rohrzucker
				Rosenwasser
				Sauerteig
				Schnittknäcke
				Schokodrops
				Schokoraspel
				Schokostreusel
				Schokotropfen
				Staubzucker
				Tapioka
				Tapiokastärke
				Tipo 00
				Tortenguss
				Vanilleextrakt
				Vanilleschote
				Vanilleschoten
				Vanillestange
				Vanillin
				Vollkorn Knäcke
				Vollkornmehl
				Weißer Zucker
				Weizenmehl Typ 405
				Xanthan
				Zartbitterdrops
				Zitronenschale
				Zuckerguss
				Zwieback
			`,
		},
		examples: {
			fresh: `
				2 Scheiben Brot
				2 Scheiben Toast
				Brötchen zum Aufbacken
				Golden Toast
				Harry Brot
				Hotdog-Brötchen
				Käsebrot
				Käsebrötchen
				Knoblauchbrot
				Kräuterbrot
				Lieken Urkorn
				Maisbrot
				Mandelcroissant
				Mestemacher
				Rosinenbrot
				Schinkenbrötchen
				Schinkencroissant
				Schmalzbrot
				Schokocroissant
				Tomatenbrot
				Würfel Hefe
				Zimtschnecken
				Zucchinibrot
				Zwiebelbrot
			`,
			dry: `
				Aurora Mehl
				Backmischung
				Blätterkrokant
				Brandt Zwieback
				Brotcroûtons
				Croûtons
				Dr. Oetker Backin
				Dr. Oetker Backpulver
				Dr. Oetker Vanillin
				Knoblauchcroûtons
				Kokosraspeln
				Mehel
				Mehl T405
				Mehl Ty. 405
				Päckchen Backpulver
				Päckchen Gelatine
				Päckchen Hefe
				Päckchen Vanillezucker
				Packung Backpulver
				Packung Mehl
				Packung Zucker
				Pck Backpulver
				Pck Hefe
				Pck. Vanillezucker
				Pfund Mehl
				Sahnesteif
				Schoko Streusel
				Schokoladenstreusel Dose
				Schokostr.
				Streusel bunt
				Stück Zucker
				Tüte Mehl
				Tüte Zucker
				Wasa
				Wasa Knäcke
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Blätterteig', quantity: 1, unit: 'piece' },
			{ name: 'Chicken Nuggets', quantity: 250, unit: 'g', container: 'packet', state: 'frozen', aliases: ['Nuggets'] },
			{ name: 'Fischstäbchen', quantity: 15, unit: 'piece', state: 'frozen' },
			{ name: 'Flammkuchen', quantity: 1, unit: 'piece', aliases: ['Flammkuchenteig'] },
			{ name: 'Frikadellen', quantity: 4, unit: 'piece', aliases: ['Buletten', 'Fleischpflanzerl'] },
			{ name: 'Kartoffelsalat', quantity: 400, unit: 'g' },
			{ name: 'Lasagne', quantity: 400, unit: 'g' },
			{ name: 'Maultaschen', quantity: 300, unit: 'g' },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizzateig', quantity: 1, unit: 'piece' },
			{ name: 'Suppe', quantity: 400, unit: 'g', aliases: ['frische Suppe'] },
			{ name: 'Tiefkühlpizza', quantity: 1, unit: 'piece', state: 'frozen', aliases: ['TK-Pizza'] },
			{ name: 'Tofu', quantity: 200, unit: 'g', aliases: ['Räuchertofu'] },
		],
		names: {
			fresh: `
				Antipasti
				Blätterteig frisch
				Bolognese
				Brokkolisuppe
				Chili con Carne
				Coleslaw
				Cordon bleu
				Crêpes
				Döner
				Dönerfleisch
				Eierkuchen
				Eiersalat
				Erbsensuppe
				Falafel
				Falafelbällchen
				Filoteig
				Fischfrikadellen
				Fleischbällchen
				Fleischsalat
				Frische Lasagne
				Frische Maultaschen
				Gefüllte Paprika
				gefüllte Weinblätter
				Gemüse Antipasti
				Gemüsebratlinge
				Gemüsefrikadellen
				Gemüselasagne
				Gemüsesuppe
				Gulaschsuppe
				Gyros
				Hackbällchen
				Hähnchenspieß
				Hefeteig
				Hühnerbrust paniert
				Hühnerfrikassee
				Hühnersuppe
				Kartoffelsuppe
				Kebab
				Kohlrouladen
				Königsberger Klopse
				Krautsalat
				Kürbissuppe
				Lauchsuppe
				Linsensuppe
				Mürbeteig
				Naturtofu
				Nudelsalat
				Obatzda
				Obatzter
				Pelmeni
				Pfannkuchen
				Pizza Margherita
				Pizza Salami
				Pizzateig frisch
				Pizzateig Kugeln
				Quiche
				Ratatouille
				Reissalat
				Rouladen
				Schaschlik
				Schnitzel paniert
				Seidentofu
				Seitan
				Semmelknödel
				Serviettenknödel
				Spaghetti Bolognese
				Strudelteig
				Suppe frisch
				Sushi
				Tapas
				Tempeh
				Tofuwürfel
				Tomatensuppe
				vegane Burger
				vegane Würstchen
				Veggie Burger
				Wiener Schnitzel
				Wurstsalat
				Yufka
			`,
			frozen: `
				Dumplings
				Frühlingsrollen
				Gyoza
				Maultaschen TK
				Pfannengerichte TK
				Tiefkühl-Blätterteig
				Tiefkühl-Maultaschen
				Tiefkühl-Pizza
				Tiefkühl-Strudel
				TK Blätterteig
				TK Chicken Nuggets
				TK Fischstäbchen
				TK Frikadellen
				TK Frühlingsrollen
				TK Gemüsepfanne
				TK Gratin
				TK Gyros
				TK Lasagne
				TK Pizzateig
			`,
		},
		examples: {
			fresh: `
				Bánh mì
				Bärlauchsuppe
				Bauernfrühstück
				Bibimbap
				Biryani
				Blumenkohlsuppe
				Bohneneintopf
				Börek
				Borschtsch
				Bratkartoffeln
				Bratkartoffeln mit Spiegelei
				Brotsuppe
				Burrito
				Butter Chicken
				Ceviche
				Chicken Tikka Masala
				Chilisuppe
				Chow Mein
				Currygericht
				Dal
				Dal Makhani
				Dim Sum
				Eierpfannkuchen
				Eintopf
				Eisbein mit Sauerkraut
				Enchiladas
				Erbsenpüree
				Erbsensuppe Eintopf
				Erbsensuppe mit Würstchen
				Erdbeersuppe
				Fattoush
				Frittatensuppe
				Gazpacho
				Gebratene Nudeln
				Gemüsebrühe mit Einlage
				Gemüseeintopf
				Geschnetzeltes
				Grießklößchensuppe
				Grünkohl mit Pinkel
				Gua Bao
				Gulasch mit Nudeln
				Gurkensalat
				Gyoza frisch
				Hackbraten
				Heringssalat
				Hühnerbrühe mit Nudeln
				Hühnerfrikassee mit Reis
				Hühnernudelsuppe
				Ingwer-Möhren-Suppe
				Jägerschnitzel
				Kalbsgeschnetzeltes
				Karottensuppe
				Kartoffelauflauf
				Kartoffelcremesuppe
				Kartoffelgratin
				Kartoffeln mit Quark
				Kartoffelpfanne
				Kartoffelpuffer mit Apfelmus
				Kartoffelsalat mit Speck
				Kartoffelsuppe mit Speck
				Kartoffelsuppe mit Würstchen
				Käsespätzle
				Käsesuppe
				Kasseler mit Sauerkraut
				Kässpatzen
				Kirschsuppe
				Köfte
				Kohleintopf
				Kohlrabisuppe
				Krautspätzle
				Krautwickel
				Kung Pao Hähnchen
				Kürbiscremesuppe
				Labskaus
				Lahmacun
				Leberkäsesemmel
				Leberknödelsuppe
				Linseneintopf mit Würstchen
				Mapo Tofu
				Matjes mit Salzkartoffeln
				Minestrone
				Miso-Suppe
				Moussaka
				Nasi Goreng
				Nudelauflauf
				Omelette
				Onigiri
				Packung Tofu
				Pad Thai
				Paella
				Palak Paneer
				Pastinakensuppe
				Pastitsio
				Pellkartoffeln
				Pho
				Pho Bo
				Pico de Gallo
				Pide
				Pilzcremesuppe
				Poke Bowl
				Quesadilla
				Ramen
				Reispfanne
				Reste Braten
				Reste Gulasch
				Reste Nudeln
				Reste Suppe
				Ribollita
				Rinderbraten mit Soße
				Rinderrouladen
				Risotto
				Rote Linsensuppe
				Rote-Bete-Salat
				Rotkohl mit Äpfeln
				Rügenwalder Mühle Vegane Wurst
				Rührei
				Salzkartoffeln
				Samosa
				Sauerbraten
				Sauerkrautauflauf
				Schmorgurken
				Schnitzel Holstein
				Schnitzel Wiener Art
				Schwäbische Maultaschen
				Schweinebraten mit Knödel
				Semmelkloß
				Shakshuka
				Souvlaki
				Spargelcremesuppe
				Spiegelei
				Spinatstrudel
				Süßsauer Hähnchen
				Tabouleh
				Tacos
				Tandoori Hähnchen
				Teriyaki-Hähnchen
				Tom Kha Gai
				Tom Yum
				Tomatencremesuppe
				Wan Tan
				Wraps mit Hähnchen
				Zigeunerschnitzel
				Zucchinisuppe
				Zürcher Geschnetzeltes
				Zwiebelkuchen
				Zwiebelrostbraten
				Zwiebelsuppe
			`,
			frozen: `
				Bami Goreng
				Dr. Oetker Ristorante
				Dr. Oetker Ristorante Pizza
				Fertigpizza
				Frosta Gemüsepfanne
				Frosta Hähnchenpfanne
				Iglo Fischstäbchen
				Pizza Hawaii TK
				Pizza Quattro Formaggi TK
				Pizza Salami TK
				Ristorante Pizza
				Samosas TK
				Tiefkühl-Lachsfilet in Sahne
				Tiefkühl-Lasagne
				Tiefkühlpizza Salami
				TK Burrito
				TK Currywurst mit Pommes
				TK Dim Sum
				TK Erbseneintopf
				TK Fischfilet in Kräutersauce
				TK Frühlingsrollen mit Gemüse
				TK Gulasch
				TK Hühnerfrikassee
				TK Kartoffelgratin
				TK Kässpatzen
				TK Königsberger Klopse
				TK Lachs in Sahnesauce
				TK Lasagne Bolognese
				TK Linseneintopf
				TK Pad Thai
				TK Reispfanne
				TK Rinderroulade
				TK Semmelknödel
				TK Spinatknödel
				TK Tacos
				TK Wraps
				Wagner
				Wagner Pizza
			`,
			dry: `
				5 Minuten Terrine
				Babybrei
				Heiße Tasse
				Hipp Gläschen
				Kartoffelpüreepulver
				Knödel im Kochbeutel
				Miracoli
				Päckchen Suppe
				Tütensuppe
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Basmatireis', quantity: 1000, unit: 'g', container: 'packet' },
			{ name: 'Bulgur', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Couscous', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Gnocchi', quantity: 500, unit: 'g', container: 'packet', state: 'fresh' },
			{
				name: 'Grieß',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['Weichweizengrieß', 'Hartweizengrieß'],
			},
			{
				name: 'Haferflocken',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['zarte Haferflocken', 'kernige Haferflocken'],
			},
			{
				name: 'Kartoffelklöße',
				quantity: 750,
				unit: 'g',
				container: 'packet',
				state: 'fresh',
				aliases: ['Klöße', 'Knödel', 'Kloßteig'],
			},
			{ name: 'Lasagneplatten', quantity: 500, unit: 'g', container: 'packet', aliases: ['Lasagneblätter'] },
			{ name: 'Mie-Nudeln', quantity: 250, unit: 'g', container: 'packet', aliases: ['Asianudeln', 'Eiernudeln'] },
			{ name: 'Milchreis', quantity: 500, unit: 'g', container: 'packet', aliases: ['Rundkornreis'] },
			{
				name: 'Nudeln',
				quantity: 500,
				unit: 'g',
				container: 'packet',
				aliases: ['Pasta', 'Fusilli', 'Spiralnudeln', 'Hörnchennudeln', 'Makkaroni', 'Tagliatelle'],
			},
			{ name: 'Penne', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Pommes frites', quantity: 1000, unit: 'g', container: 'packet', state: 'frozen', aliases: ['Pommes'] },
			{ name: 'Quinoa', quantity: 500, unit: 'g', container: 'packet' },
			{
				name: 'Reis',
				quantity: 1000,
				unit: 'g',
				container: 'packet',
				aliases: ['Langkornreis', 'weißer Reis', 'Parboiled Reis'],
			},
			{ name: 'Risottoreis', quantity: 500, unit: 'g', container: 'packet', aliases: ['Arborio-Reis'] },
			{ name: 'Rote Linsen', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Spaghetti', quantity: 500, unit: 'g', container: 'packet' },
			{ name: 'Spätzle', quantity: 500, unit: 'g', container: 'packet', state: 'fresh' },
			{ name: 'Tellerlinsen', quantity: 500, unit: 'g', container: 'packet', aliases: ['Linsen', 'Berglinsen'] },
		],
		names: {
			fresh: `
				Frische Eiernudeln
				Frische Gnocchi
				Frische Nudeln
				Frische Pasta
				Frische Ravioli
				Frische Schupfnudeln
				Frische Spätzle
				Frische Tagliatelle
				Frische Tortellini
				Kartoffelknödel
				Kartoffelpuffer
				Reibekuchen
				Schupfnudeln
				Tortellini
				Tortellini frisch
			`,
			frozen: `
				Gnocchi TK
				Kartoffelkroketten
				Kartoffelpuffer TK
				Kartoffelpüree TK
				Kartoffelrösti
				Kartoffelspalten TK
				Kartoffelwaffeln
				Kartoffelwürfel TK
				Kroketten
				Rösti
				Tiefkühl-Pommes
				TK Gnocchi
				TK Kroketten
				TK Pommes
				Waffelfritten
			`,
			dry: `
				Amaranth
				Arborio
				Augenbohnen
				Azukibohnen
				Bandnudeln
				Basmati
				Belugalinsen
				Bohnen getrocknet
				Buchstabennudeln
				Buchweizen
				Buchweizengrütze
				Cannelloni
				Dinkel
				Dinkelflocken
				Dinkelkörner
				Dinkelnudeln
				Einkorn
				Emmer
				Erbsen getrocknet
				Fadennudeln
				Farfalle
				Fettuccine
				Fonio
				Gabelspaghetti
				Gelbe Erbsen
				Gerste
				Gerstengraupen
				Glasnudeln
				Graupen
				Grüne Linsen
				Grünkern
				Haferflocken zart
				Hirse
				Instant Kartoffelpüree
				Jasminreis
				Kamut
				Kartoffelpüree Pulver
				Kartoffelpüreeflocken
				Klebreis
				Konjaknudeln
				Maccheroni
				Mais Grieß
				Maisgrieß
				Mungbohnen
				Naturreis
				Penne rigate
				Perlgraupen
				Polenta
				Porridge
				Porridge Haferflocken
				Reisbandnudeln
				Reisnudeln
				Rigatoni
				Risotto Reis
				Sago
				Schälerbsen
				Sobanudeln
				Sojabohnen
				Spaghettini
				Suppennudeln
				Sushireis
				Udonnudeln
				Vollkorncouscous
				Vollkornnudeln
				Vollkornreis
				Vollkornspaghetti
				Weiße Bohnen
				Weizengrieß
				Wildreis
			`,
		},
		examples: {
			fresh: `
				Gnochi
				Schupfnudel
				Spinatspätzle
				Tortelini
			`,
			frozen: `
				Beutel Kroketten
				TK Kartoffelknödel
				TK Pommes Fr.
				TK Pommes Schranke
				TK Schupfnudeln
				TK Spätzle
				Tüte Pommes
			`,
			dry: `
				Barilla
				Barilla Spaghetti
				Ben’s Original
				Birkel
				De Cecco
				Garofalo
				Haferfl.
				Haferfl. zart
				Instantnudeln
				Kartoffelpuffer Mix
				Kölln
				Kölln Haferflocken
				Milchreis roh
				Miracel Nudeln
				Nudeln Vollk.
				Oryza Reis
				Packung Haferflocken
				Packung Nudeln
				Packung Reis
				Packung Spaghetti
				Paella Reis
				Panzani
				Pck Kartoffelpüree
				Pfanni
				Pfanni Kartoffelpüree
				Ramen Nudeln
				Reis Basm.
				Rummo
				Sojaschnetzel
				Spagetti
				Spagheti
				Sushi-Reis
				Tipiak
				Uncle Ben’s
			`,
		},
	},
	canned: {
		usual: [
			{
				name: 'Gehackte Tomaten',
				quantity: 1,
				unit: 'piece',
				container: 'box',
				aliases: ['Dosentomaten', 'stückige Tomaten'],
			},
			{ name: 'Geschälte Tomaten', quantity: 1, unit: 'piece', container: 'box', aliases: ['Schältomaten'] },
			{ name: 'Kichererbsen', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Kidneybohnen', quantity: 1, unit: 'piece', container: 'box', aliases: ['rote Bohnen'] },
			{ name: 'Mais', quantity: 1, unit: 'piece', container: 'box', aliases: ['Dosenmais'] },
			{ name: 'Passierte Tomaten', quantity: 500, unit: 'g', container: 'carton', aliases: ['Passata'] },
			{ name: 'Sardinen', quantity: 1, unit: 'piece', container: 'box', aliases: ['Ölsardinen'] },
			{ name: 'Sauerkraut', quantity: 1, unit: 'piece', container: 'box', aliases: ['Weinsauerkraut'] },
			{ name: 'Thunfisch', quantity: 1, unit: 'piece', container: 'box' },
		],
		names: {
			dry: `
				Anchovis
				Artischocken Glas
				Bambussprossen
				Bohnen Glas
				Champignons Glas
				Corned Beef
				Dorschleber
				Erbsen Dose
				Gemüsemais
				Hering Glas
				Heringsfilets
				Heringssalat Glas
				Hummersuppe
				Jackfruit
				Kichererbsen Dose
				Kidneybohnen Dose
				Krabben Dose
				Lachs Dose
				Linsen Dose
				Mais Dose
				Maiskörner Dose
				Makrele Dose
				Matjesfilets Glas
				Muscheln Dose
				Palmherzen
				Paprika Glas
				Peperoni Glas
				Pizzatomaten
				Ravioli
				Rote Bete Glas
				Rotkohl Glas
				Sardellen
				Sardinen Dose
				Spargel Glas
				Thunfisch Dose
				Thunfisch im eigenen Saft
				Thunfisch in Öl
				Tomaten Dose
				Wasserkastanien
				Weiße Bohnen Dose
			`,
		},
		examples: {
			dry: `
				2 Dosen Kichererbsen
				2 Dosen Tomaten
				3 Dosen Mais
				Bonduelle Mais
				Dose Erbsen
				Dose Kichererbsen
				Dose Mais
				Dose Sardinen
				Dose Thunfisch
				Dose Tomaten
				Erasco
				Glas Rote Bete
				Glas Rotkohl
				Hawesta
				Hengstenberg Sauerkraut
				Linseneintopf
				Mandarinen in der Dose
				Ravioli aus der Dose
				Rotkohl im Glas
				Sardienen
				Spreewälder Gurken
				Thunfish
			`,
		},
	},
	condiments: {
		usual: [
			{
				name: 'Balsamico',
				quantity: 500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['Balsamessig', 'Aceto Balsamico'],
			},
			{ name: 'Basilikum', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{
				name: 'Brühe',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['Gemüsebrühe', 'Brühwürfel', 'Hühnerbrühe', 'Rinderbrühe'],
			},
			{ name: 'Currypulver', quantity: 50, unit: 'g', container: 'jar', aliases: ['Curry'] },
			{ name: 'Dill', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{
				name: 'Essig',
				quantity: 750,
				unit: 'mL',
				container: 'bottle',
				aliases: ['Weißweinessig', 'Weinessig', 'Branntweinessig', 'Essigessenz'],
			},
			{
				name: 'Gewürzgurken',
				quantity: 670,
				unit: 'g',
				container: 'jar',
				aliases: ['Essiggurken', 'Cornichons', 'saure Gurken'],
			},
			{ name: 'Italienische Kräuter', quantity: 20, unit: 'g', container: 'jar', aliases: ['Kräuter der Provence'] },
			{
				name: 'Ketchup',
				quantity: 500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['Tomatenketchup', 'Currywurst-Ketchup'],
			},
			{ name: 'Kreuzkümmel', quantity: 40, unit: 'g', container: 'jar', aliases: ['Cumin'] },
			{ name: 'Kurkuma', quantity: 40, unit: 'g', container: 'jar' },
			{ name: 'Lorbeerblätter', quantity: 10, unit: 'g', container: 'packet', aliases: ['Lorbeer'] },
			{ name: 'Mayonnaise', quantity: 500, unit: 'mL', container: 'jar', aliases: ['Mayo'] },
			{ name: 'Minze', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Muskatnuss', quantity: 30, unit: 'g', container: 'jar', aliases: ['Muskat'] },
			{ name: 'Olivenöl', quantity: 750, unit: 'mL', container: 'bottle' },
			{ name: 'Oregano', quantity: 15, unit: 'g', container: 'jar' },
			{ name: 'Paniermehl', quantity: 400, unit: 'g', container: 'packet', aliases: ['Semmelbrösel'] },
			{
				name: 'Paprikapulver',
				quantity: 50,
				unit: 'g',
				container: 'jar',
				aliases: ['Paprika edelsüß', 'Paprika rosenscharf'],
			},
			{ name: 'Pesto', quantity: 190, unit: 'g', container: 'jar' },
			{ name: 'Petersilie', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Rapsöl', quantity: 1000, unit: 'mL', container: 'bottle', aliases: ['Öl', 'Speiseöl', 'Pflanzenöl'] },
			{ name: 'Salz', quantity: 500, unit: 'g', container: 'packet', aliases: ['Speisesalz', 'Jodsalz', 'Meersalz'] },
			{ name: 'Schnittlauch', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Schwarzer Pfeffer', quantity: 50, unit: 'g', container: 'jar', aliases: ['Pfeffer'] },
			{ name: 'Senf', quantity: 250, unit: 'mL', container: 'jar', aliases: ['mittelscharfer Senf', 'süßer Senf'] },
			{ name: 'Sojasoße', quantity: 150, unit: 'mL', container: 'bottle', aliases: ['Sojasauce'] },
			{ name: 'Sonnenblumenöl', quantity: 1000, unit: 'mL', container: 'bottle' },
			{ name: 'Thymian', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Tomatenmark', quantity: 200, unit: 'g' },
			{
				name: 'Tomatensoße',
				quantity: 400,
				unit: 'g',
				container: 'jar',
				aliases: ['Nudelsoße', 'Tomatensauce', 'Pastasoße'],
			},
			{ name: 'Zimt', quantity: 40, unit: 'g', container: 'jar' },
		],
		names: {
			fresh: `
				Bärlauch
				Basilikum frisch
				Currykraut
				Dillspitzen
				Estragon
				Frischer Koriander
				Frischer Pesto
				Glatte Petersilie
				Kerbel
				Koriandergrün
				Krause Petersilie
				Kräuterbündel
				Liebstöckel frisch
				Pesto frisch
				Pfefferminze
				Salbei
				Thai-Basilikum
				Zitronengras
				Zitronenthymian
			`,
			dry: `
				Aioli
				Ajvar
				Ajvar scharf
				Anis
				Anis gemahlen
				Apfelessig
				Austernsauce
				Baharat
				Balsamico-Creme
				Balsamicoessig
				Barbecuesauce
				Basilikum getrocknet
				BBQ Sauce
				Bohnenkraut
				Bratensauce
				Bratensoße
				Brezelsalz
				Bunter Pfeffer
				Cajun Gewürz
				Cayennepfeffer
				Chili
				Chili Flocken
				Chili gemahlen
				Chili-Öl
				Chiliflocken
				Chiliöl
				Chilipaste
				Chilipulver
				Chilisauce
				Cocktailsauce
				Cranberrysauce
				Curry Madras
				Currypaste
				Dijon-Senf
				Dressing
				Düsseldorfer Senf
				Eingelegte Artischocken
				Eingelegte Peperoni
				Erdnussöl
				Essiggurke
				Feigenchutney
				Fenchelsamen
				Fenchelsamen gemahlen
				Fischfond Glas
				Fischsauce
				Fleischbrühe
				Fleur de Sel
				French Dressing
				Frittieröl
				Fünf-Gewürze-Pulver
				Garam Masala
				Gelbwurz
				Gemüsebrühe Würfel
				Gemüsefond
				Getrocknete Tomaten
				Gewürzgurke
				Gewürzketchup
				Gewürzmischung
				Gewürznelken
				Gewürzsalz
				Grillgewürz
				Grillgewürz Mix
				Grillsauce
				Grüne Currypaste
				Grüner Pfeffer
				Grünes Pesto
				Harissa
				Haselnussöl
				Hefeflocken
				Himbeeressig
				Hoisinsauce
				Ingwer gemahlen
				Ingwerpulver
				Joghurtdressing
				Kaffirlimettenblätter
				Kapern
				Kardamom
				Kardamomkapseln
				Knoblauchgranulat
				Knoblauchpulver
				Knoblauchsalz
				Knoblauchsoße
				Kokosöl
				Koriander
				Koriander gemahlen
				Koriandersamen
				Körniger Senf
				Kräuteressig
				Kräutermischung
				Kräutersalz
				Kreuzkümmel gemahlen
				Kürbiskernöl
				Lauch Pulver
				Lavendel
				Lebkuchengewürz
				Leinöl
				Liebstöckel
				Löwensenf
				Majoran
				Meerrettich
				Meerrettich Glas
				Muskatblüte
				Natives Olivenöl
				Natron
				Nelken
				Olivenöl extra vergine
				Oregano getrocknet
				Panko
				Paprikapaste
				Paprikapulver edelsüß
				Pepperoni eingelegt
				Perlzwiebeln
				Petersilie getrocknet
				Pfeffer gemahlen
				Pfefferkörner
				Piment
				Piment gemahlen
				Pizza Gewürz
				Pizzagewürz
				Pizzasauce
				Ras el Hanout
				Reisessig
				Reisweinessig
				Remoulade
				Rosenpaprika
				Rosmarin
				Rosmarin getrocknet
				Rote Currypaste
				Rotes Pesto
				Rotweinessig
				Safran
				Safranfäden
				Sahnemeerrettich
				Salatcreme
				Salatdressing
				Salatsoße
				Salzzitronen
				Sambal Oelek
				Sauce Béarnaise
				Sauce Hollandaise
				Saucenbinder
				Scharfer Senf
				Schmalz
				Selleriesalz
				Semmelbrößel
				Senfkörner
				Senfpulver
				Sesamöl
				Sherryessig
				Silberzwiebeln
				Sonnengetrocknete Tomaten
				Soßenbinder
				Spekulatiusgewürz
				Sriracha
				Steinsalz
				Sternanis
				Sumach
				Suppengewürz
				Süß-saure Sauce
				Sweet Chili Sauce
				Tabasco
				Tahini
				Teriyakisauce
				Thymian getrocknet
				Tomaten in Öl
				Tomatenmark Tube
				Traubenkernöl
				Trüffelöl
				Vinaigrette
				Walnussöl
				Wasabi
				Weißer Pfeffer
				Worcestershire-Sauce
				Zaatar
				Zatar
				Zimtpulver
				Zimtstange
				Zimtstangen
				Zitronenpfeffer
				Zwiebelgranulat
				Zwiebelpulver
			`,
		},
		examples: {
			fresh: `
				Bund Basilikum
				Bund Dill
				Bund Koriander
				Bund Minze
				Bund Petersilie
				Bund Schnittlauch
				Kimchi
			`,
			dry: `
				1 Liter Öl
				Bautz’ner
				Bautz’ner Senf
				Bockshornklee
				Brotaufstrich Gemüse
				Curryketchup
				Develey
				Erdnusssauce
				Flasche Essig
				Flasche Ketchup
				Flasche Öl
				Flasche Sojasauce
				Fondor
				Fuchs Gewürze
				Glas Gewürzgurken
				Glas Gurken
				Glas Pesto
				Gochujang
				Griebenschmalz
				Heinz
				Heinz Ketchup
				Hellmann’s
				Hengstenberg
				Honigsenf
				Ketch.
				Ketchop
				Ketchup Heinz
				Ketschup
				Kikkoman
				Kikkoman Sojasauce
				Knorr Bratensauce
				Knorr Fix
				Kühne
				Kühne Essig
				Kümmel
				Kürbiskernöl Glas
				Lea & Perrins
				Maggi
				Maggi Fix Gulasch
				Maggi Würze
				Maille
				Miracel Whip
				Mirin
				Miso-Paste
				Misopaste
				Muskatnus
				Ostmann
				Packung Pfeffer
				Packung Salz
				Pastasauce
				Pizzasoße
				Ponzu
				Rauchsalz
				Röstzwiebeln
				Röstzwiebeln Dose
				Salatkräuter
				Salsa
				Schwarzkümmel
				Sojasauce Kikkoman
				Sojasoße dunkel
				Sojasoße hell
				Sriracha Hot Chili
				Sriracha Huy Fong
				Stange Zimt
				Stangen Zimt
				Tabasco Sauce
				Thomy
				Thomy Mayo
				Tomatenketchup Heinz
				Tomatenmark Glas
				Tomatenpaste
				Tomatensoße Glas
				Tomatensoße Pasta
				Viandox
				Wacholderbeeren
				Zigeunersauce
				Zimmet
				Zimmt
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Apfelmus', quantity: 700, unit: 'g', container: 'jar', aliases: ['Apfelmark'] },
			{ name: 'Eis', quantity: 1000, unit: 'mL', state: 'frozen', aliases: ['Speiseeis', 'Eiscreme', 'Vanilleeis'] },
			{ name: 'Erdnussbutter', quantity: 350, unit: 'g', container: 'jar', aliases: ['Erdnussmus'] },
			{ name: 'Gummibärchen', quantity: 200, unit: 'g', container: 'packet', aliases: ['Haribo', 'Fruchtgummi'] },
			{ name: 'Honig', quantity: 500, unit: 'g', container: 'jar' },
			{ name: 'Kekse', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Plätzchen'] },
			{ name: 'Konfitüre', quantity: 450, unit: 'g', container: 'jar', aliases: ['Marmelade', 'Erdbeerkonfitüre'] },
			{ name: 'Kuchen', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Milchschokolade', quantity: 100, unit: 'g', aliases: ['Schokolade', 'Vollmilchschokolade'] },
			{ name: 'Müsli', quantity: 500, unit: 'g', container: 'packet', aliases: ['Granola', 'Knuspermüsli'] },
			{ name: 'Nuss-Nougat-Creme', quantity: 400, unit: 'g', container: 'jar', aliases: ['Nutella', 'Schokocreme'] },
			{ name: 'Zartbitterschokolade', quantity: 100, unit: 'g', aliases: ['dunkle Schokolade'] },
		],
		names: {
			fresh: `
				Apfelkuchen
				Berliner
				Biskuitrolle
				Cremeschnitten
				Donauwelle
				Donuts
				Eclairs
				Eierlikörkuchen
				Gugelhupf
				Käsekuchen
				Krapfen
				Marmorkuchen
				Muffins
				Napfkuchen
				Obstkuchen
				Profiteroles
				Rührkuchen
				Sahnetorte
				Sandkuchen
				Schokoladenkuchen
				Schwarzwälder Kirschtorte
				Streuselkuchen
				Tiramisu
				Torte
				Windbeutel
				Zupfkuchen
			`,
			frozen: `
				Eis am Stiel
				Eisbecher
				Eistorte
				Erdbeereis
				Fruchteis
				Mochi-Eis
				Schokoeis
				Schokoladeneis
				Softeis
				Sorbet
				Tiefkühl-Eis
				Zitronensorbet
			`,
			dry: `
				Adventskalender
				Agavendicksaft
				Agavensirup
				Ahornsirup
				Akazienhonig
				Amarettini
				Ananasringe Dose
				Ananasstücke Dose
				Apfelgelee
				Aprikosenmarmelade
				Baklava
				Baumkuchen
				Birnenhälften Dose
				Biskuit
				Bitterschokolade
				Blütenhonig
				Bonbons
				Butterkekse
				Cashewmus
				Cerealien
				Chocos
				Cornflakes
				Dattelsirup
				Dominosteine
				Dragees
				Eiswaffeln
				Erdbeermarmelade
				Fruchtaufstrich
				Fruchtbonbons
				Früchtecocktail Dose
				Früchtemüsli
				Frühstücksflocken
				Gebäck
				gebrannte Mandeln
				Gelee
				glasierte Maronen
				Haferkekse
				Halva
				Haselnussaufstrich
				Haselnusscreme
				Haselnussmus
				Himbeermarmelade
				Hustenbonbons
				Johannisbeergelee
				Karamell
				Karamellbonbons
				Kaubonbons
				Kaugummi
				Keks
				Kirschen Glas
				Kirschmarmelade
				Kokosmakronen
				Kokosmus
				Kuvertüre
				Lakritz
				Lakritzschnecken
				Lebkuchen
				Lebkuchenbrot
				Lebkuchenherzen
				Löffelbiskuit
				Lokum
				Lutscher
				Makronen
				Mandarinen Dose
				Mandelmus
				Marshmallows
				Marzipan
				Melasse
				Müsli Basis
				Müsliriegel
				Nougat
				Nougatcreme
				Nussmus
				Nussnougatcreme
				Orangenmarmelade
				Pfefferminzbonbons
				Pfirsiche Dose
				Pflaumenmus
				Praline
				Pralinen
				Preiselbeeren
				Preiselbeerkompott
				Printen
				Puddingpulver
				Reissirup
				Sauerkirschen Glas
				Schaumzucker
				Schokoaufstrich
				Schokokekse
				Schokoladentafel
				Schokopuddingpulver
				Schokoriegel
				Schokotafel
				Sesampaste
				Spekulatius
				Stevia
				Stollen
				Tahin
				Toffee
				Vanillepuddingpulver
				Waffeln
				Waffelröllchen
				Waldhonig
				Weihnachtsplätzchen
				Weingummi
				Weiße Schokolade
				Zartbitterkuvertüre
				Zuckerdekor
				Zuckerrübensirup
				Zwetschgenmus
			`,
		},
		examples: {
			fresh: `
				Ananaskuchen
				Apfelmuffin
				Apfelstrudel
				Bananenbrot
				Bananenkuchen
				Bananenmuffin
				Bienenstich
				Blechkuchen
				Dampfnudeln
				Erdbeerkuchen
				Erdbeertorte
				Frankfurter Kranz
				Frankfurter Kranz Stück
				Germknödel
				Götterspeise
				Hefekuchen
				Himbeertorte
				Kaiserschmarrn
				Käsesahnetorte
				Kirschkuchen
				Kirschstrudel
				Linzer Torte
				Mohnkuchen
				Mohnstrudel
				Nusskuchen
				Obstsalat
				Obstsalat frisch
				Orangenkuchen
				Pflaumenkuchen
				Prinzregententorte
				Quarkkuchen
				Rhabarberkuchen
				Rote Grütze
				Sachertorte
				Schokoladentorte
				Schokomuffin
				Topfenstrudel
				Wackelpudding
				Zimtschnecke
				Zitronenkuchen
				Zitronentorte
			`,
			frozen: `
				Ben & Jerry’s
				Ben & Jerry’s Eis
				Calippo
				Coppenrath
				Cornetto
				Eimer Eis
				Eisbecher Erdbeer
				Frozen Yogurt
				Häagen-Dazs
				Langnese Eis
				Magnum
				Packung Eis
				Solero
				Stieleis
			`,
			dry: `
				100 g Zartbitter
				2 Tafeln Schokolade
				After Eight
				Apfelkompott
				Apfelmus Glas
				Bahlsen
				Balisto
				Belvita
				Bounty
				Brausepulver
				Celebrations
				Cheerios
				Chocapic
				Chupa Chups
				Coco Pops
				Corny
				Côte d’Or
				De Beukelaer
				Dickmann’s
				Digestive
				Dose Ananas
				Dr. Oetker Puddingpulver
				Duplo
				Eierlikör Pralinen
				Erdbeersoße
				Erdnussbutter crunchy
				Ferrero Rocher
				Frosties
				Fruittella
				Glas Honig
				Glas Marmelade
				Glas Nutella
				Haferflockenkekse
				Haferflockenriegel
				Hanuta
				Haribo Goldbären
				Himbeersoße
				Hollywood chewing-gum
				Honigkuchen
				Karamellsauce
				Karamellsoße
				Katjes
				Kellogg’s
				Kinder
				Kinder Bueno
				Kinder Maxi
				Kinder Schokolade
				Kinder Surprise
				Kinderriegel
				Kirschkompott
				KitKat
				Knoppers
				Kölln Müsli
				Krokant
				Leibniz
				Leibniz Butterkeks
				Leibniz Kekse
				Lindor
				Lindt
				Lindt Schokolade
				Lotus Speculoos
				M&M’s
				Maltesers
				Mandelkrokant
				Mandelsplitter
				Manner
				Maoam
				Mars
				Mentos
				Merci
				Milka
				Milka Schokolade
				Milky Way
				Mon Chéri
				Müsliriegel Erdbeer
				Müsly
				Nature Valley
				Nimm2
				Nippon
				Nudossi
				Nussecken
				Nusskrokant
				Oreo
				Ostereier
				Osterhase
				Päckchen Puddingpulver
				Packung Gummibärchen
				Packung Kekse
				Packung Schokolade
				Pck Puddingpulver
				Pfirsichkompott
				Prinzenrolle
				Quality Street
				Raffaello
				Ricola
				Riegel Müsli
				Riegel Schokolade
				Ritter Sport
				Schoko
				Schokobananen
				Schokoküsse
				Schokoladenkekse
				Schokoladensauce
				Schokoladensoße
				Schokoladenweihnachtsmann
				Schokolae
				Schokolate
				Schokoriegel Müsli
				Schokoriegel Nuss
				Schwartau
				Seitenbacher
				Skittles
				Smarties
				Snickers
				Special K
				Storck
				Stück Schokolade
				Tafel Milka
				Tafel Schokolade
				Tafel Zartbitter
				Tic Tac
				Toblerone
				Traubenzucker
				Trolli
				Tüte Gummibärchen
				Twix
				Vanillekipferl
				Wackelpudding Pulver
				Werther’s Echte
				Werther’s Original
				Yogurette
				Zentis
				Zimtsterne
				Zwetschgenkompott
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Cashewkerne', quantity: 200, unit: 'g', container: 'packet', aliases: ['Cashews', 'Cashewnüsse'] },
			{ name: 'Erdnüsse', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Grüne Oliven', quantity: 350, unit: 'g', container: 'jar', aliases: ['Oliven'] },
			{ name: 'Haselnüsse', quantity: 200, unit: 'g', container: 'packet', aliases: ['gemahlene Haselnüsse'] },
			{ name: 'Hummus', quantity: 200, unit: 'g', state: 'fresh' },
			{ name: 'Kartoffelchips', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Chips'] },
			{ name: 'Mandeln', quantity: 200, unit: 'g', container: 'packet' },
			{ name: 'Tzatziki', quantity: 200, unit: 'g', state: 'fresh', aliases: ['Zaziki'] },
			{ name: 'Walnüsse', quantity: 200, unit: 'g', container: 'packet', aliases: ['Walnusskerne'] },
		],
		names: {
			dry: `
				Beef Jerky
				Blanchierte Mandeln
				Chiasamen
				Erdnussflips
				Flips
				Geröstete Erdnüsse
				Kalamata Oliven
				Krabbenchips
				Kürbiskerne
				Leinsamen
				Lupinenkerne
				Macadamia
				Macadamianüsse
				Mikrowellenpopcorn
				Nachos
				Oliven entsteint
				Paprikachips
				Paranüsse
				Pekannüsse
				Pinienkerne
				Pistazien
				Popcorn
				Reiscracker
				Salzerdnüsse
				Salzgebäck
				Salzstangen
				Schwarze Oliven
				Sesam
				Sesamsamen
				Sonnenblumenkerne
				Tacochips
				Tortilla Chips
				Tortillachips
			`,
		},
		examples: {
			fresh: `
				Guacamole
			`,
			dry: `
				100 g Nüsse
				3D Bugles
				Brezelsticks
				Cheetos
				Chio Chips
				Cracker
				Doritos
				Funny-Frisch
				Glas Oliven
				Käsecracker
				Käsegebäck
				Käsestangen Snack
				Kokoschips
				Lay’s
				Lorenz
				Nic Nac’s
				Nussmischung
				Packung Chips
				Pringles
				Ritz
				Salzbrezeln
				Salzbrezelsticks
				Studentenfutter
				Studentenfutter gesalzen
				Tuc
				Tüte Chips
				Tüte Kartoffelchips
				Tüte Popcorn
				Tüte Salzstangen
				Tyrrells
				Ültje
				Zwiebelcrisps
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Apfelsaft', quantity: 1000, unit: 'mL', container: 'carton' },
			{ name: 'Apfelschorle', quantity: 1500, unit: 'mL', container: 'bottle' },
			{ name: 'Bier', quantity: 6, unit: 'piece', container: 'bottle', aliases: ['Pils', 'Weizenbier', 'Helles'] },
			{ name: 'Cola', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['Coca-Cola', 'Limo'] },
			{ name: 'Filterkaffee', quantity: 500, unit: 'g', container: 'packet', aliases: ['Kaffee', 'gemahlener Kaffee'] },
			{ name: 'Grüner Tee', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Grüntee'] },
			{ name: 'Kaffeebohnen', quantity: 1000, unit: 'g', container: 'packet', aliases: ['ganze Bohnen'] },
			{ name: 'Kaffeekapseln', quantity: 10, unit: 'piece', aliases: ['Kaffeepads'] },
			{ name: 'Kräutertee', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Limonade', quantity: 1500, unit: 'mL', container: 'bottle', aliases: ['Fanta', 'Sprite'] },
			{
				name: 'Mineralwasser',
				quantity: 1500,
				unit: 'mL',
				container: 'bottle',
				aliases: ['Sprudel', 'Sprudelwasser', 'Wasser'],
			},
			{ name: 'Orangensaft', quantity: 1000, unit: 'mL', container: 'carton', aliases: ['O-Saft'] },
			{ name: 'Rotwein', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['Wein'] },
			{ name: 'Schwarzer Tee', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Tee', 'Schwarztee'] },
			{ name: 'Sekt', quantity: 750, unit: 'mL', container: 'bottle', aliases: ['Prosecco'] },
			{ name: 'Weißwein', quantity: 750, unit: 'mL', container: 'bottle' },
		],
		names: {
			fresh: `
				Ayran
				Buttermilchgetränk
				Frischer Orangensaft
				Molke
				Multivitamin Smoothie
				Orangensaft frisch
				Smoothie
			`,
			dry: `
				Alkoholfreies Bier
				Alsterwasser
				Amaretto
				Ananassaft
				Apfelsaft naturtrüb
				Apfelwein
				Armagnac
				Bier alkoholfrei
				Bitter Lemon
				Brandy
				Cappuccino
				Caro Kaffee
				Cassis
				Cava
				Chai
				Champagner
				Chardonnay
				Cidre
				Cognac
				Cola Zero
				Craft Bier
				Direktsaft
				Earl Grey
				Eierlikör
				Eistee
				Eistee Pfirsich
				Energy Drink
				Energydrink
				Entkoffeinierter Kaffee
				Erdbeersirup
				Espresso
				Espressobohnen
				Fencheltee
				Feuerzangenbowle
				Früchtetee
				Fruchtsirup
				Gemüsesaft
				Getreidekaffee
				Gin
				Ginger Ale
				Ginger Beer
				Glühwein
				Glühweinbasis
				Grapefruitsaft
				Grauburgunder
				Grenadine
				Hagebuttentee
				Heiße Schokolade
				Himbeersirup
				Holundersaft
				Holundersirup
				Hugo
				Ingwerbier
				Ingwertee
				Instantkaffee
				isotonisches Getränk
				Johannisbeersaft
				Johannisbeersirup
				Kaffee gemahlen
				Kaffee-Pads
				Kaffeepulver
				Kakaogetränk
				Kamillentee
				Karottensaft
				Kirschsaft
				Kirschsirup
				Kirschwasser
				Kokoswasser
				Kombucha
				Korn
				Kräuterlikör
				Leitungswasser
				Likör
				Limoncello
				Lindenblütentee
				Löslicher Kaffee
				Malzbier
				Malzkaffee
				Mangosaft
				Matcha-Tee
				Merlot
				Met
				Mojito
				Molkegetränk
				Multivitamin Saft
				Multivitaminsaft
				Obstler
				Orangenlimonade
				Orangensaftkonzentrat
				Orangensirup
				Pfefferminztee
				Piña Colada
				Portwein
				Punsch
				Radler
				Riesling
				Rooibos
				Rooibostee
				Rosé
				Roséwein
				Rote Bete Saft
				Rum
				Saft
				Saftkonzentrat
				Sangria
				Sauvignon Blanc
				Schaumwein
				Schnaps
				Schorle
				Sherry
				Sirup
				Sirupkonzentrat
				Spätburgunder
				Spritz
				Stilles Wasser
				Teebeutel
				Tequila
				Tomatensaft
				Tonic
				Tonic Water
				Traubensaft
				Trinkschokolade
				Vermouth
				Weinbrand
				Weißbier
				Wermut
				Whiskey
				Whisky
				Wodka
				Zitronenlimonade
			`,
		},
		examples: {
			fresh: `
				Eiskaffee
				Latte macchiato
				Milchkaffee
				Wasser mit Zitrone
			`,
			frozen: `
				Beutel Eiswürfel
				Eiswürfel
				Eiswürfel Beutel
			`,
			dry: `
				1 Liter Saft
				1,5 Liter Wasser
				2 Liter Cola
				2 Liter Wasser
				3 Liter Wasser
				7Up
				Absolut
				Adelholzener
				Almdudler
				Aperol
				Apfelsaftschorle Flasche
				Apfelschorle Flasche
				Bacardi
				Baileys
				Ballantine’s
				Beck’s
				Bierkasten
				Bionade
				Bitburger
				Bombay Sapphire
				Brause Pulver
				Brausetablette
				Budweiser
				Cabernet Sauvignon
				Campari
				Capri-Sun
				Captain Morgan
				Carlsberg
				Caro
				Chianti
				Club-Mate
				Coca
				Coca Zero
				Coca-Cola Light
				Cointreau
				Corona
				Dallmayr
				Desperados
				Dolce Gusto
				Dornfelder
				Dose Bier
				Dose Cola
				Eistee Pfirsich Dose
				Eistee Zitrone
				Erdinger
				Evian
				Flasche Rum
				Flasche Sekt
				Flasche Wasser
				Flasche Wein
				Fritz-Kola
				Fuze Tea
				Gatorade
				Gerolsteiner
				Get 27
				Gewurztraminer
				Gordon’s
				Grand Marnier
				Granini
				Guinness
				Hafermilch-Schokodrink
				Hard Seltzer
				Havana Club
				Heineken
				Hohes C
				Holunderlimonade
				Holundersaft Konzentrat
				Illy
				Innocent
				Jack Daniel’s
				Jacobs
				Jacobs Krönung
				Jägermeister
				Johannisbeersaft Konzentrat
				Johnnie Walker
				Kaba
				Kaffeekonzentrat
				Kakaopulver Schoko
				Kasten Bier
				Kasten Wasser
				Kirschlikör
				Kiste Bier
				Kiste Limo
				Kokoswasser Tetra
				Krombacher
				Kronenbourg
				Kusmi Tea
				Lambrusco
				Lavazza
				Leffe
				Lipton
				Lipton Ice Tea
				Malibu
				Malzmilch
				Martini
				Melitta Kaffee
				Meßmer
				Mezzo Mix
				Mogu Mogu
				Monster Energy
				Müller-Thurgau
				Multivitamin Saftschorle
				Nescafé
				Nespresso
				Nesquik
				Nestea
				Ovomaltine
				Päckchen Kaffee
				Päckchen Tee
				Packung Kaffee
				Packung Tee
				Passoã
				Paulaner
				Pepsi
				Pepsi Max
				Peroni
				Perrier
				Pflaumensaft
				Pinot grigio
				Pinot noir
				Porto
				Powerade
				Preiselbeersaft
				Punica
				Ramune
				Red Bull
				Reiswein
				Rioja
				Rotkäppchen Sekt
				Sake
				San Pellegrino
				Sauvignon
				Schokoladenpulver
				Schokopulver
				Schweppes
				Senseo
				Sixpack Bier
				Sixpack Wasser
				Smirnoff
				Spezi
				Sprudelwasser Zitrone
				Starbucks
				Stella Artois
				Syrah
				Tassimo
				Tchibo
				Teekanne
				Traubenlimonade
				Tropicana
				Twinings
				Valensina
				Vittel
				Volvic
				Volvic Tee
				Vöslauer
				Warsteiner
				Weißburgunder
				Zitronenlikör
				Zitronensaft
				Zitronensaft Flasche
				Zitronensirup
				Zitronentee
				Zitronenwasser
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Alufolie', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Backpapier', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Frischhaltefolie', quantity: 1, unit: 'piece', container: 'roll' },
			{ name: 'Gefrierbeutel', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Kaffeefilter', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Filtertüten'] },
			{
				name: 'Küchenrolle',
				quantity: 1,
				unit: 'piece',
				container: 'roll',
				aliases: ['Küchenpapier', 'Küchentücher'],
			},
			{ name: 'Müllbeutel', quantity: 1, unit: 'piece', container: 'packet', aliases: ['Müllsäcke'] },
			{
				name: 'Schwämme',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['Schwamm', 'Topfschwämme', 'Spülschwämme'],
			},
			{ name: 'Seife', quantity: 1, unit: 'piece', aliases: ['Handseife'] },
			{
				name: 'Spülmaschinentabs',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['Geschirrspültabs', 'Spülmaschinensalz'],
			},
			{ name: 'Spülmittel', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Taschentücher', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Toilettenpapier', quantity: 1, unit: 'piece', container: 'roll', aliases: ['Klopapier'] },
			{ name: 'Waschmittel', quantity: 1, unit: 'piece', container: 'bottle' },
			{ name: 'Zahnpasta', quantity: 1, unit: 'piece', aliases: ['Zahncreme'] },
		],
		names: {
			dry: `
				Abfallbeutel
				Abflussreiniger
				Alkoholtester
				Allzweckreiniger
				Aluminiumfolie
				Ameisenspray
				Anzündwürfel
				Aspirin
				ätherische Öle
				Augentropfen
				Babyflaschen
				Babypuder
				Babywindeln
				Backförmchen
				Backofenreiniger
				Badematte
				Badetücher
				Badreiniger
				Batterien
				Batterien AA
				Batterien AAA
				Batteriezellen
				Besen
				Bettdecke
				Bettwäsche
				Binden
				Bindfaden
				Blasenpflaster
				Bleistift
				Blumen
				Blumendünger
				Blumenerde
				Blumenstrauß
				Blumentopf
				Bodenreiniger
				Bodylotion
				Bratfolie
				Bratpfanne
				Brennholz
				Briefumschläge
				Briketts
				Büroklammern
				Christbaumkugeln
				Colorwaschmittel
				Conditioner
				Damenbinden
				Deo
				Deodorant
				Deostift
				Desinfektionsmittel
				Dosenöffner
				Druckerpapier
				Druckerpatrone
				Dübel
				Duftkerzen
				Duftspender
				Dünger
				Duschbad
				Duschgel
				Eimer
				Einmachgläser
				Einmachgummis
				Einmachzange
				Einweckgläser
				Einwegbecher
				Einwegbesteck
				Einweggeschirr
				Einweghandschuhe
				Enteiser
				Entfetter
				Enthaarungscreme
				Entkalker
				Entkalkungsmittel
				Essigreiniger
				Eyeliner
				Feinwaschmittel
				Fensterreiniger
				Fettlöser
				Feuchttücher
				Feuchttücher Baby
				Feuerzeug
				Fieberthermometer
				Filterpatronen
				Fischfutter
				Fleckensalz
				Fliegenfalle
				Fliegenspray
				Flohhalsband
				Flüssigseife
				Flüssigwaschmittel
				Frostschutz
				Gartenhandschuhe
				Gefrierdosen
				Gelbe Säcke
				Geschenkpapier
				Geschirrspülertabs
				Geschirrspülmittel
				Geschirrtücher
				Gesichtscreme
				Glasreiniger
				Glühbirne
				Glühbirnen
				Grassamen
				Grillanzünder
				Grillkohle
				Grillpapier
				Gummibänder
				Gummihandschuhe
				Haargel
				Haargummis
				Haarspülung
				Halstabletten
				Handcreme
				Haushaltshandschuhe
				Haushaltspapier
				Hautcreme
				Heft
				Heu
				Holzpellets
				Holzspieße
				Hundefutter
				Hundekuchen
				Hundeleckerli
				Hundeleine
				Hundenassfutter
				Hustensaft
				Hygienetücher
				Ibuprofen
				Imprägnierspray
				Inkontinenzeinlagen
				Insektenschutzmittel
				Insektenspray
				Kabelbinder
				Kaffeemaschinenentkalker
				Kalkentferner
				Kaltwachsstreifen
				Kanarienfutter
				Kaninchenfutter
				Katzenfutter
				Katzenklumpstreu
				Katzennassfutter
				Katzenstreu
				Kehrschaufel
				Kernseife
				Kerzen
				Kerzenständer
				Klammern
				Klarsichtfolie
				Klarspüler
				Klebeband
				Kleber
				Klebestreifen
				Kleiderbügel
				Kleintierstreu
				Knopfzellen
				Kochlöffel
				Kohle
				Kompost
				Kondome
				Kontaktlinsen
				Kontaktlinsenflüssigkeit
				Kopfhörer
				Kopfkissen
				Körperlotion
				Kosmetiktücher
				Kristallsoda
				Kronkorken
				Küchenhandtücher
				Küchenreiniger
				Küchenschere
				Kugelschreiber
				Kühlerfrostschutz
				Ladegerät
				Läuseshampoo
				LED-Lampe
				Lederpflege
				Lichterkette
				Lidschatten
				Lippenbalsam
				Lippenstift
				Luftballons
				Lufterfrischer
				Magnesiumtabletten
				Make-up
				Massageöl
				Matratzenschoner
				Mausefallen
				Menstruationstasse
				Microfasertücher
				Möbelpolitur
				Mopp
				Motoröl
				Mottenkugeln
				Mottenschutz
				Mückenspray
				Muffinförmchen
				Müllbeutel 60 Liter
				Mülleimerbeutel
				Mundspülung
				Nagelfeile
				Nagellack
				Nagellackentferner
				Nahrungsergänzungsmittel
				Nasenspray
				Nasentropfen
				Nassrasierer
				Notizbuch
				Papierförmchen
				Papierhandtücher
				Papierservietten
				Papiertaschentücher
				Pappbecher
				Pappteller
				Paracetamol
				Parfüm
				Parkettreiniger
				Periodenunterwäsche
				Pfanne
				Pfannenwender
				Pflanzenerde
				Pflaster
				Pflegetücher
				Pinzette
				Plastikbecher
				Plastikbesteck
				Plastikteller
				Post-it
				Putzlappen
				Putztücher
				Rasensamen
				Rasierer
				Rasiergel
				Rasierklingen
				Rasierschaum
				Rattengift
				Raumspray
				Regenschirm
				Reinigungstabs
				Restmüllbeutel
				Rohrreiniger
				Rouge
				Scheibenreiniger
				Scheibenwischer
				Schere
				Scheuermilch
				Scheuerpulver
				Scheuerschwamm
				Schmerztabletten
				Schmierseife
				Schneckenkorn
				Schneebesen
				Schneeschaufel
				Schnuller
				Schnur
				Schrauben
				Schraubgläser
				Schreibpapier
				Schuhcreme
				Schuhputzmittel
				Schwammtuch
				Schwangerschaftstest
				Seifenspender
				Selbstbräuner
				Servietten
				Shampoo
				Silikon
				Slipeinlagen
				Socken
				Sonnenbrille
				Sonnencreme
				Sonnenmilch
				Speicherkarte
				Spielzeug
				Spüli
				Spüllappen
				Spülmaschinenpflege
				Spülmittel Zitrone
				Spülschwamm
				Stahlwolle
				Staubtücher
				Stifte
				Stilleinlagen
				Streichhölzer
				Streusalz
				Strohhalme
				Strumpfhose
				T-Shirt
				Tampons
				Taschenrechner
				Teelichter
				Thermoskanne
				Toilettenpapier 3-lagig
				Tomatensamen
				Topfreiniger
				Trinkhalme
				Trockenfutter Hund
				Universalreiniger
				Unkrautvernichter
				Unterwäsche
				USB-Stick
				Vakuumbeutel
				Verbandsmaterial
				Verlängerungskabel
				Vitamintabletten
				Vogelfutter
				Vollwaschmittel
				Wärmflasche
				Wäscheklammern
				Waschgel
				Waschlappen
				Waschmaschinenreiniger
				Waschmittelpulver
				Waschpulver
				Waschpulver Color
				Waschtabs
				Wasserfilter
				Watte
				Wattepads
				Wattestäbchen
				WC-Reiniger
				WC-Stein
				Weichspüler
				Weichspüler Konzentrat
				Weihnachtsbaum
				Wimperntusche
				Windeln
				Wischmopp
				Wischtücher
				Wundpflaster
				Wundschutzcreme
				Zahnbürste
				Zahnbürsten
				Zahnseide
				Zahnstocher
				Zahnstocher Holz
				Zigaretten
			`,
		},
		examples: {
			dry: `
				2 Rollen Küchenpapier
				Air Wick
				Ajax
				Alufolie Toppits
				Always
				Ambi Pur
				Anspitzer
				Ariel
				Aschenbecher
				Aspirin Complex
				Auflaufform
				Avène
				Axe
				Babyphone
				Backform
				Badeanzug
				Bademantel
				Balea
				Barbie
				Baygon
				Bebe Creme
				Bepanthen
				Besteck
				Bettbezug
				BH
				Bic
				Biff
				Bilderrahmen
				Blend-a-med
				Blutdruckmessgerät
				Bohrmaschine
				Boxershorts
				Bref
				Brettspiel
				Brita Filter
				Brita Kartuschen
				Buch
				Bügelbrett
				Bügeleisen
				Calgon
				Carmex
				CeraVe
				Cesar
				Chappi
				Colgate
				Coral
				Dash
				Denkmit
				Der General
				Domestos
				Dontodent
				Dove
				Dr. Beckmann
				Drei Wetter Taft
				Duracell
				Duschdas
				Edding
				Einlegesohlen
				Elmex
				Elseve
				Energizer
				Etiketten
				Eucerin
				Fa Duschgel
				Farbe
				Felix Katzenfutter
				Finish
				Finish Tabs
				Frischhaltedosen
				Frischhaltefolie Glad
				Frolic
				Frosch
				Frosch Spülmittel
				Futternapf
				Garnier
				Gartenschere
				Gartenschlauch
				Gefrierbeutel Toppits
				Geldbeutel
				Geranien
				Geschenkband
				Geschenkkarte
				Gesichtsmaske
				Gesichtswasser
				Glad Frischhaltefolie
				Glade
				Gläser
				Gleitgel
				Gliss Kur
				Gourmet Katzenfutter
				Guhl
				Haarbürste
				Haarkur
				Haarspray
				Hakle
				Hakle Toilettenpapier
				Hammer
				Handschuhe
				Hansaplast
				Hausschuhe
				Head & Shoulders
				Heizlüfter
				Hemd
				Hipp Babysanft
				Hose
				Hot Wheels
				Huggies
				iPhone
				Jacke
				Jeans
				Kalender
				Kamm
				Katzenstreu Catsan
				Kauknochen
				Kissen
				Klebehaken
				Kleenex
				Kleid
				Knete
				Kniebandage
				Kochtopf
				Koffer
				Kratzbaum
				künstliche Nägel
				Kuscheltier
				Kuschelweich
				L’Oréal
				La Roche-Posay
				Labello
				Lampe
				Lätzchen
				Leggings
				Lego
				Leifheit
				Leiter
				Lenor
				Lesebrille
				Lineal
				Listerine
				Luftentfeuchter
				Malbuch
				Malerkrepp
				Mantel
				Matratze
				Maybelline
				Meister Proper
				Messer
				Mixer
				Mr. Proper
				Mülleimer
				Mütze
				Nägel
				Nähset
				Nana
				Nivea
				Nivea Creme
				Nurofen
				O.B. Tampons
				Odol
				Oral-B
				Ordner
				Packung Müllbeutel
				Packung Taschentücher
				Palmolive
				Pampers
				Pantene
				Parodontax
				Pattex
				Pedigree
				Peeling
				Penaten
				Persil
				Persil Waschmittel
				Perwoll
				Philips Hue
				Pillendose
				Pinsel
				Platzset
				Playmobil
				Pril
				Pritt
				Pullover
				Puppe
				Puzzle
				Radiergummi
				Raid
				Rasierwasser
				Räucherstäbchen
				Rexona
				Rock
				Rolle Alufolie
				Rolle Frischhaltefolie
				Rolle Klopapier
				Rolle Küchenpapier
				Rosen
				Rucksack
				Sagrotan
				Salatschüssel
				Sanex
				Schal
				Schauma
				Schlafanzug
				Schneidebrett
				Schnürsenkel
				Schulranzen
				Schürze
				Scotch-Brite
				Sensodyne
				Serum
				Sheba
				Sidolin
				Sieb
				Signal
				Skip
				Somat
				Spachtelmasse
				Spannbettlaken
				Spee
				Spiegel
				Spielkarten
				Spontex
				Stabilo
				Steckdosenleiste
				Syoss
				Tacker
				Tampax
				Taschenlampe
				Tassen
				Teller
				Tempo
				Teppichreiniger
				Tesa
				Tesafilm
				Textmarker
				Timotei
				Tipp-Ex
				Tischdecke
				Toaster
				Topflappen
				Topfpflanze
				Toppits
				Trinkflasche
				Trockenshampoo
				Tupperware
				Turnschuhe
				Uhr
				Uhu Kleber
				Unterhosen
				Varta
				Veet
				Ventilator
				Vibrator
				Vichy
				Vileda
				Vorhänge
				Wäschekorb
				Wäscheständer
				Wasserkocher
				WC-Ente
				WD-40
				Wecker
				Weichspüler Lenor
				Weihnachtsstern
				Weißer Riese
				Whiskas
				Wick VapoRub
				Wilkinson
				Wolldecke
				Zeitschrift
				Zewa
				Ziploc
			`,
		},
	},
};
