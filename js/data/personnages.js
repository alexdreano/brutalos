/* ─────────────────────────────────────────────────────────────
   LES PERSONNAGES PRINCIPAUX (dans l'ordre de rencontre)
   x, y : position en tuiles (voir js/world/map.js)
   game : identifiant du mini-jeu (js/minigames/index.js), ou null s'il n'existe pas encore
   win : première victoire ; pity : première partie perdue (le badge est donné quand même) ; lose : défaites suivantes
   id de porte : jouer une partie débloque la porte qui porte le même identifiant
   ───────────────────────────────────────────────────────────── */
export const HEROS = [
  {
    id: 'tofu', game: 'tofu', name: 'Pierre-Madeleine', x: 6.5, y: 39.2, dir: 'down', icon: '🔪', badge: 'Badge Tofu',
    look: { skin: '#e9b48a', hair: 'crop', hairC: '#33211b', top: '#2f6d8c', shortSleeve: true, apron: '#fff6e3', pants: '#2a2a3c', bw: 14, bodyH: 8, legH: 3, headW: 13, brow: true, bg: '#c4493f' },
    quest: 'Va parler à Pierre-Madeleine, chez Music Rights',
    before: ["Ah, te voilà ! Pierre-Madeleine, Music Rights. On négocie les contrats avec les distributeurs de musique.", "Regarde mon équipe : ils sont stressés du slip. Moi je gère. J'ai un Excel pour ça. Et du tofu.", "Tu veux sortir d'ici ? Le portique ne s'ouvre qu'aux gens qui ont compris le tofu.", "Et pour comprendre le tofu… il faut ÊTRE le tofu.", "Face à toi, le chef Kiritsugu. Il coupe tout ce qui bouge. Et surtout ce qui ne bouge pas.", "Essaie de tenir 30 secondes. Et si tu finis en brunoise, je t'ouvre quand même : l'important, c'est de monter sur la planche."],
    ask: 'Tu montes sur la planche ?',
    win: ["…Soyeux à l'extérieur. Ferme à l'intérieur. Je suis ému.", "Prends mon Badge Tofu. Le portique est ouvert.", "Monte voir Florent. S'il n'est pas à son poste, tu sais où il est."],
    lose: ["Aïe. T'es en dés, là.", "Regarde le couteau, pas le chef. Et la ligne rouge, c'est là où il va frapper."],
    pity: ["Aïe. En dés. Mais tu es monté sur la planche, et ça, peu de gens osent.", "Le Badge Tofu est à toi. Le portique est ouvert.", "Monte voir Florent. Et reviens te faire découper quand tu veux."],
    after: ["Alors, le tofu te manque ? Le chef a aiguisé ses couteaux."], askAgain: 'Une nouvelle découpe ?',
  },
  {
    id: 'toilet', game: 'toilet', name: 'Florent Mollement', x: 13, y: 21.6, dir: 'down', icon: '🧻', badge: 'Badge PQ',
    look: { skin: '#f0bd97', hair: 'bald', hairC: '#6b4a35', beard: 'stubble', beardC: '#4a342a', top: '#23202f', print: 'bolt', pants: '#3b4a78', bw: 10, bodyH: 10, legH: 8, brow: false, bg: '#2f6d8c' },
    quest: 'Trouve Florent Mollement. Il est aux toilettes, évidemment',
    before: ["Hein ? Occupé ! … Ah, c'est toi. Quarante-sept minutes que je suis là. Petite session.", "Florent, équipe Legal. Dehors, on me parle d'API, de cloud, de tokens. Je signe, mais je ne sais pas ce que je signe.", "Ici, au moins, je comprends comment tout fonctionne. Et puis il y a l'acoustique.", "Le carrelage, la réverb, la solitude… C'est là-dedans que j'ai écrit tout mon répertoire.", "Ce soir je joue mon concert, sur le trône. Mais mon matos est pourri : cordes qui pètent, ampli qui se débranche…", "J'ai la poisse, quoi. Tu répareras pendant que je joue."],
    ask: 'Tu montes sur scène avec moi ?',
    win: ["Tu as entendu cette réverb ?! J'ai les jambes engourdies, mais c'est l'émotion.", "Tiens, le Badge PQ. Triple épaisseur.", "Continue par l'aile du haut, tu tomberas sur Chicken Kevin et les développeurs. Moi, je reste. J'ai un contrat à relire."],
    lose: ["Le public a tiré la chasse. Ça arrive aux meilleurs.", "Quand la guitare s'éteint : le plus sur le plus, le moins sur le moins. Même le Legal a compris."],
    pity: ["Le public a tiré la chasse. Mais tu es monté sur scène, et ça, c'est rock.", "Tiens, le Badge PQ. Triple épaisseur, même pour les répétitions.", "Continue par l'aile du haut, tu tomberas sur Chicken Kevin. Moi, je reste. On refera un concert."],
    after: ["On fait un rappel ? J'ai pris un magazine, au cas où."], askAgain: 'Rejouer le concert ?',
  },
  {
    id: 'kevin', game: 'skate', name: 'Chicken Kevin', x: 26.6, y: 8.4, dir: 'down', icon: '🛹', badge: 'Badge Skate',
    look: { skin: '#d99a66', hair: 'surfer', hairC: '#e8c062', beard: 'full', beardC: '#b07f3a', headShades: true, necklace: true, top: '#2fa8a0', print: 'hawaii', shortSleeve: true, pants: '#d8584f', shoes: '#fff6e3', bw: 10, legH: 6, phones: null, bg: '#ff8a5c' },
    quest: 'Remonte vers Chicken Kevin, chez les développeurs',
    before: ["Yooo. Chicken Kevin. Pourquoi Chicken ? Longue histoire, mon pote. Y avait un half-pipe, et un poulet.", "Je bosse avec les devs. Super équipe, mais ils flippent. L'IA par-ci, l'IA par-là. Toute la journée, frérot.", "Moi je leur dis : une IA, ça sait coder, mais ça sait pas poser un kickflip. Ça les rassure pas.", "D'ailleurs, ils ont envoyé un robot au skatepark pour apprendre à me remplacer. Je te laisse gérer ça.", "Viens, on sort. Deux minutes, cinq défis. Essaie de m'en plaquer TROIS. Le badge, lui, est pour tous ceux qui montent sur la planche."],
    ask: 'On va rider ?',
    win: ["FRÉROT. T'as vu cette session ?! J'ai une plume qui s'est décollée.", "Tiens, le Badge Skate. Frotte-le sur ton grip, ça porte bonheur.", "De l'autre côté du portique, c'est la Research. Gabriel est sympa. Enfin… Gabriel est là."],
    lose: ["Le béton, ça rappelle qu'on est vivant.", "Commence par la table de réunion : tu fonces droit, Espace en haut du tremplin, puis F. Ensuite le grand rail."],
    pity: ["T'es tombé, t'es remonté. C'est ça, le skate, mon pote.", "Le Badge Skate est à toi. Le reste, c'est des genouillères.", "De l'autre côté du portique, c'est la Research. Gabriel est sympa. Enfin… Gabriel est là."],
    after: ["Le park est ouvert jusqu'au coucher du soleil. Et le soleil, il se couche jamais là-bas."], askAgain: 'Une autre session ?',
  },
  {
    id: 'gabriel', game: 'bebe', name: 'Gabriel Messmer Brocolis', x: 43, y: 10.5, dir: 'down', icon: '🍋', badge: 'Badge Citron',
    look: { skin: '#e2aa7c', hair: 'curly', hairC: '#38241b', beard: 'short', beardC: '#38241b', top: '#1d1b2a', print: 'lemon', pants: '#4d5b6e', glasses: true, bw: 10, bodyH: 7, legH: 3, bg: '#d9a51e' },
    quest: "Traverse jusqu'à Gabriel, à la Research",
    before: ["¡Joder, qué susto! On frappe avant d'entrer, coño !", "Gabriel Messmer Brocolis. De Murcia. La capitale mondiale du citron, hostia. Goûte. GOÛTE, je te dis.", "Ici c'est la Research. On fait du traitement du signal, des maths, des vraies choses. Pas des PowerPoints de mierda.", "Et si tu viens des RH, tu fais demi-tour et tu te vas a tomar por culo. … Non ? Bueno. Alors tu peux rester.", "Tu écoutes Dream Theater ? Vingt-quatre minutes, la chanson. En 7/8. Une transformée de Fourier avec des solos, tío. J'en pleure.", "Bon. Je t'explique. Je vais être papa. Pour la DEUXIÈME fois. Le premier m'a déjà volé trois ans de sommeil, hostia.", "Il faut que je m'entraîne. Une nuit complète. Couche, biberon, rot, berceuse. Tu essaies, je te donne le badge. Même si tu craques à minuit."],
    ask: 'Tu gardes le bébé cette nuit ?',
    win: ["Il… il dort ? Sept heures du matin et il DORT ? Te quiero, cabrón.", "Toma, le Badge Citron. Et un citron. C'est non négociable.", "Descends voir Alexandre au studio, tout en bas. Dis-lui de baisser le volume, coño, j'ai un bébé."],
    lose: ["Tu as réveillé tout Murcia. TOUT. MURCIA.", "Regarde la bulle, joder ! Et après le biberon, le rot. TOUJOURS le rot."],
    pity: ["Tu as réveillé tout Murcia. Mais tu as essayé, tío. Mon frère, lui, il a raccroché.", "Toma, le Badge Citron. Entre pères épuisés, on se comprend.", "Descends voir Alexandre au studio, tout en bas. Dis-lui de baisser le volume, coño, j'ai un bébé."],
    after: ["Chut. CHUT. Il vient de s'endormir. Si tu le réveilles, te mato."], askAgain: 'Refaire une nuit ?',
  },
  {
    id: 'dre', game: 'padel', name: 'Dr Dre', x: 43, y: 43.6, dir: 'down', icon: '🎾', badge: 'Badge Padel',
    look: { skin: '#edb78f', hair: 'crop', hairC: '#3f2a1e', beard: 'short', beardC: '#3f2a1e', eye: '#3f9bf0', top: '#2c3e63', hood: true, pants: '#2a2a3c', phones: '#a238ff', bw: 10, legH: 5, bg: '#5a17a0' },
    quest: 'Descends voir Dr Dre, dans son studio',
    before: ["Entre, entre. Alexandre. Mais ici, tout le monde dit Dr Dre.", "Je suis de l'équipe Deezer For Creators. Les autres, là-haut, travaillent avec les artistes. Moi, j'ai pris la moitié de l'étage pour mes guitares. Personne n'a rien dit. Personne n'entend plus rien.", "Tu viens pour une ordonnance ? Je prescris toujours la même chose : une pentatonique, matin, midi et soir. Et on monte le gain si les symptômes persistent.", "Pour le dernier badge, on sort les raquettes. Un padel, en un contre un, au soleil. Tu joues avec mes couleurs.", "Tu choisis ton adversaire : Gabi, Flo, Kevin ou Pierre. Du plus facile au plus méchant. Premier à deux jeux."],
    ask: 'On va sur le court ?',
    win: ["Tu l'as fumé. Proprement. J'ai presque lâché la guitare pour regarder.", "Badge Padel. C'était le dernier. Le bâtiment est à toi, maintenant. Bon courage."],
    lose: ["Va dans le cercle jaune, et frappe quand il se referme. Comme un bon riff : tout est dans le placement.", "Et si l'autre monte au filet, lobe-le. Ça rend fou."],
    pity: ["Pas grave. Ta raquette est désaccordée, c'est tout.", "Badge Padel. Tu es venu, tu as joué, tu as transpiré : ça suffit. C'était le dernier, le bâtiment est à toi.", "Et la revanche, c'est quand tu veux."],
    after: ["Pierre, tu l'as battu ? Non ? Alors tu sais ce qu'il te reste à faire."], askAgain: 'Un autre match ?',
  },
];
export const QUEST_END = "Tu as fait le tour ! Rejoue les épreuves pour battre tes records";
