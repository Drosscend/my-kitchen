import type { ProductList } from '#inventory/domain/product_dictionary/product_list';

export const brazilianProducts: ProductList = {
	vegetables: {
		usual: [
			{ name: 'Abóbora', quantity: 1000, unit: 'g', aliases: ['moranga', 'jerimum', 'abóbora cabotiá'] },
			{ name: 'Abobrinhas', quantity: 3, unit: 'piece' },
			{ name: 'Acelga', quantity: 1, unit: 'piece' },
			{ name: 'Agrião', quantity: 1, unit: 'piece' },
			{ name: 'Alface', quantity: 1, unit: 'piece', aliases: ['salada', 'alface crespa', 'alface americana'] },
			{ name: 'Alho', quantity: 3, unit: 'piece', aliases: ['cabeça de alho'] },
			{ name: 'Alho-poró', quantity: 1, unit: 'piece' },
			{ name: 'Batata-doce', quantity: 1000, unit: 'g' },
			{ name: 'Batatas', quantity: 1000, unit: 'g', aliases: ['batata inglesa'] },
			{ name: 'Berinjelas', quantity: 1, unit: 'piece' },
			{ name: 'Beterrabas', quantity: 4, unit: 'piece' },
			{ name: 'Brócolis', quantity: 1, unit: 'piece', aliases: ['brócolis ninja'] },
			{ name: 'Brócolis congelado', quantity: 300, unit: 'g', state: 'frozen' },
			{ name: 'Cebolas', quantity: 1000, unit: 'g' },
			{ name: 'Cebolas roxas', quantity: 3, unit: 'piece' },
			{ name: 'Cenouras', quantity: 500, unit: 'g' },
			{ name: 'Champignons frescos', quantity: 200, unit: 'g', aliases: ['cogumelo', 'cogumelo paris', 'champignon'] },
			{ name: 'Chuchu', quantity: 2, unit: 'piece' },
			{ name: 'Cogumelos shimeji', quantity: 200, unit: 'g', aliases: ['shimeji'] },
			{ name: 'Couve', quantity: 1, unit: 'piece', aliases: ['couve-manteiga'] },
			{ name: 'Couve-flor', quantity: 1, unit: 'piece' },
			{ name: 'Ervilhas congeladas', quantity: 300, unit: 'g', state: 'frozen', aliases: ['ervilha'] },
			{ name: 'Escarola', quantity: 1, unit: 'piece', aliases: ['chicória'] },
			{ name: 'Espinafre', quantity: 1, unit: 'piece' },
			{ name: 'Espinafre congelado', quantity: 300, unit: 'g', state: 'frozen' },
			{ name: 'Inhame', quantity: 1000, unit: 'g' },
			{ name: 'Legumes congelados', quantity: 300, unit: 'g', state: 'frozen', aliases: ['seleta de legumes'] },
			{ name: 'Mandioca', quantity: 1000, unit: 'g', aliases: ['aipim', 'macaxeira'] },
			{
				name: 'Mandioca congelada',
				quantity: 1000,
				unit: 'g',
				state: 'frozen',
				aliases: ['aipim congelado', 'macaxeira congelada'],
			},
			{ name: 'Mandioquinha', quantity: 500, unit: 'g', aliases: ['batata-baroa', 'cenoura amarela'] },
			{ name: 'Milho verde', quantity: 3, unit: 'piece', aliases: ['espiga de milho'] },
			{ name: 'Pepinos', quantity: 2, unit: 'piece', aliases: ['pepino japonês'] },
			{
				name: 'Pimentões',
				quantity: 3,
				unit: 'piece',
				aliases: ['pimentão', 'pimentão verde', 'pimentão vermelho', 'pimentão amarelo'],
			},
			{ name: 'Quiabo', quantity: 300, unit: 'g' },
			{ name: 'Rabanetes', quantity: 1, unit: 'piece' },
			{ name: 'Repolho', quantity: 1, unit: 'piece' },
			{ name: 'Repolho roxo', quantity: 1, unit: 'piece' },
			{ name: 'Rúcula', quantity: 1, unit: 'piece' },
			{ name: 'Tomates', quantity: 1000, unit: 'g', aliases: ['tomate italiano'] },
			{ name: 'Tomates-cereja', quantity: 300, unit: 'g', aliases: ['tomatinho', 'tomate-uva'] },
			{ name: 'Vagem', quantity: 300, unit: 'g', aliases: ['feijão-vagem'] },
		],
		names: {
			fresh: `
				abóbora japonesa
				abóbora menina
				abóbora moranga
				abobrinha italiana
				acelga chinesa
				aipo
				alcachofra
				alface roxa
				alho descascado
				almeirão
				aspargo
				batata bolinha
				batata-yacon
				brócolos
				broto de bambu
				broto de feijão
				cará
				cebola branca
				cenoura ralada
				cogumelo shiitake
				couve kale
				couve-de-bruxelas
				ervilha fresca
				ervilha torta
				funcho
				jiló
				mandioca descascada
				maxixe
				mix de folhas
				nabo
				ora-pro-nóbis
				palmito pupunha fresco
				pimenta dedo de moça
				pimenta malagueta
				repolho branco
				repolho verde
				salsão
				serralha
				shiitake
				taioba
				tomate caqui
				tomate grape
				vagem fina
			`,
			frozen: `
				cebola congelada
				cogumelo congelado
				couve-flor congelada
				cubos de abóbora congelados
				milho verde congelado
				mix de legumes congelado
				vagem congelada
			`,
		},
		examples: {
			frozen: `
				feijão verde congelado
			`,
		},
	},
	fruits: {
		usual: [
			{ name: 'Abacates', quantity: 1, unit: 'piece' },
			{ name: 'Abacaxi', quantity: 1, unit: 'piece', aliases: ['ananás'] },
			{ name: 'Açaí', quantity: 1000, unit: 'g', state: 'frozen', aliases: ['polpa de açaí'] },
			{ name: 'Ameixas', quantity: 500, unit: 'g' },
			{ name: 'Avocados', quantity: 2, unit: 'piece' },
			{ name: 'Bananas', quantity: 6, unit: 'piece', aliases: ['banana-prata', 'banana-nanica'] },
			{ name: 'Bananas-da-terra', quantity: 3, unit: 'piece' },
			{ name: 'Caquis', quantity: 4, unit: 'piece' },
			{ name: 'Coco verde', quantity: 1, unit: 'piece', aliases: ['coco'] },
			{ name: 'Frutas vermelhas congeladas', quantity: 300, unit: 'g', state: 'frozen' },
			{ name: 'Goiabas', quantity: 4, unit: 'piece' },
			{ name: 'Kiwis', quantity: 4, unit: 'piece' },
			{ name: 'Laranjas', quantity: 1000, unit: 'g', aliases: ['laranja-pera'] },
			{ name: 'Limões', quantity: 6, unit: 'piece', aliases: ['limão', 'limão-taiti'] },
			{ name: 'Maçãs', quantity: 6, unit: 'piece' },
			{ name: 'Mamão', quantity: 1, unit: 'piece', aliases: ['papaia', 'mamão formosa'] },
			{ name: 'Mangas', quantity: 2, unit: 'piece' },
			{ name: 'Maracujás', quantity: 4, unit: 'piece' },
			{ name: 'Melancia', quantity: 1, unit: 'piece' },
			{ name: 'Melão', quantity: 1, unit: 'piece' },
			{ name: 'Mirtilos', quantity: 125, unit: 'g', aliases: ['blueberry'] },
			{ name: 'Morangos', quantity: 250, unit: 'g' },
			{ name: 'Peras', quantity: 4, unit: 'piece' },
			{ name: 'Pêssegos', quantity: 4, unit: 'piece' },
			{ name: 'Polpa de fruta', quantity: 400, unit: 'g', state: 'frozen', aliases: ['polpa'] },
			{ name: 'Tâmaras', quantity: 200, unit: 'g', state: 'dry' },
			{ name: 'Tangerinas', quantity: 6, unit: 'piece', aliases: ['mexerica', 'bergamota', 'ponkan'] },
			{ name: 'Uvas', quantity: 500, unit: 'g' },
			{ name: 'Uvas-passas', quantity: 100, unit: 'g', state: 'dry', aliases: ['passas'] },
		],
		names: {
			fresh: `
				abacaxi havaí
				abacaxi pérola
				acerola
				amora
				banana maçã
				cajá
				caju
				carambola
				cereja
				damasco
				figo
				framboesa
				fruta-do-conde
				graviola
				jabuticaba
				laranja baía
				laranja lima
				lichia
				lima da pérsia
				limão siciliano
				maca fuji
				maçã gala
				maçã verde
				mamão papaia
				marmelo
				pera d’água
				pera nashi
				pera williams
				physalis
				pitanga
				pitaya
				romã
				tangerina ponkan
				umbu
				uva itália
				uva rosada
				uva thompson
				uva verde
			`,
			frozen: `
				abacaxi congelado
				açaí congelado
				amora congelada
				cereja congelada
				manga congelada
				mirtilo congelado
				morango congelado
				pêssego congelado
				polpa de açaí congelada
				polpa de cajá congelada
				polpa de fruta congelada
				polpa de goiaba congelada
				polpa de maracujá congelada
			`,
			dry: `
				ameixa seca
				banana passa
				coco seco
				cranberry seco
				damasco seco
				figo seco
				goji berry
				maçã desidratada
				tâmaras medjool
				tamarindo
				uva-passa branca
			`,
		},
		examples: {},
	},
	meat: {
		usual: [
			{ name: 'Acém', quantity: 1000, unit: 'g' },
			{ name: 'Alcatra', quantity: 1000, unit: 'g' },
			{ name: 'Bacon', quantity: 250, unit: 'g', aliases: ['toucinho'] },
			{ name: 'Bifes', quantity: 500, unit: 'g', aliases: ['bife'] },
			{ name: 'Bisteca suína', quantity: 1000, unit: 'g', aliases: ['bisteca', 'costeleta de porco'] },
			{ name: 'Calabresa', quantity: 400, unit: 'g', aliases: ['linguiça calabresa'] },
			{ name: 'Carne moída', quantity: 500, unit: 'g', aliases: ['patinho moído'] },
			{ name: 'Carne para panela', quantity: 1000, unit: 'g', aliases: ['carne de panela', 'músculo'] },
			{ name: 'Carne-seca', quantity: 500, unit: 'g', state: 'dry', aliases: ['charque', 'carne de sol', 'jabá'] },
			{ name: 'Contrafilé', quantity: 1000, unit: 'g' },
			{ name: 'Costela bovina', quantity: 1000, unit: 'g', aliases: ['costela'] },
			{ name: 'Costelinha suína', quantity: 1000, unit: 'g', aliases: ['costelinha'] },
			{ name: 'Coxão mole', quantity: 1000, unit: 'g', aliases: ['chã de dentro'] },
			{ name: 'Coxas de frango', quantity: 1000, unit: 'g', aliases: ['coxa e sobrecoxa', 'coxinha da asa'] },
			{ name: 'Fígado bovino', quantity: 500, unit: 'g', aliases: ['fígado'] },
			{ name: 'Filé mignon', quantity: 1000, unit: 'g' },
			{ name: 'Fraldinha', quantity: 1000, unit: 'g' },
			{ name: 'Frango inteiro', quantity: 1, unit: 'piece', aliases: ['galinha'] },
			{ name: 'Hambúrgueres', quantity: 672, unit: 'g', state: 'frozen', aliases: ['hambúrguer'] },
			{ name: 'Linguiça toscana', quantity: 1000, unit: 'g', aliases: ['linguiça', 'linguiça de churrasco'] },
			{ name: 'Lombo suíno', quantity: 1000, unit: 'g', aliases: ['lombo'] },
			{ name: 'Mortadela', quantity: 200, unit: 'g' },
			{ name: 'Paio', quantity: 300, unit: 'g' },
			{ name: 'Peito de frango', quantity: 1000, unit: 'g', aliases: ['frango', 'filé de frango', 'peito desossado'] },
			{ name: 'Peito de peru', quantity: 200, unit: 'g', aliases: ['peru'] },
			{ name: 'Pernil suíno', quantity: 1000, unit: 'g', aliases: ['pernil'] },
			{ name: 'Picanha', quantity: 1000, unit: 'g' },
			{ name: 'Presunto', quantity: 200, unit: 'g', aliases: ['presunto cozido'] },
			{ name: 'Presunto cru', quantity: 100, unit: 'g', aliases: ['parma'] },
			{ name: 'Salame', quantity: 100, unit: 'g' },
			{ name: 'Salsichas', quantity: 500, unit: 'g' },
			{ name: 'Sobrecoxas de frango', quantity: 1000, unit: 'g' },
		],
		names: {
			fresh: `
				apresuntado
				asa de frango
				bacon defumado em fatias
				bacon em cubos
				bife de chorizo
				bife de costela
				bochecha de boi
				bresaola
				carne de carneiro
				carne de porco
				codorna
				coelho
				copa
				coração de frango
				cordeiro
				costela de carneiro
				costela de porco
				costela suína
				coxa de frango desossada
				coxa de pato
				coxão duro
				cupim
				dobradinha
				foie gras
				frango caipira
				frango resfriado
				galinha-d’angola
				língua de boi
				linguiça de frango
				lombinho defumado
				lombo canadense
				maminha
				moela
				morcela
				mortadela defumada
				paleta de cordeiro
				paleta suína
				pastrami
				patê de frango
				patinho
				pato
				pé de porco
				peito de pato
				peito de peru defumado
				peito de peru fatiado
				picanha em cubos
				picanha suína
				presunto de peru
				presunto fatiado
				presunto parma
				rabada
				salame italiano
				salsichão
				sobrecoxa
				sobrecoxa desossada
			`,
			frozen: `
				almôndega congelada
				frango congelado
				hamburguer bovino congelado
				hambúrguer congelado
				hambúrguer de frango congelado
				peito de frango congelado
				picanha congelada
			`,
		},
		examples: {
			fresh: `
				asinha de frango temperada
				bacon em fatias 200g
				bife de panela
				calabresa fatiada
				costela bovina em cubos
				costela de porco defumada
				costela suína em pedaços
				linguiça de churrasco pacote
				mortadela em cubos
				mortadela fatiada 200g
				peito de frango temperado
				peito de peru de 1kg
				pele de porco
				pernil desossado
				presunto de peru fatiado 200g
				salame fatiado
				salsicha de frango
			`,
			frozen: `
				almôndega de carne congelada
				bife de alcatra congelado
				frango congelado a granel
				hambúrguer de carne 180g
				hambúrguer de picanha
				sobrecoxa desossada congelada
			`,
			dry: `
				carne de charque
				carne seca desfiada
				torresmo
				torresmo de pele
			`,
		},
	},
	fish: {
		usual: [
			{ name: 'Atum fresco', quantity: 300, unit: 'g' },
			{ name: 'Bacalhau', quantity: 1000, unit: 'g', state: 'dry' },
			{ name: 'Camarão', quantity: 400, unit: 'g', state: 'frozen' },
			{ name: 'Filés de merluza', quantity: 500, unit: 'g', state: 'frozen', aliases: ['merluza'] },
			{ name: 'Filés de pescada', quantity: 500, unit: 'g', aliases: ['pescada'] },
			{ name: 'Filés de tilápia', quantity: 500, unit: 'g', aliases: ['tilápia'] },
			{ name: 'Kani', quantity: 200, unit: 'g' },
			{ name: 'Salmão', quantity: 500, unit: 'g', aliases: ['filé de salmão'] },
			{ name: 'Salmão defumado', quantity: 100, unit: 'g' },
			{ name: 'Sardinhas frescas', quantity: 500, unit: 'g' },
		],
		names: {
			fresh: `
				anchova
				arraia
				bacalhau dessalgado
				badejo
				cação
				camarão descascado
				caranguejo
				cavala
				corvina
				dourada
				dourado
				escargot
				garoupa
				lagosta
				lagostim
				linguado
				lula
				matrinxã
				mexilhão
				namorado
				ostras
				ovas de lumpo
				peixe defumado
				peixe para moqueca
				peixe-espada
				pescadinha
				pintado
				pirarucu
				polvo
				posta de salmão
				robalo
				siri
				surimi
				tainha
				tamboril
				truta
				truta defumada
				tucunaré
				vieiras
				vôngole
			`,
			frozen: `
				bacalhau congelado
				camarão congelado
				filé de merluza congelado
				filé de pescada congelado
				filé de tilápia congelado
				lula congelada
				mexilhão congelado
				peixe congelado
				pirarucu congelado
				polvo congelado
				sardinha congelada
			`,
			dry: `
				bacalhau salgado
				sardinha salgada
			`,
		},
		examples: {
			fresh: `
				peixe em postas
				posta de merluza
			`,
			frozen: `
				camarão cinza descascado
				iscas de peixe congeladas
			`,
		},
	},
	dairy: {
		usual: [
			{ name: 'Bebida de amêndoas', quantity: 1000, unit: 'mL', state: 'dry', aliases: ['leite de amêndoas'] },
			{ name: 'Bebida de aveia', quantity: 1000, unit: 'mL', state: 'dry', aliases: ['leite de aveia'] },
			{ name: 'Bebida de soja', quantity: 1000, unit: 'mL', state: 'dry', aliases: ['leite de soja'] },
			{ name: 'Chantilly', quantity: 250, unit: 'g' },
			{ name: 'Coalhada', quantity: 150, unit: 'g' },
			{ name: 'Cream cheese', quantity: 150, unit: 'g', aliases: ['philadelphia'] },
			{ name: 'Creme de leite', quantity: 200, unit: 'g', state: 'dry', aliases: ['creme de leite de caixinha'] },
			{ name: 'Creme de leite fresco', quantity: 500, unit: 'mL', aliases: ['nata'] },
			{ name: 'Iogurte grego', quantity: 4, unit: 'piece' },
			{ name: 'Iogurte natural', quantity: 170, unit: 'g' },
			{ name: 'Iogurtes', quantity: 4, unit: 'piece', aliases: ['danone'] },
			{ name: 'Kefir', quantity: 500, unit: 'mL' },
			{
				name: 'Leite',
				quantity: 1000,
				unit: 'mL',
				state: 'dry',
				aliases: ['leite integral', 'leite desnatado', 'leite semidesnatado', 'leite longa vida', 'leite de caixinha'],
			},
			{ name: 'Leite condensado', quantity: 395, unit: 'g', state: 'dry', aliases: ['leite moça'] },
			{ name: 'Leite de coco', quantity: 200, unit: 'mL', state: 'dry' },
			{ name: 'Leite em pó', quantity: 400, unit: 'g', state: 'dry', aliases: ['leite ninho'] },
			{ name: 'Leite fermentado', quantity: 6, unit: 'piece', aliases: ['yakult'] },
			{ name: 'Leite fresco', quantity: 1000, unit: 'mL', aliases: ['leite pasteurizado', 'leite de saquinho'] },
			{ name: 'Manteiga', quantity: 200, unit: 'g' },
			{ name: 'Margarina', quantity: 500, unit: 'g' },
			{ name: 'Mascarpone', quantity: 200, unit: 'g' },
			{ name: 'Muçarela', quantity: 200, unit: 'g', aliases: ['queijo', 'mussarela', 'queijo muçarela'] },
			{ name: 'Muçarela de búfala', quantity: 200, unit: 'g', aliases: ['mozzarella'] },
			{ name: 'Ovos', quantity: 12, unit: 'piece' },
			{ name: 'Queijo brie', quantity: 125, unit: 'g', aliases: ['brie'] },
			{ name: 'Queijo coalho', quantity: 300, unit: 'g' },
			{ name: 'Queijo cottage', quantity: 200, unit: 'g', aliases: ['cottage'] },
			{ name: 'Queijo feta', quantity: 200, unit: 'g', aliases: ['feta'] },
			{ name: 'Queijo gorgonzola', quantity: 150, unit: 'g', aliases: ['gorgonzola'] },
			{
				name: 'Queijo minas',
				quantity: 500,
				unit: 'g',
				aliases: ['queijo branco', 'queijo fresco', 'minas frescal', 'queijo minas padrão'],
			},
			{ name: 'Queijo parmesão', quantity: 200, unit: 'g', aliases: ['parmesão'] },
			{ name: 'Queijo prato', quantity: 200, unit: 'g' },
			{ name: 'Queijo provolone', quantity: 200, unit: 'g', aliases: ['provolone'] },
			{ name: 'Queijo ralado', quantity: 50, unit: 'g' },
			{ name: 'Requeijão', quantity: 200, unit: 'g', aliases: ['catupiry'] },
			{ name: 'Ricota', quantity: 400, unit: 'g' },
		],
		names: {
			fresh: `
				bebida láctea
				burrata
				creme de queijo
				creme de ricota
				iogurte de morango
				iogurte desnatado
				iogurte integral
				iogurte light
				leite de cabra
				manteiga com sal
				manteiga sem sal
				margarina com sal
				mozarela
				ovo de codorna
				ovo orgânico
				ovos brancos
				ovos caipira
				ovos de galinha
				panna cotta
				pecorino
				petit suisse
				queijo camembert
				queijo canastra
				queijo cheddar
				queijo colonial
				queijo cottage light
				queijo cremoso
				queijo de cabra
				queijo emmental
				queijo estepe
				queijo fatiado
				queijo gouda
				queijo halloumi
				queijo meia cura
				queijo minas frescal
				queijo minas meia cura
				queijo mussarela
				queijo mussarela de búfala
				queijo mussarela ralado
				queijo para raclette
				queijo parmesão ralado
				queijo reino
				queijo ricota
				queijo vegano
				requeijão cremoso
				requeijão light
				scamorza
				skyr
				sobremesa de soja
				sobremesa láctea
			`,
			dry: `
				leite de arroz
				leite de coco em pó
				leite em pó integral
				leite UHT
				manteiga de garrafa
			`,
		},
		examples: {
			fresh: `
				activia
				arroz doce
				catupiry de 200g
				cream cheese de 150g
				creme brulê
				creme de papaia
				creme de ricota de 200g
				curau de milho
				cx de ovo
				fatias de queijo prato 150g
				iogurte de 170g
				iogurte natural de 500g
				itambé
				manteiga de 200g
				manteiga em tablete
				margarina de 500g
				meia dúzia de ovos
				mousse de chocolate
				mousse de maracujá
				nata de 300g
				ovos de 1 dúzia
				ovos grandes
				ovos médios
				parmesão ralado
				pudim de leite condensado
				pudim de pão
				pudim de tapioca
				queijo cremoso de 200g
				queijo minas de 500g
				queijo mussarela de 500g
				queijo mussarela fatiado 150g
				queijo parmesão de 100g
				queijo prato em fatias
				queijo ralado de 100g
				requeijão de 200g
				ricota de 250g
				ricota fresca
				vigor iogurte
				yogurte
			`,
			dry: `
				bebida de aveia sem açúcar
				caixinha de leite de 1l
				creme de leite de 200g
				creme de leite de 300g
				leite condensado de 395g
				leite de 1 litro
				leite de 1l
				leite de amêndoas sem açúcar
				leite de caixinha 1l
				leite de coco de 200ml
				leite de coco de lata
				leite de soja sem açúcar
				leite em pó ninho
				leite itambé
				ninho
				piracanjuba
			`,
		},
	},
	bakery: {
		usual: [
			{ name: 'Açúcar', quantity: 1000, unit: 'g', state: 'dry', aliases: ['açúcar refinado', 'açúcar cristal'] },
			{ name: 'Açúcar de confeiteiro', quantity: 500, unit: 'g', state: 'dry' },
			{ name: 'Açúcar demerara', quantity: 1000, unit: 'g', state: 'dry' },
			{ name: 'Açúcar mascavo', quantity: 500, unit: 'g', state: 'dry' },
			{ name: 'Adoçante', quantity: 80, unit: 'mL', state: 'dry', aliases: ['stevia'] },
			{ name: 'Amido de milho', quantity: 200, unit: 'g', state: 'dry', aliases: ['maisena'] },
			{ name: 'Bisnaguinhas', quantity: 300, unit: 'g' },
			{ name: 'Broa', quantity: 1, unit: 'piece' },
			{ name: 'Cacau em pó', quantity: 200, unit: 'g', state: 'dry', aliases: ['cacau'] },
			{ name: 'Chocolate granulado', quantity: 130, unit: 'g', state: 'dry', aliases: ['granulado'] },
			{ name: 'Coco ralado', quantity: 100, unit: 'g', state: 'dry' },
			{ name: 'Croissants', quantity: 2, unit: 'piece' },
			{ name: 'Farinha de mandioca', quantity: 500, unit: 'g', state: 'dry' },
			{ name: 'Farinha de milho', quantity: 500, unit: 'g', state: 'dry', aliases: ['biju'] },
			{ name: 'Farinha de trigo', quantity: 1000, unit: 'g', state: 'dry', aliases: ['farinha', 'trigo'] },
			{ name: 'Farinha de trigo integral', quantity: 1000, unit: 'g', state: 'dry' },
			{ name: 'Fermento biológico', quantity: 10, unit: 'g', state: 'dry', aliases: ['fermento de pão'] },
			{ name: 'Fermento em pó', quantity: 100, unit: 'g', state: 'dry', aliases: ['fermento químico', 'fermento'] },
			{ name: 'Fubá', quantity: 500, unit: 'g', state: 'dry', aliases: ['polenta'] },
			{ name: 'Mistura para bolo', quantity: 400, unit: 'g', state: 'dry' },
			{ name: 'Pães de hambúrguer', quantity: 4, unit: 'piece', aliases: ['pão de hambúrguer'] },
			{ name: 'Pães de hot dog', quantity: 6, unit: 'piece', aliases: ['pão de hot dog', 'pão de cachorro-quente'] },
			{ name: 'Pão árabe', quantity: 1, unit: 'piece', container: 'packet', aliases: ['pão sírio', 'pão pita'] },
			{ name: 'Pão de forma', quantity: 1, unit: 'piece', aliases: ['pão de sanduíche'] },
			{ name: 'Pão de queijo', quantity: 400, unit: 'g', state: 'frozen' },
			{ name: 'Pão francês', quantity: 6, unit: 'piece', aliases: ['pão', 'pãozinho', 'pão de sal', 'cacetinho'] },
			{ name: 'Pão integral', quantity: 1, unit: 'piece' },
			{ name: 'Polvilho azedo', quantity: 500, unit: 'g', state: 'dry' },
			{ name: 'Polvilho doce', quantity: 500, unit: 'g', state: 'dry', aliases: ['goma', 'fécula de mandioca'] },
			{ name: 'Torradas', quantity: 142, unit: 'g', state: 'dry' },
			{ name: 'Tortillas', quantity: 1, unit: 'piece', container: 'packet', aliases: ['wrap', 'rap10'] },
		],
		names: {
			fresh: `
				babka
				bagel
				baguete
				blini
				brioche
				broa de milho
				ciabatta
				focaccia
				pandoro
				panini
				pão australiano
				pão de batata
				pão de centeio
				pão de forma com sementes
				pão de forma integral
				pão de forma light
				pão de forma sem casca
				pão de forma tradicional
				pão de hambúrguer integral
				pão de leite
				pão doce
				pão folha
				pão francês integral
				pão italiano
				pão multigrãos
				pão naan
				pão sovado
				rosca de reis
				tortilha de trigo
			`,
			frozen: `
				croissant congelado
				pão de alho congelado
				pão de queijo congelado
				pão de queijo pronto para assar
			`,
			dry: `
				ágar-ágar
				biscoito de arroz
				cristais de açúcar
				essência de baunilha
				extrato de baunilha
				farinha de amêndoas
				farinha de arroz
				farinha de aveia
				farinha de milho pré-cozida
				fécula de batata
				fermento biológico seco
				fermento de bolo
				fermento natural
				fermento químico em pó
				gelatina incolor
				goma xantana
				pão crocante
				torradinha
			`,
		},
		examples: {
			fresh: `
				broa de fubá
				pão de alho com queijo
				pão de forma caseiro
				pão de hambúrguer com gergelim
				pão de milho
				pão de queijo caseiro
				tortilha de milho
				tortilha integral
			`,
			frozen: `
				pão de queijo caseiro congelado
				pão de queijo industrializado
				pão de queijo sem glúten
				pão francês congelado
			`,
			dry: `
				bolinho de polvilho
				farinha d’água
				farinha de banana verde
				farinha de coco
				farinha de mandioca com cebola
				farinha de mandioca torrada
				farinha de milho amarela
				farinha de puba
				farinha de trigo 1kg
				farinha de trigo 5kg
				farinha de trigo com fermento
				farinha integral
				mistura para bolo de cenoura
				mistura para bolo de chocolate
				mistura para brownie
				mistura para pão de queijo
				mistura pra bolo
				pré-mistura para panqueca
				pré-mistura para pão de queijo
			`,
		},
	},
	meals: {
		usual: [
			{ name: 'Coxinhas', quantity: 10, unit: 'piece', aliases: ['salgadinho de festa'] },
			{ name: 'Empadão', quantity: 1, unit: 'piece', aliases: ['torta salgada'] },
			{
				name: 'Empanados de frango',
				quantity: 300,
				unit: 'g',
				state: 'frozen',
				aliases: ['nuggets', 'steak de frango'],
			},
			{ name: 'Esfihas', quantity: 6, unit: 'piece', aliases: ['esfirra'] },
			{ name: 'Lasanha congelada', quantity: 600, unit: 'g', state: 'frozen' },
			{ name: 'Massa de pastel', quantity: 500, unit: 'g', aliases: ['pastel'] },
			{ name: 'Massa de pizza', quantity: 1, unit: 'piece' },
			{ name: 'Massa folhada', quantity: 300, unit: 'g' },
			{ name: 'Pizza', quantity: 1, unit: 'piece' },
			{ name: 'Pizza congelada', quantity: 1, unit: 'piece', state: 'frozen' },
			{ name: 'Prato pronto', quantity: 1, unit: 'piece', aliases: ['marmita'] },
			{ name: 'Prato pronto congelado', quantity: 1, unit: 'piece', state: 'frozen', aliases: ['comida congelada'] },
			{ name: 'Quibes', quantity: 500, unit: 'g', state: 'frozen', aliases: ['quibe congelado'] },
			{ name: 'Sanduíche', quantity: 1, unit: 'piece' },
			{ name: 'Sopa fresca', quantity: 500, unit: 'g' },
			{ name: 'Sushi', quantity: 1, unit: 'piece' },
			{ name: 'Tofu', quantity: 250, unit: 'g' },
		],
		names: {
			fresh: `
				caldo verde
				canapés
				charuto de folha de uva
				creme de milho pronto
				escondidinho pronto
				falafel
				feijoada pronta
				gaspacho
				guioza
				hambúrguer vegano
				maionese de batata pronta
				massa para pizza
				mussaca
				pizza pronta
				risoto pronto
				rolinho primavera
				salada pronta
				salpicão pronto
				salsicha vegana
				samosa
				seitan
				sopa de abóbora pronta
				sopa de ervilha
				sopa de legumes
				tabule pronto
				tempeh
				tofu defumado
				tofu firme
			`,
			frozen: `
				coxinha congelada
				empada congelada
				empanado de frango congelado
				esfiha congelada
				estrogonofe congelado
				hambúrguer de soja
				kibe congelado
				lasanha à bolonhesa congelada
				lasanha de frango congelada
				massa de pastel congelada
				massa folhada congelada
				nuggets congelados
				onion rings congelados
				pastel congelado
				pizza de calabresa congelada
			`,
			dry: `
				sopa instantânea de legumes
			`,
		},
		examples: {
			fresh: `
				abará
				acarajé
				arroz à grega
				arroz com feijão
				arroz de carreteiro
				arroz de forno
				arroz frito
				baião de dois
				bauru
				bife a rolê
				bife acebolado
				bobó de camarão
				bolinho de arroz
				caldo de costela
				caldo de feijão
				caldo de mandioca
				canja de galinha
				carne moída refogada
				caruru
				costelinha de porco assada
				creme de abóbora
				creme de brócolis
				creme de cebola
				creme de cogumelos
				creme de espinafre
				creme de frango
				creme de mandioquinha
				creme de milho
				cuscuz com ovo
				cuscuz paulista
				escondidinho de carne seca
				escondidinho de frango
				farofa de ovos
				feijão tropeiro
				frango à passarinho
				frango ao curry
				frango com catupiry
				frango com quiabo
				frango xadrez
				hambúrguer caseiro
				hot dog
				macarrão à carbonara
				macarrão ao alho e óleo
				macarronada
				massa de pastel de feira
				massa de pizza pronta
				massa para empada
				massa para pastel
				mingau de aveia
				mingau de maisena
				misto quente
				moqueca capixaba
				moqueca de camarão
				moqueca de peixe
				omelete de queijo
				ovo frito
				ovos cozidos
				ovos mexidos
				paçoca de carne
				paçoca de pinhão
				panqueca de carne
				panqueca de frango
				papinha de aveia
				pastel de feira
				pastel de queijo
				patê de atum
				pirão de peixe
				pizza de calabresa
				pizza de frango com catupiry
				pizza de portuguesa
				pizza de quatro queijos
				pizza margherita
				polenta frita
				purê de batata caseiro
				purê de mandioca
				quiche de queijo
				risoto de camarão
				risoto de frango
				rocambole de carne
				sanduíche de presunto e queijo
				sashimi
				sobras de churrasco
				sobras de feijoada
				sobras de lasanha
				sopa de brócolis
				sopa de carne
				sopa de cebola
				sopa de cogumelos
				sopa de feijão
				sopa de frango com macarrão
				sopa de grão de bico
				sopa de mandioca
				sopa de miojo
				sopa de tomate
				strogonoff de carne
				strogonoff de frango
				temaki
				torta de frango
				torta de legumes
				torta de palmito
				tutu de feijão
				uramaki
				vatapá
				virado à paulista
				yakisoba pronto
			`,
			frozen: `
				bolinho de bacalhau
				bolinho de peixe
				caldo verde congelado
				camarão empanado congelado
				coxinha de frango congelada
				croquete de carne
				empada de frango congelada
				enroladinho de salsicha congelado
				esfiha de carne congelada
				filé de frango empanado congelado
				gyoza congelado
				harumaki congelado
				iscas de peixe empanadas
				kibe de carne congelado
				lasanha de berinjela congelada
				lasanha de carne congelada
				massa de pizza congelada
				massa de torta folhada
				massa de wonton congelada
				massa folhada de 500g
				pastel de carne congelado
				peixe empanado congelado
				pizza de frango congelada
				pizza de mussarela congelada
				pizza grande congelada
				sopa de legumes congelada
				sushi congelado
			`,
			dry: `
				sopa instantânea de galinha
				sopa instantânea de tomate
			`,
		},
	},
	starches: {
		usual: [
			{ name: 'Arroz', quantity: 5000, unit: 'g', aliases: ['arroz branco', 'arroz agulhinha'] },
			{ name: 'Arroz arbóreo', quantity: 500, unit: 'g', aliases: ['arroz para risoto'] },
			{ name: 'Arroz basmati', quantity: 1000, unit: 'g' },
			{ name: 'Arroz integral', quantity: 1000, unit: 'g' },
			{ name: 'Arroz parboilizado', quantity: 5000, unit: 'g' },
			{ name: 'Aveia em flocos', quantity: 200, unit: 'g', aliases: ['aveia'] },
			{
				name: 'Batata frita congelada',
				quantity: 1500,
				unit: 'g',
				state: 'frozen',
				aliases: ['batata frita', 'batata palito'],
			},
			{ name: 'Canjica', quantity: 500, unit: 'g', aliases: ['milho para canjica', 'mungunzá'] },
			{ name: 'Cuscuz marroquino', quantity: 500, unit: 'g', aliases: ['couscous'] },
			{ name: 'Ervilha partida', quantity: 500, unit: 'g', aliases: ['ervilha seca'] },
			{ name: 'Espaguete', quantity: 500, unit: 'g', aliases: ['macarrão'] },
			{ name: 'Farofa pronta', quantity: 400, unit: 'g', aliases: ['farofa'] },
			{ name: 'Feijão branco', quantity: 500, unit: 'g' },
			{ name: 'Feijão carioca', quantity: 1000, unit: 'g', aliases: ['feijão'] },
			{ name: 'Feijão preto', quantity: 1000, unit: 'g' },
			{ name: 'Feijão-fradinho', quantity: 500, unit: 'g', aliases: ['feijão-de-corda'] },
			{ name: 'Flocão de milho', quantity: 500, unit: 'g', aliases: ['flocão', 'cuscuz', 'cuscuz nordestino'] },
			{ name: 'Folhas de lasanha', quantity: 500, unit: 'g', aliases: ['lasanha'] },
			{ name: 'Grão-de-bico', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Grão-de-bico seco', quantity: 500, unit: 'g' },
			{ name: 'Lentilha', quantity: 500, unit: 'g' },
			{ name: 'Lentilha vermelha', quantity: 500, unit: 'g' },
			{ name: 'Macarrão', quantity: 500, unit: 'g' },
			{ name: 'Macarrão instantâneo', quantity: 5, unit: 'piece', aliases: ['miojo', 'lámen'] },
			{ name: 'Macarrão para yakisoba', quantity: 500, unit: 'g' },
			{ name: 'Massa de lasanha', quantity: 500, unit: 'g' },
			{ name: 'Massa fresca', quantity: 400, unit: 'g', state: 'fresh', aliases: ['ravióli', 'capeletti'] },
			{ name: 'Nhoque', quantity: 500, unit: 'g', state: 'fresh' },
			{ name: 'Parafuso', quantity: 500, unit: 'g', aliases: ['macarrão parafuso', 'fusilli'] },
			{ name: 'Penne', quantity: 500, unit: 'g', aliases: ['macarrão'] },
			{ name: 'Purê de batata instantâneo', quantity: 200, unit: 'g' },
			{ name: 'Quinoa', quantity: 250, unit: 'g' },
			{ name: 'Talharim', quantity: 500, unit: 'g', aliases: ['tagliatelle', 'macarrão'] },
			{ name: 'Tapioca', quantity: 500, unit: 'g', aliases: ['goma de tapioca'] },
			{ name: 'Trigo para quibe', quantity: 500, unit: 'g', aliases: ['bulgur', 'triguilho'] },
		],
		names: {
			frozen: `
				batata congelada
				batata palito congelada
				batata rústica congelada
				batata smile congelada
				hash brown congelado
				nhoque congelado
			`,
			dry: `
				amaranto
				arroz japonês
				arroz negro
				arroz selvagem
				bifum
				canelone
				cevadinha
				cuscuz de milho
				espaguete integral
				feijão azuki
				feijão carioca seco
				feijão mulatinho
				feijão mungo
				fonio
				macarrão capellini
				macarrão de arroz
				macarrão espaguete
				macarrão fusilli
				macarrão konjac
				macarrão penne
				macarrão soba
				macarrão talharim
				macarrão udon
				painço
				sêmola
				soja em grão
				trigo espelta
			`,
		},
		examples: {
			fresh: `
				nhoque pronto
				pinhão cozido
				ravioli de queijo
			`,
			frozen: `
				macarrão udon congelado
				massa de tapioca congelada
				tortelini congelado
			`,
			dry: `
				arroz 1kg
				arroz 5kg
				arroz carolino
				arroz integral 1kg
				arroz para risoto arbório
				arroz parboilizado 1kg
				arroz tipo 1
				farofa de bacon pronta
				feijão carioca tipo 1
				feijão de arranque
				feijão preto de 1kg
				flocos de aveia de 200g
				grão-de-bico de 500g
				lamen instantâneo
				macarrão 500g
				macarrão de arroz em pacote
				macarrão de letrinha
				macarrão ninho cru
				macarrão para lasanha
				mingau instantâneo
				mistura para cuscuz
				mistura para tapioca
				pct de macarrão
				polenta instantânea
			`,
		},
	},
	canned: {
		usual: [
			{ name: 'Atum em lata', quantity: 1, unit: 'piece', container: 'box', aliases: ['atum'] },
			{ name: 'Champignon em conserva', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Ervilha em lata', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Extrato de tomate', quantity: 340, unit: 'g', aliases: ['massa de tomate'] },
			{ name: 'Feijoada em lata', quantity: 1, unit: 'piece', container: 'box', aliases: ['feijoada'] },
			{ name: 'Milho em lata', quantity: 1, unit: 'piece', container: 'box', aliases: ['milho', 'milho em conserva'] },
			{ name: 'Palmito', quantity: 300, unit: 'g' },
			{ name: 'Sardinhas em lata', quantity: 1, unit: 'piece', container: 'box', aliases: ['sardinha'] },
			{ name: 'Seleta em lata', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Tomate pelado', quantity: 1, unit: 'piece', container: 'box' },
		],
		names: {
			dry: `
				alcachofra em conserva
				atum ralado em lata
				beterraba em conserva
				brotos de bambu em conserva
				caranguejo em lata
				carne enlatada
				cenoura em conserva
				cogumelo em conserva
				corned beef
				creme de milho em lata
				ervilha em conserva
				ervilha torta em lata
				feijão cozido em lata
				feijão em lata
				feijão-fradinho cozido em lata
				fígado de bacalhau
				grão de bico em conserva
				jaca em conserva
				lentilha em conserva
				mexilhão em conserva
				milho verde em lata
				palmito em conserva
				palmito pupunha em conserva
				pimentão em conserva
				salsicha em lata
				sardinha defumada em lata
				sardinha em conserva de óleo
				sardinha em molho de tomate
				sopa de lagosta
				tomate pelado em lata
				tomate picado em lata
			`,
		},
		examples: {
			dry: `
				atum ralado
				ervilha em lata 200g
				extrato de tomate 340g
				extrato de tomate em bisnaga
				feijão carioca em lata
				feijão preto cozido
				feijoada em lata de 300g
				grão de bico cozido em lata
				lata de cogumelos
				lata de ervilha
				lata de feijão
				lata de grão de bico
				lata de milho verde
				lata de molho de tomate
				lata de salsicha
				lata de seleta
				milho verde em lata 200g
				sardinha de lata com molho
				sopa de ervilha em lata
				sopa de tomate em lata
				tomate pelado de lata de 400g
				tomate pelado em cubos de lata
			`,
		},
	},
	condiments: {
		usual: [
			{ name: 'Açafrão-da-terra', quantity: 50, unit: 'g', aliases: ['cúrcuma', 'açafrão'] },
			{ name: 'Alecrim', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Alho em pó', quantity: 50, unit: 'g' },
			{ name: 'Azeite', quantity: 500, unit: 'mL', aliases: ['azeite de oliva', 'azeite extravirgem'] },
			{ name: 'Azeite de dendê', quantity: 200, unit: 'mL', aliases: ['dendê'] },
			{ name: 'Bicarbonato de sódio', quantity: 80, unit: 'g' },
			{
				name: 'Caldo em cubos',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['caldo de galinha', 'caldo de carne', 'caldo de legumes', 'knorr'],
			},
			{ name: 'Canela', quantity: 30, unit: 'g', aliases: ['canela em pó', 'canela em pau'] },
			{ name: 'Cebolinha', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Cheiro-verde', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Coentro', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Colorau', quantity: 100, unit: 'g', aliases: ['colorífico', 'urucum'] },
			{ name: 'Cominho', quantity: 50, unit: 'g' },
			{ name: 'Cravo-da-índia', quantity: 10, unit: 'g', aliases: ['cravo'] },
			{ name: 'Curry', quantity: 50, unit: 'g' },
			{ name: 'Farinha de rosca', quantity: 500, unit: 'g' },
			{ name: 'Gengibre', quantity: 1, unit: 'piece', state: 'fresh' },
			{ name: 'Hortelã', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Ketchup', quantity: 400, unit: 'g', aliases: ['catchup'] },
			{ name: 'Louro', quantity: 5, unit: 'g', aliases: ['folha de louro'] },
			{ name: 'Maionese', quantity: 500, unit: 'g', aliases: ['hellmann’s'] },
			{ name: 'Manjericão', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Molho barbecue', quantity: 400, unit: 'g', aliases: ['barbecue'] },
			{ name: 'Molho de pimenta', quantity: 150, unit: 'mL', aliases: ['pimenta'] },
			{ name: 'Molho de soja', quantity: 150, unit: 'mL', aliases: ['shoyu'] },
			{ name: 'Molho de tomate', quantity: 340, unit: 'g', aliases: ['molho pronto'] },
			{ name: 'Molho inglês', quantity: 150, unit: 'mL' },
			{ name: 'Molho para salada', quantity: 230, unit: 'mL' },
			{ name: 'Molho pesto', quantity: 190, unit: 'g', aliases: ['pesto'] },
			{ name: 'Mostarda', quantity: 200, unit: 'g' },
			{ name: 'Noz-moscada', quantity: 10, unit: 'g' },
			{ name: 'Óleo de coco', quantity: 200, unit: 'mL' },
			{ name: 'Óleo de gergelim', quantity: 100, unit: 'mL' },
			{
				name: 'Óleo de soja',
				quantity: 900,
				unit: 'mL',
				aliases: ['óleo', 'óleo de girassol', 'óleo de canola', 'óleo de milho'],
			},
			{ name: 'Orégano', quantity: 10, unit: 'g' },
			{ name: 'Páprica', quantity: 50, unit: 'g', aliases: ['páprica defumada', 'páprica doce'] },
			{ name: 'Pepino em conserva', quantity: 300, unit: 'g', aliases: ['picles'] },
			{ name: 'Pimenta-do-reino', quantity: 50, unit: 'g' },
			{ name: 'Sal', quantity: 1000, unit: 'g', aliases: ['sal refinado'] },
			{ name: 'Sal grosso', quantity: 1000, unit: 'g' },
			{ name: 'Salsinha', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh', aliases: ['salsa'] },
			{ name: 'Tahine', quantity: 200, unit: 'g', aliases: ['tahini'] },
			{ name: 'Tempero pronto', quantity: 300, unit: 'g', aliases: ['tempero completo', 'sazón', 'alho e sal'] },
			{ name: 'Tomate seco', quantity: 180, unit: 'g' },
			{ name: 'Tomilho', quantity: 1, unit: 'piece', container: 'packet', state: 'fresh' },
			{ name: 'Vinagre', quantity: 750, unit: 'mL', aliases: ['vinagre de álcool'] },
			{ name: 'Vinagre balsâmico', quantity: 250, unit: 'mL', aliases: ['aceto balsâmico'] },
			{ name: 'Vinagre de maçã', quantity: 750, unit: 'mL' },
		],
		names: {
			fresh: `
				aneto
				cebolinha verde
				estragão
				maionese caseira
				molho chimichurri
				tempero verde
				vinagrete
			`,
			dry: `
				alecrim seco
				anis-estrelado
				azeite extra virgem
				caldo de peixe
				caldo knorr
				cebola crispy
				cebola em pó
				chili em pó
				coentro em pó
				erva-doce
				farinha de rosca integral
				gengibre em pó
				gordura vegetal
				harissa
				levedura nutricional
				limão em conserva
				manjericão seco
				molho agridoce
				molho de alho
				molho de ostra
				molho de peixe
				molho de pimenta dedo de moça
				molho hoisin
				molho holandês
				molho pronto para macarrão
				molho shoyu
				molho sriracha
				molho tabasco
				molho tártaro
				molho teriyaki
				molho worcestershire
				mostarda em grão
				óleo de abacate
				páprica picante
				pasta de pimenta
				pimenta caiena
				pimenta calabresa
				pimenta da jamaica
				pimenta-branca
				pimenta-do-reino em grão
				pimenta-do-reino moída
				pimenta-rosa
				ras el hanout
				sal aromatizado
				sal de ervas
				sal rosa
				salsa desidratada
				sementes de funcho
				sementes de mostarda
				shoyu light
				sriracha
				sumagre
				tempero baiano
				tempero para arroz
				tempero para frango
				tempero sal e pimenta
				tomilho seco
				vinagre branco
				vinagre de arroz
				vinagre de vinho tinto
				wasabi
			`,
		},
		examples: {
			fresh: `
				caldo de legumes caseiro
				caldo de ossos
				molho alfredo
				molho bechamel
				molho bolonhesa
				molho branco
				molho cheddar
				molho de cebola caramelizada
				molho de iogurte
				molho de manga
				molho de maracujá
				molho de ostra caseiro
				molho de pimenta caseiro
				molho de tomate caseiro
				molho de vinho tinto
				molho para macarrão caseiro
				pasta de alho
				pasta de gengibre
				ramo de alecrim
				tempero em pasta
			`,
			frozen: `
				cheiro verde congelado
				molho bolonhesa congelado
				molho de cogumelo congelado
				molho de frango congelado
			`,
			dry: `
				alcaparra
				alho crocante
				alho granulado
				azeite de oliva 500ml
				azeite português
				bisnaga de ketchup
				bisnaga de maionese
				bisnaga de mostarda
				caldo de galinha em tablete
				caldo knorr de galinha
				caldo maggi de galinha
				canela em pau de 5cm
				cardamomo
				cebola de picles
				cebola desidratada
				conserva de cebola
				cravo em pó
				ervas de provence
				ervas finas secas
				farinha de rosca de 200g
				flor de sal
				frasco de molho de pimenta
				frasco de shoyu
				garam masala
				glutamato monossódico
				massala indiana
				mistura para empanar
				mix de ervas secas
				mix para frango
				molho de alho com pimenta
				molho de churrasco
				molho de cranberry
				molho de mostarda e mel
				molho de pimenta biquinho
				molho de pimenta com limão
				molho de soja escuro
				molho de tamarindo
				molho de tomate sabor manjericão
				molho de tomate tradicional
				molho para churrasco
				molho para lasanha pronto
				molho ranch
				molho satay
				nuoc mam
				óleo de canola de 500ml
				óleo de fritura
				óleo de soja 900ml
				orégano desidratado
				pasta de tomate
				picles de cebola
				pimenta calabresa em flocos
				pimenta de cheiro em conserva
				pimenta do reino preta moída
				pimenta jalapeño em conserva
				pimenta-biquinho em conserva
				sachê de ketchup
				sachê de maionese
				sachê de molho de soja
				sal de aipo
				sal de churrasco
				tempero ajinomoto
				tempero de alho e sal
				tempero de churrasco
				tempero knorr
				tempero para batata
				tempero para peixe
				tempero para pipoca
				tempero sazón com cor e sabor
				urucum em pó
				vinagre balsâmico de modena
				vinagre de álcool 750ml
				vinagre de maçã com mel
				zaatar
			`,
		},
	},
	sweets: {
		usual: [
			{ name: 'Balas', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bala'] },
			{ name: 'Barras de cereal', quantity: 3, unit: 'piece', aliases: ['barrinha'] },
			{ name: 'Biscoitos', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bolacha', 'biscoito recheado'] },
			{ name: 'Bolo', quantity: 1, unit: 'piece' },
			{ name: 'Cereal matinal', quantity: 300, unit: 'g', aliases: ['sucrilhos'] },
			{ name: 'Chocolate', quantity: 90, unit: 'g', aliases: ['chocolate ao leite', 'barra de chocolate'] },
			{ name: 'Chocolate amargo', quantity: 100, unit: 'g', aliases: ['chocolate meio amargo'] },
			{ name: 'Creme de avelã', quantity: 350, unit: 'g', aliases: ['nutella'] },
			{ name: 'Doce de leite', quantity: 400, unit: 'g' },
			{ name: 'Gelatina', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Geleia', quantity: 320, unit: 'g', aliases: ['geleia de morango'] },
			{ name: 'Goiabada', quantity: 300, unit: 'g' },
			{ name: 'Granola', quantity: 1000, unit: 'g' },
			{ name: 'Mel', quantity: 300, unit: 'g' },
			{ name: 'Paçoca', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Pasta de amendoim', quantity: 500, unit: 'g' },
			{ name: 'Pêssego em calda', quantity: 1, unit: 'piece', container: 'box' },
			{ name: 'Rapadura', quantity: 400, unit: 'g' },
			{ name: 'Sorvete', quantity: 1500, unit: 'mL', state: 'frozen' },
		],
		names: {
			fresh: `
				bolo de cenoura
				bomba de chocolate
				cheesecake
				gelatina de morango pronta
				mil-folhas
				profiteroles
			`,
			frozen: `
				mochi de sorvete
				picolé
				picolé de coco
				picolé de limão
				picolé de morango
				sorbet de limão
				sorvete de baunilha
				sorvete de chocolate
				sorvete de coco
				sorvete de creme
				sorvete de flocos
				sorvete de morango
				sorvete napolitano
			`,
			dry: `
				abacaxi em calda
				alcaçuz
				amêndoas confeitadas
				baklava
				bala de goma
				balas de menta
				biscoito de aveia
				biscoito de coco
				biscoito de polvilho doce
				biscoito integral
				biscoito maisena
				biscoito wafer
				bolo de chocolate pronto
				bolo pronto
				bombom
				calda de caramelo
				calda de chocolate
				calda de morango
				calendário do advento
				caramelo
				casquinha de sorvete
				chiclete
				chips de chocolate
				chocolate branco
				chocolate em barra
				chocotone
				cobertura de chocolate
				cocada
				confeito
				confeitos de açúcar
				coquetel de frutas
				doce de abóbora
				doce de amendoim
				doce de coco
				drops
				estévia
				farinha láctea
				figo em calda
				frutas em calda
				gelatina em pó
				geleia de uva
				gotas de chocolate
				halva
				jujuba
				manjar turco
				marmelada
				marrom glacê
				marshmallow
				mel de abelha
				melado
				panetone
				pé de moleque
				pera em calda
				pirulito
				pó para pudim
				torrone
				xarope de agave
				xarope de bordo
			`,
		},
		examples: {
			fresh: `
				ambrosia
				baba de moça
				beijinho
				bolinho de chuva
				bolo de aipim
				bolo de banana
				bolo de cenoura com chocolate
				bolo de chocolate caseiro
				bolo de coco
				bolo de fubá com queijo
				bolo de iogurte
				bolo de laranja
				bolo de limão
				bolo de milho verde
				bolo de morango
				bolo de pote
				bolo de prestígio
				bolo de rolo
				brigadeiro
				brigadeiro de colher
				cajuzinho
				cheesecake de frutas vermelhas
				cupcake de chocolate
				malassada
				muffin de banana
				palha italiana
				pão de banana
				pão de ló
				pavê de morango
				quindim
				sagu de vinho
				sonho de creme
				torta de limão
				torta holandesa
				tortinha de limão
			`,
			frozen: `
				brownie congelado
				churros congelados
				massa de bolo congelada
				torta de limão congelada
				torta de maçã congelada
				waffle congelado
			`,
			dry: `
				barra de cereal de chocolate
				barra de proteína
				biscoito amanteigado
				biscoito de araruta
				biscoito de cacau
				biscoito de gengibre
				biscoito recheado de coco
				biscoito recheado de morango
				biscoito recheado tipo oreo
				bolacha amanteigada
				bolacha de araruta
				bolacha recheada
				bolo de amendoim pronto
				bolo inglês
				bombons sortidos
				caixa de bombons
				calda de limão
				cereal de arroz soprado
				cereal integral
				cereja no licor
				compota de maçã
				compota de pêssego
				cookie de amêndoa
				cookie de manteiga de amendoim
				cookies com gotas de chocolate
				creme de cacau e avelã
				creme de castanha
				doce de leite com coco
				doce de leite cremoso
				figo em conserva
				flocos de arroz com açúcar
				flocos de milho com açúcar
				frutas cristalizadas
				geleia de framboesa
				geleia de pimenta
				goiabada cascão
				granola com chocolate
				granola de açaí
				granola de castanhas
				lata de pêssego
				manteiga de amendoim
				muesli de frutas
				nutella de 650g
				ovo de páscoa de 250g
				pão de mel
				pasta de avelã
				rosquinha de coco
			`,
		},
	},
	snacks: {
		usual: [
			{ name: 'Amêndoas', quantity: 100, unit: 'g' },
			{ name: 'Amendoim', quantity: 500, unit: 'g' },
			{ name: 'Avelãs', quantity: 100, unit: 'g' },
			{ name: 'Azeitonas pretas', quantity: 200, unit: 'g' },
			{ name: 'Azeitonas verdes', quantity: 200, unit: 'g', aliases: ['azeitona'] },
			{ name: 'Batata palha', quantity: 120, unit: 'g' },
			{ name: 'Biscoito de polvilho', quantity: 100, unit: 'g' },
			{
				name: 'Biscoitos água e sal',
				quantity: 1,
				unit: 'piece',
				container: 'packet',
				aliases: ['cream cracker', 'bolacha de água e sal'],
			},
			{ name: 'Castanhas-de-caju', quantity: 100, unit: 'g', aliases: ['castanha'] },
			{ name: 'Castanhas-do-pará', quantity: 100, unit: 'g', aliases: ['castanha-do-brasil'] },
			{ name: 'Homus', quantity: 200, unit: 'g', state: 'fresh', aliases: ['hummus'] },
			{ name: 'Nozes', quantity: 100, unit: 'g' },
			{ name: 'Pipoca', quantity: 500, unit: 'g', aliases: ['milho de pipoca', 'pipoca de micro-ondas'] },
			{ name: 'Salgadinhos', quantity: 1, unit: 'piece', container: 'packet', aliases: ['batata chips', 'doritos'] },
		],
		names: {
			fresh: `
				guacamole pronto
				homus pronto
			`,
			dry: `
				amendoim descascado
				amendoim japonês
				amendoim torrado
				biscoito cream cracker
				biscoito de água e sal
				biscoito salgado
				carne seca em tiras
				castanha de baru
				chia
				chips de camarão
				gergelim
				linhaça
				macadâmia
				noz-pecã
				pinoli
				pipoca doce
				pistache
				salgadinho de milho
				semente de papoula
				tremoço
			`,
		},
		examples: {
			fresh: `
				molho tzatziki
			`,
			dry: `
				amendoim de churrasco
				azeitona kalamata
				batata palha pronta
				biscoito de polvilho de 100g
				biscoito de queijo
				castanha de caju salgada
				castanha de caju torrada
				cebola crocante
				cheetos
				chips de alho
				chips de banana
				chips de batata doce
				chips de cebola
				chips de mandioca
				fandangos
				gergelim preto
				mix de castanhas
				mix de frutas secas
				nachos
				pringles
				rosca de polvilho
				ruffles sabor queijo
				semente de abóbora
				semente de girassol
				tortilla chips
			`,
		},
	},
	drinks: {
		usual: [
			{ name: 'Achocolatado em pó', quantity: 400, unit: 'g', aliases: ['nescau', 'toddy'] },
			{ name: 'Água com gás', quantity: 1500, unit: 'mL' },
			{ name: 'Água de coco', quantity: 1000, unit: 'mL' },
			{ name: 'Água mineral', quantity: 1500, unit: 'mL', aliases: ['água'] },
			{ name: 'Cachaça', quantity: 1000, unit: 'mL', aliases: ['pinga'] },
			{ name: 'Café', quantity: 500, unit: 'g', aliases: ['café em pó', 'pó de café'] },
			{ name: 'Café em cápsulas', quantity: 10, unit: 'piece', aliases: ['cápsulas de café', 'nespresso'] },
			{ name: 'Café em grãos', quantity: 1000, unit: 'g' },
			{ name: 'Café solúvel', quantity: 100, unit: 'g', aliases: ['nescafé'] },
			{ name: 'Cerveja', quantity: 12, unit: 'piece' },
			{ name: 'Chá', quantity: 1, unit: 'piece', container: 'packet', aliases: ['chá de camomila', 'chá de hortelã'] },
			{ name: 'Chá preto', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Chá-mate', quantity: 250, unit: 'g', aliases: ['mate'] },
			{ name: 'Energético', quantity: 250, unit: 'mL', aliases: ['red bull'] },
			{ name: 'Erva-mate', quantity: 1000, unit: 'g', aliases: ['chimarrão'] },
			{ name: 'Guaraná', quantity: 2000, unit: 'mL' },
			{ name: 'Isotônico', quantity: 500, unit: 'mL', aliases: ['gatorade'] },
			{ name: 'Refresco em pó', quantity: 1, unit: 'piece', container: 'packet', aliases: ['suco em pó', 'tang'] },
			{ name: 'Refrigerante', quantity: 2000, unit: 'mL', aliases: ['coca', 'coca-cola'] },
			{ name: 'Suco de laranja', quantity: 1000, unit: 'mL' },
			{ name: 'Suco de uva', quantity: 1500, unit: 'mL' },
			{ name: 'Suco pronto', quantity: 1000, unit: 'mL', aliases: ['suco', 'suco de caixinha'] },
			{ name: 'Vinho branco', quantity: 750, unit: 'mL' },
			{ name: 'Vinho rosé', quantity: 750, unit: 'mL' },
			{ name: 'Vinho tinto', quantity: 750, unit: 'mL', aliases: ['vinho'] },
		],
		names: {
			fresh: `
				suco de laranja natural
			`,
			dry: `
				achocolatado
				água de coco em caixinha
				água sem gás
				água tônica
				bebida isotônica
				café torrado e moído
				cava
				cerveja de gengibre
				cerveja long neck
				cerveja sem álcool
				chá de erva-cidreira
				chá de hibisco
				chá matcha
				chá mate gelado
				chá verde
				cidra
				conhaque armagnac
				espumante
				gin
				hidromel
				kombucha
				licor
				limoncello
				matcha
				mojito
				piña colada
				prosecco
				refrigerante de cola
				refrigerante de guaraná
				refrigerante de limão
				refrigerante diet
				refrigerante zero
				rum
				sangria
				saquê
				spritz
				suco concentrado
				suco de abacaxi
				suco de goiaba
				suco de maçã
				suco de maracujá
				suco de uva integral
				tequila
				vermute
				vinho do porto
				vodca
				whisky
				xarope de groselha
				xarope de guaraná
				xarope de limão
			`,
		},
		examples: {
			fresh: `
				café com leite
				caipirinha
				caipirinha de limão
				caipirosca
				copo de suco de laranja
				limonada
				limonada de limão
				limonada suíça
				suco de laranja de garrafa
				suco de limão
				suco de melancia
				suco verde
				sucos naturais
			`,
			dry: `
				ades
				antarctica
				brahma
				café coado
				café de cápsula
				café de pacote
				café moído de 500g
				caixa de suco de caju
				caixinha de água de coco
				caixinha de suco 1l
				caixinha de suco de laranja 1l
				caixinha de suco de uva 1l
				chá leão
				chá mate leão
				coca zero
				del valle
				fanta
				guaraná antarctica
				heineken
				itaipava
				ki-suco
				long neck de cerveja
				matte leão
				nescau em pó
				pepsi
				saquinho de chá
				skol
				sprite
				suco de laranja de caixinha
				tang de laranja
				toddy em pó
				xarope de groselha de 500ml
				xarope de hortelã
				xarope de limão de 500ml
				xarope de maracujá
				xarope de morango
				xarope para drink
			`,
		},
	},
	household: {
		usual: [
			{ name: 'Água sanitária', quantity: 2000, unit: 'mL', aliases: ['cândida', 'qboa'] },
			{ name: 'Amaciante', quantity: 2000, unit: 'mL' },
			{ name: 'Desinfetante', quantity: 2000, unit: 'mL' },
			{ name: 'Detergente', quantity: 1, unit: 'piece', aliases: ['detergente de louça'] },
			{ name: 'Esponjas', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bucha'] },
			{ name: 'Filme plástico', quantity: 1, unit: 'piece', aliases: ['plástico filme'] },
			{ name: 'Guardanapos', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Lã de aço', quantity: 1, unit: 'piece', container: 'packet', aliases: ['bombril', 'palha de aço'] },
			{ name: 'Papel alumínio', quantity: 1, unit: 'piece' },
			{ name: 'Papel higiênico', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Papel-manteiga', quantity: 1, unit: 'piece' },
			{ name: 'Papel-toalha', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Pasta de dente', quantity: 1, unit: 'piece', aliases: ['creme dental'] },
			{ name: 'Sabão em pó', quantity: 1, unit: 'piece', aliases: ['sabão', 'sabão líquido'] },
			{ name: 'Sabonete', quantity: 1, unit: 'piece' },
			{ name: 'Sacos de lixo', quantity: 1, unit: 'piece', container: 'packet' },
			{ name: 'Xampu', quantity: 1, unit: 'piece', aliases: ['shampoo'] },
		],
		names: {
			dry: `
				absorvente
				absorvente para seios
				acendedor de churrasqueira
				adubo
				álcool 70
				álcool em gel
				algodão
				alvejante
				analgésico
				areia para gato
				árvore de Natal
				aspirina
				autobronzeador
				bafômetro
				balões de festa
				bandeja de isopor
				barbante de cozinha
				barbeador
				batom
				blush
				bolsa de água quente
				brinquedo
				bucha de banho
				buchas de parede
				buquê de flores
				cabide
				caderno
				calcinha absorvente
				calculadora
				caneta
				carregador
				cartão de memória
				cartucho de impressora
				carvão
				carvão para churrasco
				cera para piso
				chupeta
				cigarro
				cola branca
				coleira antipulgas
				coletor menstrual
				colírio
				condicionador
				copo descartável
				cotonete
				creme depilatório
				creme para as mãos
				curativo
				curativo para bolhas
				delineador
				descongestionante nasal
				desengordurante
				desodorante
				detergente líquido
				dipirona
				edredom
				elástico de cabelo
				envelope
				enxaguante bucal
				escova de dente
				esmalte de unha
				esponja de aço
				esponja de louça
				esponja multiuso
				extensão elétrica
				feno
				fio dental
				fita adesiva
				flores
				fones de ouvido
				forminha de doce
				fósforo
				fralda
				fralda geriátrica
				frigideira
				fronha
				gel de cabelo
				graxa de sapato
				guarda-chuva
				guardanapo de papel
				guia para cachorro
				herbicida
				hidratante corporal
				ibuprofeno
				inseticida
				isqueiro
				lâmpada
				lápis
				lenço de papel
				lenço umedecido
				lenha
				lentes de contato
				limpa-vidro
				limpador multiuso
				lixa de unha
				lustra móveis
				luva de borracha
				magnésio em comprimidos
				mamadeira
				maquiagem
				marmita descartável
				meia-calça
				meias
				naftalina
				óculos de sol
				óleo de massagem
				óleo de motor
				óleos essenciais
				palheta de para-brisa
				palito de dente
				pano de chão
				pano de prato
				papel de cozinha
				papel de presente
				papel filme
				papel sulfite
				paracetamol
				pen drive
				percarbonato
				perfume
				petisco para cachorro
				pilha AA
				pilha AAA
				pinça
				pisca-pisca
				pomada para assadura
				pote com tampa
				pote de isopor
				prato descartável
				pregador de roupa
				preservativo
				protetor labial
				ração para cachorro
				ração para gato
				ração para peixes
				ratoeira
				removedor de esmalte
				removedor de manchas
				repelente
				rímel
				roupa de cama
				roupa íntima
				sabonete líquido
				saco de congelamento
				saco de papel
				saco para cocô
				saco zip
				sacola plástica
				sacos de lixo de 30 litros
				semente de grama
				sementes de tomate
				silicone para vedação
				solução para lentes
				sombra para olhos
				suplemento alimentar
				talco para bebê
				talher descartável
				tampa para copo
				tapete de banheiro
				termômetro
				terra para vasos
				tesoura
				teste de gravidez
				tinta de cabelo
				toalha de banho
				travesseiro
				vela
				vitaminas
				xampu para piolho
				xarope para tosse
			`,
		},
		examples: {
			dry: `
				absorvente com abas
				ariel
				band-aid
				bandeja de papelão
				bom bril
				caixa de 50 luvas
				cera de abelha para móveis
				cif
				creme dental de 90g
				desentupidor de pia
				durex
				fósforo de cozinha
				fralda de 2 a 4kg
				fralda tamanho G
				kit de limpeza
				kleenex
				lenço de papel de 100 unidades
				mr músculo
				neosaldina
				omo
				pacote de 10 sacos de lixo
				pacote de areia de 4kg
				pacote de copos descartáveis
				papel toalha de 2 rolos
				papel toalha de cozinha
				pasta de dente de 90g
				petisco de frango para cachorro
				pilha alcalina
				pilha de 9v
				pinho sol
				post-it
				pote de ração úmida
				protetor solar
				ração de 15kg
				ração de 1kg para gato
				rolo de 4 unidades de papel higiênico
				rolo de papel toalha de 2 unidades
				sabonete de 90g
				sachê de ração
				super bonder
				tampinha de garrafa
				tupperware
				tylenol
				vaselina
				veja multiuso
				vela aromática
				ypê
			`,
		},
	},
};
