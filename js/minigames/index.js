/* Registre des mini-jeux. Pour en ajouter un :
   1. créer js/minigames/mon-jeu.js qui exporte  start(root, { best, difficulty, done })
      - root : <div> plein écran à remplir ; done({ won, score, label }) quand c'est fini
      - la fonction renvoie { destroy() }
   2. l'ajouter ici, puis mettre game: 'mon-jeu' sur le personnage (js/data/personnages.js). */
export const MINIGAMES = {
  tofu: { title: 'Être le Tofu', load: () => import('./tofu.js'), unit: v => v.toFixed(1).replace('.', ',') + ' s' },
  toilet: { title: 'Toilet Hero', load: () => import('./toilet.js'), unit: v => v.toLocaleString('fr-FR') + ' pts' },
  skate: { title: 'Kevin Pro Skater', load: () => import('./skate.js'), unit: v => v.toLocaleString('fr-FR') + ' pts' },
  bebe: { title: 'Nuit blanche à Murcia', load: () => import('./bebe.js'), unit: v => Math.round(v) + ' min de sommeil' },
  padel: { title: 'Padel, joder !', load: () => import('./padel.js'), unit: v => v.toLocaleString('fr-FR') + ' pts' },
};
