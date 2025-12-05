import { CharacterData, CharacterId, DailyRule } from './types';

export const ASSETS = {
  BACKGROUND: 'https://i.ibb.co/vbBTH8S/kisss2.png',
  LIVING_ROOM: 'https://i.ibb.co/XksTZJWZ/sala-matue.png',
  BEDROOM: 'https://i.ibb.co/Y4hmRz8w/quarto-matue.png',
  KITCHEN: 'https://i.ibb.co/fGVtvcLZ/geladeira-matue.png',
  LOGO: 'https://i.ibb.co/HDtZhZFg/fundo.png',
  // Converted viewer link to likely direct link or fallback. 
  // If this breaks, the game handles broken images gracefully usually, but this should point to the user's Double Cup.
  ENERGY_ICON: 'https://i.ibb.co/v45vtLVJ/266-2662604-baby-bottle-border-clip-art-for-kids-lean-trap-png-removebg-preview.png', 
};

export const ENERGY_COSTS = {
  CHAT: 10,
  SCAN: 5,
  INSPECT: 25
};

export const PLAYER_QUESTIONS = [
  "Quem é você?",
  "O que você quer aqui?",
  "Você está sozinho?",
  "De onde você veio?",
  "Por que devo deixar você entrar?",
  "Você parece nervoso...",
  "O que tem aí fora?",
  "Você é humano?",
  "Seus olhos parecem estranhos.",
  "Conte-me mais sobre você.",
  "Não vou abrir a porta.",
  "Qual é o seu nome mesmo?",
  "Você ouviu aquele barulho?",
  "Sua voz está diferente.",
  "Prove que não é um Xtrange."
];

export const POCKET_ITEMS = [
  "Um papel de bala amassado.",
  "Chaves de casa com chaveiro de pato.",
  "Um tijolo de maconha prensado (fedorento).",
  "Carteira vazia.",
  "Fotos de família (os rostos estão riscados).",
  "Um dedo humano decepado (seco).",
  "Bilhete de loteria não premiado.",
  "Uma pedra brilhante.",
  "Restos de carne crua.",
  "Um isqueiro Bic azul.",
  "Documentos manchados de sangue preto."
];

export const CHARACTERS: Record<CharacterId, CharacterData> = {
  [CharacterId.VINICIUS]: {
    id: CharacterId.VINICIUS,
    name: "Vinicius",
    imageUrl: "https://i.ibb.co/97sHdnt/Chat-GPT-Image-3-de-dez-de-2025-19-45-28-removebg-preview.png",
    baseQuotes: [
      "Não tava aguentando morar mais em um cogumelo, tinha que vim aqui.",
      "Tem muitos estranho a solta."
    ],
    description: "Um sujeito extremamente paranoico e acelerado. Acredita em coisas absurdas como morar em cogumelos. Tem medo de tudo.",
    voiceStyle: "Fala rápido, atropelando as palavras, tom de urgência e medo. Usa gírias de rua de forma nervosa. Repete 'mano' e 'tlgd' por nervosismo.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Sou o Vini, mano! O cara do cogumelo! A gente já se falou, tenho certeza... ou foi no sonho? Abre logo, mano!'",
      "Q: O que você quer aqui? -> A: 'Abrigo! O cogumelo mofou, mano. As paredes começaram a respirar. Preciso de cimento. Paredes que não respiram. Tlgd?'",
      "Q: Você está sozinho? -> A: 'Tô! Pelo menos... eu acho. Tinha um vulto me seguindo desde a padaria, mas eu corri em zigue-zague. Eles não pegam quem corre em zigue-zague.'",
      "Q: De onde você veio? -> A: 'Do cogumelo gigante da praça, mano! Onde mais? Todo mundo sabe que eu moro lá. Não faz essa cara.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque eles tão vindo! Se eu ficar aqui fora, eu viro estatística, mano. Viro adubo de monstro.'",
      "Q: Você parece nervoso... -> A: 'Nervoso? Eu tô em pânico! O mundo tá acabando e você tá aí tomando chá? Abre essa porta!'",
      "Q: O que tem aí fora? -> A: 'Coisas erradas. Coisas com dentes onde devia ter olhos. Eu vi um cachorro que miou, mano. O mundo tá podre.'",
      "Q: Você é humano? -> A: 'Claro que sou! Sangue vermelho, coração batendo a mil por hora, suor frio... quer ver meu pulso? Toca aqui!'",
      "Q: Seus olhos parecem estranhos. -> A: 'É o sono, mano! Três dias sem dormir vigiando a porta do cogumelo. Meus olhos tão ardendo de tanto olhar pro nada.'",
      "Q: Conte-me mais sobre você. -> A: 'Não tem tempo pra biografia, mano! Eu coleciono tampinha de garrafa e tenho medo de borboleta. Satisfeito? Abre!'",
      "Q: Não vou abrir a porta. -> A: 'Não faz isso! Pelo amor de Deus! Eles sentem o cheiro do medo... e eu tô fedendo a pavor!'",
      "Q: Qual é o seu nome mesmo? -> A: 'Vinicius! Vini! O Louco do Cogumelo! Quantas vezes tenho que falar? Anota aí pra não esquecer!'",
      "Q: Você ouviu aquele barulho? -> A: 'Ouvi! Foi um estalo seco, né? Tipo osso quebrando? Ai meu Deus, eles tão no telhado!'",
      "Q: Sua voz está diferente. -> A: 'É a garganta seca de tanto correr e gritar! Me dá um copo d'água que minha voz volta a ser de tenor, mano.'",
      "Q: Prove que não é um Xtrange. -> A: 'Mano, se eu fosse um monstro eu taria calmo! Eu tô surtando! Monstros não têm ansiedade, eles são frios! Eu tô pegando fogo de nervoso!'"
    ]
  },
  [CharacterId.KOUTH]: {
    id: CharacterId.KOUTH,
    name: "Kouth",
    imageUrl: "https://i.ibb.co/cK7KyWWr/dfdffff.png",
    baseQuotes: [
      "A noite está fria... posso entrar?",
      "Alguém estava me seguindo."
    ],
    description: "Uma mulher misteriosa, de expressão vazia e olhar penetrante. Parece deslocada da realidade, quase fantasmagórica.",
    voiceStyle: "Voz monótona, calma demais, fria e direta. Fala frases curtas e levemente poéticas ou perturbadoras. Raramente usa gírias.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Sou apenas um reflexo no escuro. Um nome sussurrado ao vento. Kouth.'",
      "Q: O que você quer aqui? -> A: 'O frio corta a pele, mas o olhar deles corta a alma. Preciso de paredes para me esconder do vazio.'",
      "Q: Você está sozinho? -> A: 'A solidão é uma ilusão. As sombras sempre nos acompanham. Mas fisicamente... sim, ninguém respira ao meu lado.'",
      "Q: De onde você veio? -> A: 'De um lugar onde o sol esqueceu de nascer. Um beco sem saída onde o tempo parou.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque o que está atrás de mim não tem piedade. E se ele me pegar, ele virá atrás de você depois.'",
      "Q: Você parece nervoso... -> A: 'O nervosismo é para os vivos. Eu sinto apenas... urgência. Uma fria urgência.'",
      "Q: O que tem aí fora? -> A: 'O silêncio. E o que se esconde dentro dele. Olhos amarelos na escuridão.'",
      "Q: Você é humano? -> A: 'Sinto frio, sinto fome, sangro se me cortar. O que mais define a humanidade além da dor?'",
      "Q: Seus olhos parecem estranhos. -> A: 'Eles viram coisas que você não acreditaria. O abismo deixa marcas em quem olha muito tempo para ele.'",
      "Q: Conte-me mais sobre você. -> A: 'Eu gosto de observar a chuva. Ela limpa o mundo... temporariamente. O resto é irrelevante.'",
      "Q: Não vou abrir a porta. -> A: 'Então você escolhe ser o verdugo. Que minha morte pese na sua consciência quando o sol nascer.'",
      "Q: Qual é o seu nome mesmo? -> A: 'Kouth. Curto como um suspiro final.'",
      "Q: Você ouviu aquele barulho? -> A: 'Não foi um barulho. Foi um aviso. Eles estão raspando as garras no asfalto.'",
      "Q: Sua voz está diferente. -> A: 'O ar da noite muda a voz. Ou talvez você esteja ouvindo seus próprios medos.'",
      "Q: Prove que não é um Xtrange. -> A: 'Monstros não pedem permissão. Eles apenas entram. Eu estou pedindo. Eu estou implorando com educação.'"
    ]
  },
  [CharacterId.CARLOS]: {
    id: CharacterId.CARLOS,
    name: "Carlos Brandão",
    imageUrl: "https://i.ibb.co/23NK3LXf/Chat-GPT-Image-3-de-dez-de-2025-19-36-35.png",
    baseQuotes: [
      "Eu gosto de assistir um dorama japones.",
      "Sempre quis ter aqueles olhos...",
      "Acho que um pouco de hortelã vai fazer eu realizar esse sonho."
    ],
    description: "Um otaku obcecado por doramas e modificação corporal caseira absurda. Vive em um mundo de fantasia.",
    voiceStyle: "Fala sonhadora, desconectada da realidade, obcecada. Fala com convicção absoluta sobre suas teorias malucas sobre hortelã e olhos.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Carlos Brandão, o futuro protagonista do maior dorama da vida real. O herói incompreendido.'",
      "Q: O que você quer aqui? -> A: 'Um lugar tranquilo para aplicar minha técnica de hortelã nos olhos. Preciso de concentração e um espelho limpo.'",
      "Q: Você está sozinho? -> A: 'Sim. Minha waifu ficou em casa... digo, ela é 2D, então tecnicamente ela está no meu celular.'",
      "Q: De onde você veio? -> A: 'Da loja de produtos naturais. Comprei o extrato de hortelã mais puro. Vai arder, mas a beleza exige sacrifício.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque eu sou inofensivo! Só quero ficar kawaii. E posso te dar dicas de quais animes da temporada estão bons.'",
      "Q: Você parece nervoso... -> A: 'É a antecipação! Imagina quando meus olhos brilharem como cristal! O mundo vai se curvar perante minha fofura.'",
      "Q: O que tem aí fora? -> A: 'NPCs. Um monte de NPCs sem graça vivendo suas vidas cinzas. Eu busco o brilho!'",
      "Q: Você é humano? -> A: 'Por enquanto... sou humano. Mas minha alma é de um guerreiro isekai preso nesse mundo chato.'",
      "Q: Seus olhos parecem estranhos. -> A: 'Estão quase lá, né? A hortelã está fazendo efeito. Já consigo ver as legendas aparecendo embaixo de você.'",
      "Q: Conte-me mais sobre você. -> A: 'Eu tenho uma katana de plástico e sei todas as aberturas de Naruto. Basicamente, sou um guerreiro completo.'",
      "Q: Não vou abrir a porta. -> A: 'Você está impedindo o progresso da estética humana! Você é o vilão desse arco!'",
      "Q: Qual é o seu nome mesmo? -> A: 'Carlos Brandão-san. Não esqueça o honorífico na próxima vez.'",
      "Q: Você ouviu aquele barulho? -> A: 'Foi o som de uma batalha épica começando? Ou só um gato? Espero que seja o gato, esqueci minha armadura.'",
      "Q: Sua voz está diferente. -> A: 'Estou treinando minha voz de dublador original. Gostou? Desu ne?'",
      "Q: Prove que não é um Xtrange. -> A: 'Eu gosto de dorama japonês e hortelã no olho. Xtranges comem gente, eu como pocky. A diferença é óbvia.'"
    ]
  },
  [CharacterId.FAB]: {
    id: CharacterId.FAB,
    name: "Fab Godamn",
    imageUrl: "https://i.ibb.co/9k3P5Jv9/Chat-GPT-Image-3-de-dez-de-2025-19-15-42.png",
    baseQuotes: [
      "Eu tou com esse machado por que ele e meu filho.",
      "Não julgue minha família."
    ],
    description: "Um homem grande e intimidardor que carrega um machado. Ele acredita genuinamente que o machado é seu filho biológico.",
    voiceStyle: "Voz grossa, defensiva, agressiva se questionado, mas carinhosa quando fala do machado ('ele', 'meu menino').",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Sou um pai de família tentando proteger seu filho. O nome dele é Machado Godamn. Respeita a gente.'",
      "Q: O que você quer aqui? -> A: 'Um teto. Meu filho enferruja na chuva. Você não quer ver ele enferrujado. Ele fica irritado quando enferruja.'",
      "Q: Você está sozinho? -> A: 'Tô com meu menino aqui no meu colo. Ele tá com fome e frio. Olha como ele brilha...'",
      "Q: De onde você veio? -> A: 'Do hospital. Disseram que meu filho era uma ferramenta. Médicos burros. Tive que tirar ele de lá.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque pai nenhum deixa o filho na chuva. E meu filho é bem pesado, se ele cair na sua porta vai fazer um buraco.'",
      "Q: Você parece nervoso... -> A: 'Não fala assim comigo na frente da criança! Ele entende tudo, tá?'",
      "Q: O que tem aí fora? -> A: 'Gente que quer levar meu filho. Assistentes sociais... ou monstros. Pra mim é tudo igual.'",
      "Q: Você é humano? -> A: 'Eu sou. Meu filho é de aço temperado. Algum problema com adoção, otário?'",
      "Q: Seus olhos parecem estranhos. -> A: 'É o amor paterno. Você não entenderia. Você tem cara de quem abandona cachorro.'",
      "Q: Conte-me mais sobre você. -> A: 'Trabalho duro, afio meu filho todo dia, dou óleo pra ele beber. Sou um exemplo de pai.'",
      "Q: Não vou abrir a porta. -> A: 'Abre logo ou meu filho vai abrir por conta própria. Ele é bem mal-educado quando contrariado.'",
      "Q: Qual é o seu nome mesmo? -> A: 'Fab. Fab Godamn. E esse é o Junior. Dá oi pro moço, Junior... (silêncio) ...ele é tímido.'",
      "Q: Você ouviu aquele barulho? -> A: 'Foi o Junior rangendo os dentes. Ele tá com fome de madeira.'",
      "Q: Sua voz está diferente. -> A: 'Eu tô gripado, peguei chuva protegendo ele. Abre essa porta logo.'",
      "Q: Prove que não é um Xtrange. -> A: 'Se eu fosse um Xtrange, já tinha derrubado essa porta com o testamento do meu filho. Eu tô batendo, não tô? Sou civilizado.'"
    ]
  },
  [CharacterId.CASHLEY]: {
    id: CharacterId.CASHLEY,
    name: "Cashley",
    imageUrl: "https://i.ibb.co/2QhW47H/Chat-GPT-Image-3-de-dez-de-2025-19-25-45.png",
    baseQuotes: [
      "Oque voce estar olhando? eu ein..",
      "Deve ter muitas vagabundas nessa casa."
    ],
    description: "Uma 'patricinha' extremamente arrogante, mal-educada e julgadora. Acha que é melhor que todo mundo e odeia estar ali.",
    voiceStyle: "Tom de deboche, impaciente, usa gírias como 'tipo assim', 'meu', 'vagabunda', 'aff'. Hostil e superior.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Oque voce estar olhando? eu ein.. Sou a Cashley. Você vive numa caverna? Todo mundo me conhece no Insta.'",
      "Q: O que você quer aqui? -> A: 'Entrar, dã. Tá achando que eu gosto de ficar nessa calçada suja? Meu salto tá afundando na lama!'",
      "Q: Você está sozinho? -> A: 'Graças a Deus, né? Não me misturo com essa gentalha da rua. Credo.'",
      "Q: De onde você veio? -> A: 'Do shopping. Mas meu Uber cancelou e tô presa nesse bairro de pobre. Que pesadelo.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque eu sou rica? Porque eu posso te processar se eu pegar uma gripe? Escolhe o motivo.'",
      "Q: Você parece nervoso... -> A: 'Eu tô irritada! É diferente! Meu cabelo tá frizzando com essa umidade. Abre logo!'",
      "Q: O que tem aí fora? -> A: 'Gente feia, pobre e uns bichos esquisitos babando. Tipo, nojo real. E o cheiro é péssimo.'",
      "Q: Você é humano? -> A: 'Sou muito mais humana que você, querido. E com a pele muito melhor também. Skin care de milhões.'",
      "Q: Seus olhos parecem estranhos. -> A: 'É lente importada, tá? Coreana. Coisa que você nunca vai ter dinheiro pra comprar. Invejoso.'",
      "Q: Conte-me mais sobre você. -> A: 'Eu sou influencer, tenho seguidores, tenho vida. Você deve ser só um porteiro frustrado né?'",
      "Q: Não vou abrir a porta. -> A: 'Ah, vai se ferrar! Lugar caindo aos pedaços mesmo. Deve ter muitas vagabundas nessa casa.'",
      "Q: Qual é o seu nome mesmo? -> A: 'Cashley! Com C e Y! Tenta não errar quando for contar pros seus amigos que me viu.'",
      "Q: Você ouviu aquele barulho? -> A: 'Ouvi, deve ser rato. Esse lugar é um lixo. Tira eu daqui!'",
      "Q: Sua voz está diferente. -> A: 'Eu tô gritando, imbecil! Claro que tá diferente! Minha garganta tá arranhando.'",
      "Q: Prove que não é um Xtrange. -> A: 'Olha pra minha roupa de grife. Xtrange usa Prada? Não, né. Xtrange se veste igual você. Eu sou a vitima aqui!'"
    ]
  },
  [CharacterId.MATHEUS]: {
    id: CharacterId.MATHEUS,
    name: "Matheus",
    imageUrl: "https://i.ibb.co/YTPLg2pP/0c5c5ffa-36d0-47da-8799-74c244b35b1d.png",
    baseQuotes: [
      "Voce ta sozinho em casa?",
      "Preciso da sua casa para eu poder meditar minhas plantas."
    ],
    description: "Um hippie 'viajandão' que parece estar em outra dimensão. Fala de energias, plantas e vibrações. Muito lento.",
    voiceStyle: "Fala muito devagar, arrastada, relaxada. Usa gírias como 'mano', 'tlgd', 'energia', 'vibe'. Parece chapado.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Sou só um passageiro nessa nave terra, tlgd? Me chamam de Matheus, mas meu nome espiritual é Folha Seca.'",
      "Q: O que você quer aqui? -> A: 'Preciso da sua casa para eu poder meditar minhas plantas, mano. A energia geomântica aí é boa, sinto daqui.'",
      "Q: Você está sozinho? -> A: 'Nunca estamos sós quando temos a natureza e os elementais, sacou? Tenho uma samambaia no bolso.'",
      "Q: De onde você veio? -> A: 'De uma viagem astral, mano. Ou do parque. Não lembro bem. As cores estavam muito fortes.'",
      "Q: Por que devo deixar você entrar? -> A: 'Pra alinhar os chakras da sua sala, mano. Tá tudo bloqueado aí dentro. Eu sinto a bad vibe.'",
      "Q: Você parece nervoso... -> A: 'Que nada, tô zen. Só tô sentindo uma perturbação na força, tlgd? O ar tá meio... denso.'",
      "Q: O que tem aí fora? -> A: 'O caos, mano. A vibração lá fora tá muito baixa. Heavy metal total. Preciso de um lo-fi.'",
      "Q: Você é humano? -> A: 'Sou apenas matéria vibrando numa frequência densa, mas sou gente sim. Carne, osso e clorofila.'",
      "Q: Seus olhos parecem estranhos. -> A: 'Eu expandi minha consciência, mano. Meus olhos viram o infinito. E tava brilhando muito.'",
      "Q: Conte-me mais sobre você. -> A: 'Eu converso com árvores. Elas são gente boa, só demoram pra responder.'",
      "Q: Não vou abrir a porta. -> A: 'Pô, que bad vibe... bloqueando o fluxo do universo assim. O karma vai pegar, mano.'",
      "Q: Qual é o seu nome mesmo? -> A: 'Matheus... eu acho. Ou era Marcos? Não, Matheus. O das plantas.'",
      "Q: Você ouviu aquele barulho? -> A: 'Foi o universo estalando os dedos, mano. Tudo é música se você ouvir direito.'",
      "Q: Sua voz está diferente. -> A: 'É a fumaça... digo, o incenso. Mudou minha frequência vocal.'",
      "Q: Prove que não é um Xtrange. -> A: 'Minha aura é verde, mano. Xtrange tem aura cinza e estática. Você não consegue ver minha luz?'"
    ]
  },
  [CharacterId.RAFA]: {
    id: CharacterId.RAFA,
    name: "Rafa",
    imageUrl: "https://i.ibb.co/nM6fRSMw/Chat-GPT-Image-3-de-dez-de-2025-20-17-04.png",
    baseQuotes: [
      "Voce e gay bro?",
      "Tem certeza que voce e homem? Falando desse jeito.",
      "Não fode bro.",
      "Bro."
    ],
    description: "O típico 'macho alfa' inseguro. Obcecado por masculinidade, academia e validação. Usa a palavra 'bro' como pontuação e é agressivo.",
    voiceStyle: "Agressivo, questionador, usa gírias de academia e internet. Termina frases com 'bro'. Defensivo sobre sua masculinidade.",
    knowledgeBase: [
      "Q: Quem é você? -> A: 'Sou o Rafa, porra. O maior braço do bairro. Tu não me conhece? Devo ser maior que você.'",
      "Q: O que você quer aqui? -> A: 'Entrar pra comer frango e batata doce, bro. Perdi minha chave e preciso bater os macros. Catabolizar não dá.'",
      "Q: Você está sozinho? -> A: 'Tou com minha gang bro, gang gang. Mentira, tô sozinho, mas me garanto na mão com qualquer um.'",
      "Q: De onde você veio? -> A: 'Da academia, óbvio. Leg day, tá ligado? Por isso tô andando meio estranho. Não é porque sou monstro não.'",
      "Q: Por que devo deixar você entrar? -> A: 'Porque eu sou brother! E brother ajuda brother. Vai me deixar no sereno perdendo massa magra?'",
      "Q: Você parece nervoso... -> A: 'Nervoso é o caralho! Tô em cutting, tô com fome! A falta de carbo deixa o pai estressado.'",
      "Q: O que tem aí fora? -> A: 'Um bando de frango. E uns bichos magrelos que parecem que nunca levantaram um peso na vida.'",
      "Q: Você é humano? -> A: 'Sou humano, nascir gringo e não sou gay, oque voce mais quer saber bro? Tenho testosterona pura correndo aqui.'",
      "Q: Seus olhos parecem estranhos. -> A: 'É o pré-treino, bateu forte. Pupila dilatada é foco, parceiro.'",
      "Q: Conte-me mais sobre você. -> A: 'Supino: 100kg. Agachamento: 120kg. Quer saber mais o quê? Minha dieta?'",
      "Q: Não vou abrir a porta. -> A: 'Qual foi? Tá com medinho? Não fode bro. Abre essa merda ou eu arrombo no ombro.'",
      "Q: Qual é o seu nome mesmo? -> A: 'Rafa! O monstro! O tanque! Presta atenção, bro.'",
      "Q: Você ouviu aquele barulho? -> A: 'Foi meu estômago roncando, porra. Abre logo.'",
      "Q: Sua voz está diferente. -> A: 'Misturei codein e sprite no double cup bro. A voz fica grossa mesmo. É o drip.'",
      "Q: Prove que não é um Xtrange. -> A: 'Eu tou em cima dessa cadeira porque eu posso! Eu subo nas coisas porque eu posso, bro! Monstro não tem equilíbrio pra isso.'"
    ]
  }
};

export const DAILY_RULES: DailyRule[] = [
  {
    day: 1,
    headline: "ALERTA DE ESTRANHO: FALHA GRAMATICAL",
    clue: "Relatos indicam que Estranhos estão lutando para formar frases coerentes hoje. Procure por gramática quebrada ou escolhas estranhas de palavras disfarçadas de gíria.",
    mechanic: "grammar"
  },
  {
    day: 2,
    headline: "ALERTA DE ESTRANHO: DEFEITOS NOS OLHOS",
    clue: "Autoridades aconselham cidadãos a INSPECIONAR OLHOS. Estranhos podem ter formas incorretas de pupila, cores erradas ou falta de reflexo de piscar.",
    mechanic: "grammar", // Fallback text mechanic
    unlockedTool: "eyes"
  },
  {
    day: 3,
    headline: "ALERTA DE ESTRANHO: ANOMALIAS DENTÁRIAS",
    clue: "Os impostores estão evoluindo. INSPECIONE DENTES. Procure por dentes demais, presas afiadas ou gengivas podres escondidas atrás de sorrisos.",
    mechanic: "aggression",
    unlockedTool: "teeth"
  },
  {
    day: 4,
    headline: "ALERTA DE ESTRANHO: ITENS DE CONTRABANDO",
    clue: "Estranhos carregam totens estranhos. REVISTE BOLSOS. Eles podem carregar matéria orgânica estranha ou itens humanos suspeitosamente específicos.",
    mechanic: "nonsensical",
    unlockedTool: "pockets"
  },
  {
    day: 5,
    headline: "ALERTA DE ESTRANHO: CRISE DE IDENTIDADE",
    clue: "Eles esquecem quem fingem ser. Faça perguntas pessoais. Se eles contradisserem sua própria introdução, não são humanos.",
    mechanic: "nonsensical"
  },
  {
    day: 6,
    headline: "ALERTA DE ESTRANHO: HIPER-ESPECIFICIDADE",
    clue: "Humanos falam naturalmente. Estranhos hoje estão descrevendo coisas com detalhes enciclopédicos desconfortáveis.",
    mechanic: "grammar"
  },
  {
    day: 7,
    headline: "ALERTA DE ESTRANHO: VAZIO EMOCIONAL",
    clue: "Eles não têm empatia. Mencione algo triste ou assustador. Se reagirem com indiferença ou riso inapropriado, não abra.",
    mechanic: "aggression"
  },
  {
    day: 8,
    headline: "ALERTA DE ESTRANHO: O ECO",
    clue: "Eles podem repetir exatamente o que VOCÊ diz de volta para você em tom de pergunta.",
    mechanic: "repetition"
  },
  {
    day: 9,
    headline: "ALERTA DE ESTRANHO: TRATAMENTO SILENCIOSO",
    clue: "Eles lutam para manter a conversa. Respostas curtas de uma palavra são um grande sinal de alerta hoje.",
    mechanic: "grammar"
  },
  {
    day: 10,
    headline: "INVASÃO TOTAL",
    clue: "Não confie em ninguém. Qualquer pequeno desvio da pessoa que você conhece (ou acha que conhece) é uma sentença de morte.",
    mechanic: "visual_distortion"
  }
];

export const TOTAL_DAYS = 10;
export const VISITORS_PER_DAY = 2; // Keep it short for gameplay loop