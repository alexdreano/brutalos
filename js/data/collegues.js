/* ─────────────────────────────────────────────────────────────
   LES COLLÈGUES QUI SE PLAIGNENT
   Ils occupent les bureaux de leur équipe (team), dans l'ordre de la carte. Ajoute-en autant que tu veux :
     { team: 'tech', name: 'Prénom', lines: ['Phrase 1', 'Phrase 2'], look: {...} }   (look facultatif)
   Pour en placer un debout à un endroit précis : ajoute x, y (en tuiles) et dir.
   ───────────────────────────────────────────────────────────── */
export const COLLEGUES = [
  // Music Rights : contrats avec les distributeurs, stress et Excel
  { team: 'music', name: "Solène", lines: ["Le distributeur veut 2 % de plus. Moi je veux dormir."] },
  { team: 'music', name: "Mathieu", lines: ["Je mange devant mon Excel. Je dors devant mon Excel. Ma femme a demandé un onglet."] },
  { team: 'music', name: "Inès", lines: ["Le contrat expire à minuit. Il est 11 h. Je suis déjà en apnée."] },
  { team: 'music', name: "Baptiste", lines: ["RECHERCHEV m'a renvoyé #N/A. Moi aussi, je me sens #N/A."] },
  { team: 'music', name: "Camille", lines: ["Si on ne signe pas ce soir, on perd 4 millions de titres. Et moi, mes cheveux."] },
  { team: 'music', name: "Hugo", lines: ["V12_final_FINAL_signé_v3.xlsx. C'est pas le bon."] },
  { team: 'music', name: "Margaux", lines: ["Ne touche pas à ma souris. Il y a 90 000 lignes sélectionnées."] },
  { team: 'music', name: "Romain", lines: ["J'ai le slip en feu. C'est une expression. Enfin, je crois."] },
  { team: 'music', name: "Clémence", lines: ["Ils ont rappelé. Ils raccrochent. Ils rappellent. C'est ça, négocier."] },
  // Legal : dépassés par la tech
  { team: 'legal', name: "Bénédicte", lines: ["Ils ont lancé trois projets pendant que je lisais le titre du premier."] },
  { team: 'legal', name: "Yanis", lines: ["Florent est aux toilettes depuis 10 h. Au début on s'inquiétait. Maintenant on parie."] },
  { team: 'legal', name: "Aïcha", lines: ["« Le contrat est dans le cloud. » Très bien. Et le nuage, il est de quel droit ?"] },
  { team: 'legal', name: "Hubert", lines: ["On m'a demandé de valider une API. J'ai répondu qu'il fallait la faire signer."] },
  { team: 'legal', name: "Édith", lines: ["C'est quoi un sprint ? Parce que moi, j'ai mal aux genoux."] },
  { team: 'legal', name: "Thibault", lines: ["Hier c'était les NFT, ce matin l'IA générative. Je n'ai pas fini la clause sur le MP3."] },
  { team: 'legal', name: "Noémie", lines: ["On m'a mise sur un projet « agile ». J'ai fourni un certificat médical."] },
  { team: 'legal', name: "Karim", lines: ["Le mot « token » apparaît 212 fois. J'ai mis « jeton » partout. Ils sont furieux."] },
  { team: 'legal', name: "Élodie", lines: ["Je suis assise à côté des toilettes. C'était ça ou la clim."] },
  { team: 'legal', name: "Victor", lines: ["Tout va trop vite. On peut faire un avenant pour ralentir ?"] },
  // La Tech : ne parlent que de l'IA
  { team: 'tech', name: "Adrien", lines: ["L'IA a écrit mon code. L'IA a relu mon code. Je suis venu pour la chaise."] },
  { team: 'tech', name: "Morgane", lines: ["J'ai demandé à l'IA si elle allait me remplacer. Elle a dit « Excellente question ! »."] },
  { team: 'tech', name: "Kenji", lines: ["Quinze ans de C++, et je me fais corriger par un chatbot. Poliment, en plus."] },
  { team: 'tech', name: "Lucie", lines: ["Hier l'agent a fermé 40 tickets. Moi, j'ai fermé la fenêtre. J'avais froid."] },
  { team: 'tech', name: "Damien", lines: ["Dans six mois, on est tous au chômage. Je le dis depuis dix-huit mois."] },
  { team: 'tech', name: "Sarah", lines: ["Je dis toujours merci à l'IA. Au cas où. Elle se souviendra de moi."] },
  { team: 'tech', name: "Florian", lines: ["Je me reconvertis en boulanger. Une IA, ça ne pétrit pas. … Ça ne pétrit pas, hein ?"] },
  { team: 'tech', name: "Anaïs", lines: ["J'ai mis de l'IA dans mon IA. Maintenant elles font des réunions sans moi."] },
  { team: 'tech', name: "Paul", lines: ["T'as vu le nouveau modèle ? Sorti ce matin. Celui de ce matin est déjà dépassé."] },
  { team: 'tech', name: "Nina", lines: ["Je fais exprès de laisser des bugs. Ça prouve que je suis humaine."] },
  { team: 'tech', name: "Quentin", lines: ["« Prompt engineer », c'est juste dire s'il te plaît avec un salaire."] },
  { team: 'tech', name: "Julien", lines: ["J'ai entraîné un modèle à râler comme moi. Il est meilleur."] },
  { team: 'tech', name: "Fatou", lines: ["Kubernetes, Rust, WebGPU… et c'est un autocomplete géant qui va avoir ma peau."] },
  { team: 'tech', name: "Olivier", lines: ["Mon neveu de 9 ans a vibe-codé une appli ce week-end. Elle a plus d'utilisateurs que la mienne."] },
  { team: 'tech', name: "Jade", lines: ["Toi, t'es un humain ? Prouve-le. Clique sur les feux rouges."] },
  { team: 'tech', name: "Grégoire", lines: ["La seule chose que l'IA ne me prendra pas, c'est mon mal de dos."] },
  // La Research : maths, signal, et haine des RH
  { team: 'research', name: "Simon", lines: ["La clim fait un la bémol à 415 Hz. Personne d'autre ne l'entend. Je vous hais."] },
  { team: 'research', name: "Charlotte", lines: ["Les RH m'ont demandé de « sourire plus ». J'ai répondu avec une matrice singulière."] },
  { team: 'research', name: "Bastien", lines: ["Ton pas a une période de 0,6 seconde. C'est agaçant. Va-t'en."] },
  { team: 'research', name: "Leïla", lines: ["Soit x un collègue. Supposons x supportable. Contradiction. CQFD."] },
  { team: 'research', name: "Maxime", lines: ["C'est trivial. Non, je n'expliquerai pas. C'est trivial."] },
  { team: 'research', name: "Agathe", lines: ["Le team building tend vers zéro quand ma présence tend vers zéro. Et inversement."] },
  { team: 'research', name: "Rayan", lines: ["Je fenêtre en Hann, lui en Hamming. On ne se parle plus depuis 2021."] },
  { team: 'research', name: "Zoé", lines: ["Je n'aime pas les gens. Je n'aime pas les RH. J'aime bien les ondelettes."] },
  { team: 'research', name: "Bertille", lines: ["Un RH est passé ici, un jour. On l'a filtré. Passe-bas."] },
  { team: 'research', name: "Lucas", lines: ["Gabriel met Dream Theater à fond et jure en espagnol. C'est le plus sociable d'entre nous."] },
  { team: 'research', name: "Irène", lines: ["Tu bouches mon spectre. Décale-toi de deux bins."] },
  // Deezer For Creators : avec les artistes
  { team: 'creators', name: "Salomé", lines: ["L'artiste veut que la pochette soit « plus bleue, mais en rouge »."] },
  { team: 'creators', name: "Lou", lines: ["Un rappeur m'a appelée à 4 h du matin pour me lire ses statistiques. Il pleurait. Moi aussi."] },
  { team: 'creators', name: "Antoine", lines: ["Il a sorti son album sans nous le dire. Dans la mauvaise langue. Sous un autre nom."] },
  { team: 'creators', name: "Pauline", lines: ["« C'est quand que je perce ? » Dix-sept messages. C'est ma mère. Elle fait de l'ambient."] },
  { team: 'creators', name: "Manon", lines: ["On a organisé une rencontre avec un artiste. Il est venu avec 34 cousins."] },
  { team: 'creators', name: "Gaëlle", lines: ["Le groupe s'est séparé pendant la visio. J'ai dû partager l'écran en deux."] },
  { team: 'creators', name: "Étienne", lines: ["Un DJ m'a demandé des streams « comme cadeau d'anniversaire »."] },
  { team: 'creators', name: "Ophélie", lines: ["Alexandre est dans le studio, en dessous. Il a dit « cinq minutes ». C'était au printemps."] },
  { team: 'creators', name: "Capucine", lines: ["Je connais tous les artistes personnellement. Aucun ne connaît mon prénom."] },
  { team: 'creators', name: "Nassim", lines: ["Il veut être en tête de playlist. Son morceau dure onze secondes."] },
  // Debout, à des endroits précis
  { name: 'Martine, accueil', x: 7.5, y: 46.4, dir: 'left', look: { skin: '#f0b98d', hair: 'bun', hairC: '#8d8791', top: '#d8584f', glasses: true, pants: '#33324a' }, lines: ["Bienvenue chez Deezer ! Enfin… bienvenue. L'enthousiasme, ils l'ont mis au budget de l'an prochain.", "Flèches pour marcher, Maj pour courir, Espace pour parler aux gens. Si tu tiens vraiment à parler aux gens.", "Ici, une porte ne s'ouvre qu'avec un badge. Et les badges, ce sont les cinq gars bizarres qui les ont.", "Commence par Pierre-Madeleine, au fond de l'open space. Petit, costaud, tablier. Tu peux pas le rater."] },
  { name: 'Didier, maintenance', x: 12.6, y: 27.6, dir: 'down', look: { skin: '#e3a273', hair: 'beanie', hairC: '#8d8791', beard: 'mustache', top: '#e0a13a', pants: '#34406b', bw: 12 }, lines: ["Le bouton de la chasse est usé. Usé ! C'est de l'inox !", "Je dis pas que c'est Florent. Je dis que ça a commencé quand Florent est arrivé."] },
  { name: 'Une stagiaire', x: 19.5, y: 9, dir: 'right', walk: 4, look: { skin: '#c98457', hair: 'ponytail', hairC: '#1c1a2b', top: '#8c5bd0', pants: '#4d5b6e' }, lines: ["Je cherche la salle « Daft Punk ». On m'a envoyée en salle « Francis Cabrel ». Ça n'existe pas.", "Ça fait trois tours que je fais."] },
  { name: 'Un consultant', x: 43, y: 28.8, dir: 'right', walk: 2, look: { skin: '#f7cba4', hair: 'side', hairC: '#b5793a', top: '#2a2a3c', coat: '#d8584f', pants: '#2a2a3c' }, lines: ["Je facture à la journée pour vous dire ce que vous savez déjà. Voici un schéma."] },
  { name: 'Un RH égaré', x: 39, y: 8.6, dir: 'down', walk: 2, look: { skin: '#9c6240', hair: 'buzz', hairC: '#1c1a2b', top: '#3f9d7a', pants: '#33324a', glasses: true }, lines: ["Je suis venu proposer un afterwork. Ils m'ont lancé un citron. Un citron ENTIER."] },
];
// Petites plaintes qui flottent au-dessus des têtes quand on passe à côté
export const SOUPIRS = ['Pfff…', 'Encore une réu…', 'Vivement vendredi', "C'est urgent, il paraît", 'Qui a mangé mon yaourt ?', '« ASAP »…', 'Je démissionne. Demain.', 'Mon mot de passe a expiré', 'Répondre à tous. Bravo.', 'Il est QUE 10 h ?', "J'ai plus de batterie", 'Slack est en panne. Enfin.', 'On manque de process', 'On a trop de process', 'Teams a planté', "C'est pas dans ma fiche de poste", 'Le wifi…', "J'ai mal au dos", 'Encore une MAJ', 'Tu me vois, là ?'];
