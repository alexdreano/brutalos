/* ─────────────────────────────────────────────────────────────
   PLAN DES BUREAUX — un U retourné. Unité : la tuile (16 px).
   Pour réaménager : déplacer / ajouter les lignes island(), put(), deco()…
   ───────────────────────────────────────────────────────────── */
export const T = 16, W = 52, H = 56;

export function buildMap() {
  const wall = Array.from({ length: H }, () => new Uint8Array(W));
  const floor = Array.from({ length: H }, () => Array(W).fill('street'));
  const objs = [], decos = [], seats = [], gates = [], zones = [];

  const fill = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { floor[y][x] = f; } };
  const walls = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) wall[y][x] = 1; };
  const open = (x0, y0, x1, y1, f) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { wall[y][x] = 0; floor[y][x] = f; } };
  // put(type, x, y, largeur, hauteur au sol, options)
  const put = (t, x, y, w = 1, h = 1, o = {}) => objs.push({ t, x, y, w, h, v: 0, ...o });
  const deco = (t, x, y, ...a) => decos.push({ t, x, y, a });
  let dv = 0, style = 0; // style d'écran : 1 tableur, 2 contrat, 3 code, 4 signal, 5 studio
  // îlot de n bureaux doubles ; places = 'HB' par bureau : H = quelqu'un en haut, B = en bas, '.' = vide
  const island = (x, y, ...places) => places.forEach((p, i) => {
    put('desk', x + i * 2, y, 2, 2, { v: style * 100 + dv++ });
    seats.push({ x: x + i * 2 + 1, y, dir: 'down', on: p.includes('H') }, { x: x + i * 2 + 1, y: y + 2, dir: 'up', on: p.includes('B') });
  });

  /* ── Gros œuvre ── */
  fill(17, 17, 34, H - 1, 'grass'); fill(0, 53, W - 1, H - 1, 'street');
  walls(1, 0, 50, 2); walls(1, 0, 1, 51); walls(50, 0, 50, 51);
  walls(16, 14, 35, 16); walls(16, 14, 16, 51); walls(35, 14, 35, 51);
  walls(1, 49, 16, 51); walls(35, 49, 50, 51);
  fill(2, 3, 49, 13, 'wood'); fill(2, 3, 15, 48, 'wood'); fill(36, 3, 49, 48, 'wood');

  /* ── Aile gauche, tout en bas : Music Rights (Pierre-Madeleine) ── */
  zones.push({ x0: 2, y0: 36, x1: 15, y1: 48, team: 'music', name: 'Music Rights', sub: 'Aile gauche' }); style = 1;
  walls(2, 33, 15, 35); open(8, 33, 9, 35, 'wood'); gates.push({ id: 'tofu', x: 8, y: 33, w: 2, h: 3, dir: 'h' });
  put('desk', 3, 37, 2, 2, { v: 100, look: "Le bureau de Pierre-Madeleine. Un Excel de 90 000 lignes, un couteau japonais et un bloc de tofu qui a l'air inquiet." });
  island(11, 38, 'H', 'B'); island(3, 42, 'HB', 'B'); island(11, 44, 'HB', 'HB');
  put('board', 12, 36, 2, 1, { look: '« Contrats qui expirent ce soir : 14 ». Le 14 a été réécrit plusieurs fois.' }); put('printer', 2.3, 36, 1, 1, { look: "L'imprimante. Bourrage papier page 3 sur 412." });
  put('plant', 15, 48); put('plant', 15, 36); put('mat', 4, 48, 2, 1, { flat: 1 });
  deco('poster', 11.2, 34, 0); deco('clock', 6.4, 34); deco('gold', 14, 34, 0);

  /* ── Aile gauche, milieu : le Legal, et les toilettes à droite (Florent) ── */
  zones.push({ x0: 11, y0: 18, x1: 15, y1: 23, team: 'wc', name: 'Le Petit Coin', sub: 'Occupé depuis 47 minutes' }, { x0: 2, y0: 18, x1: 15, y1: 32, team: 'legal', name: 'Legal', sub: 'Aile gauche' }); style = 2;
  walls(2, 15, 15, 17); open(8, 15, 9, 17, 'wood'); gates.push({ id: 'toilet', x: 8, y: 15, w: 2, h: 3, dir: 'h' });
  walls(10, 18, 10, 21); walls(10, 24, 15, 26); fill(10, 18, 15, 23, 'wc');
  put('sink', 11, 18, 1, 1, { look: "Plus de savon. Il n'y en a jamais eu." });
  for (let i = 0; i < 2; i++) { put('toilet', 12.5 + i * 1.9, 18, 1, 1, { look: i ? 'Occupé. Enfin, ça sent comme si.' : 'La cabine de Florent. Il y a un coussin, une liseuse et une plaque à son nom.' }); put('stall', 12.1 + i * 1.9, 18, .3, 1.4); }
  put('amp', 14, 23, 2, 1, { look: "L'ampli de Florent. Oui, dans les toilettes. Un câble pas très bien branché en sort. Ça promet." });
  island(3, 20, 'HB', 'HB'); island(3, 27, 'HB', 'H'); island(11, 29, 'HB', 'B');
  put('printer', 2.3, 24, 1, 1, { look: 'Une pile de contrats à archiver. Le plus récent parle de « minitel ».' }); put('plant', 15, 32); put('plant', 2, 32); put('printer', 6, 18, 1, 1, { look: "L'imprimante du Legal. Ils impriment les mails pour pouvoir les signer." });
  deco('wc', 11.2, 25); deco('poster', 3, 16, 3); deco('clock', 5.2, 16);

  /* ── Aile du haut, avec l'angle nord-ouest : les développeurs (Chicken Kevin) ── */
  zones.push({ x0: 2, y0: 3, x1: 29, y1: 14, team: 'tech', name: 'La Tech', sub: 'Aile du haut' }); style = 3;
  fill(2, 3, 15, 14, 'violet'); fill(16, 3, 29, 13, 'violet'); open(8, 15, 9, 17, 'wood');
  island(3, 5, 'HB', 'B'); island(3, 10, 'B', 'H'); island(11, 5, 'HB', 'H'); island(18, 5, 'HB', 'B', 'H'); island(18, 11, 'H', 'H', '.'); island(25, 11, 'H', 'H');
  put('board', 12, 3, 2, 1, { look: '« Jours depuis la dernière fois qu\'on a parlé de l\'IA : 0 ».' }); put('plant', 15, 13); put('plant', 2, 14); 
  put('servers', 16, 3, 1, 1, { look: 'Le serveur de prod. Ne pas débrancher. NE PAS DÉBRANCHER.' }); put('servers', 17, 3, 1, 1, { look: "Un serveur plein de cartes graphiques. Les devs l'évitent du regard." });
  put('surfboard', 26, 3, 1, 1, { look: 'La planche de Kevin. On est à 200 km de la mer.' }); put('skateboards', 27, 3, 1, 1, { look: 'Les skates de Kevin. Il y a encore de la cire dessus, et une plume.' }); put('palm', 28, 4, 2, 1);
  deco('window', 3, 1, 44); deco('window', 8, 1, 44); deco('window', 18.6, 1, 44); deco('neon', 22, 1);

  /* ── Haut de l'aile droite : la Research (Gabriel Messmer Brocolis) ── */
  walls(30, 3, 30, 7); walls(30, 10, 30, 14); gates.push({ id: 'kevin', x: 30, y: 8, w: 1, h: 2, dir: 'v' }); floor[8][30] = floor[9][30] = 'wood';
  zones.push({ x0: 31, y0: 3, x1: 49, y1: 19, team: 'research', name: 'La Research', sub: "Haut de l'aile droite" }); style = 4;
  fill(31, 3, 49, 13, 'green'); fill(36, 14, 49, 19, 'green');
  put('vinyl', 31, 3, 2, 1, { v: 1, look: 'Toute la discographie de Dream Theater. En triple. Défense de toucher, en deux langues.' }); put('board', 34, 3, 2, 1, { v: 1, look: "Une transformée de Fourier, trois intégrales, et en bas : « LES RH N'ONT RIEN À FAIRE ICI »." }); put('board', 37, 3, 2, 1, { v: 1, look: 'Une démonstration. La conclusion est : « trivial ». Il y a 40 lignes.' });
  island(32, 11, 'H', 'H'); island(45, 6, 'HB', 'H'); island(37, 15, 'HB', 'B'); island(45, 15, 'H', 'HB');
  for (let i = 0; i < 4; i++) put('lemon', 40 + i * 1.3, 3, 1, 1, { look: ['Un citronnier de Murcia. Une étiquette dit : « NO TOCAR, COÑO ».', 'Un citronnier. Il sent meilleur que les toilettes de Florent.', 'Un citronnier nommé Portnoy.', 'Un citronnier nommé Petrucci. Il pousse en 7/8.'][i] });
  put('broccoli', 49, 12, 1, 1, { look: 'Un brocoli en pot. Souvenir de famille.' }); put('lemon', 36, 12, 1, 1, { look: 'Encore un citronnier.' }); put('speaker', 49, 3);
  deco('window', 40.4, 1, 44); deco('window', 45, 1, 44); deco('poster', 33.2, 1, 1); deco('poster', 36, 1, 2);

  /* ── Aile droite, milieu : Deezer For Creators ── */
  walls(36, 20, 49, 22); open(42, 20, 43, 22, 'wood'); gates.push({ id: 'gabriel', x: 42, y: 20, w: 2, h: 3, dir: 'h' });
  zones.push({ x0: 36, y0: 23, x1: 49, y1: 35, team: 'creators', name: 'Deezer For Creators', sub: 'Aile droite' }); style = 5; fill(36, 23, 49, 35, 'sand');
  island(37, 25, 'HB', 'H'); island(45, 25, 'B', 'H'); island(37, 31, 'B', 'H'); island(45, 31, 'HB', 'H');
  put('mic', 36, 23, 1, 1, { look: 'Un micro. Un artiste l\'a oublié. Il va dire que c\'est nous.' }); put('vinyl', 40, 23, 2, 1, { v: 2, look: 'Les disques des artistes maison. Tous dédicacés, un seul bien orthographié.' }); put('plant', 49, 35); put('plant', 36, 35); put('speaker', 49, 23);
  deco('screen', 37, 21); deco('gold', 45, 21, 0); deco('gold', 46.2, 21, 1); deco('gold', 47.4, 21, 0);

  /* ── Aile droite, tout en bas : l'autre moitié, le studio guitare (Dr Dre, alias Alexandre) ── */
  walls(36, 36, 49, 38); open(41, 36, 44, 38, 'wood');
  zones.push({ x0: 36, y0: 39, x1: 49, y1: 48, team: 'studio', name: 'Le Studio Guitare', sub: "Aile droite, tout au fond" }); fill(36, 39, 49, 48, 'studio');
  put('guitars', 36, 39, 3, 1, { look: 'Trois guitares. « La quatrième est en réparation. La cinquième aussi. Non, ce n\'est pas trop. »' }); put('guitars', 46, 39, 3, 1, { v: 1, look: 'Encore trois guitares. Elles sont toutes différentes. Il insiste beaucoup là-dessus.' });
  put('amp', 36, 42, 2, 1, { look: "Un ampli à lampes. Il va jusqu'à 11." }); put('amp', 36, 44, 2, 1, { look: "Le même ampli, mais « avec plus de grain »." }); put('amp', 48, 42, 2, 1, { look: 'Un ampli. Les voisins du dessous ont déménagé.' });
  put('pedals', 38.6, 43.4, 2, 1, { flat: 1 }); put('mic', 46.6, 42, 1, 1, { look: "Un micro, pointé sur l'ampli. Au millimètre. NE PAS BOUGER." });
  put('console', 41, 46, 4, 2, { look: 'Une table de mixage à 19 pistes. Dix-huit sont des guitares.' }); put('sofa', 46, 46, 3, 1, { v: 1 }); put('plant', 36, 48); put('speaker', 39.6, 46); put('speaker', 45.2, 46);
  deco('foam', 37, 37, 40); deco('gold', 45.4, 37, 0); deco('gold', 46.6, 37, 1); deco('poster', 48, 37, 1);

  /* ── Cour intérieure (visible, pas accessible) ── */
  fill(24, 17, 27, 55, 'path'); fill(17, 32, 34, 35, 'path');
  put('fountain', 24, 32, 4, 3); [[18, 21], [21, 25], [30, 20], [32, 26], [18, 40], [21, 45], [30, 41], [32, 47], [19, 29], [31, 30], [29, 51], [18, 50]].forEach(([x, y], i) => put('tree', x, y, 2, 1, { v: i % 3 === 0 ? 1 : 0 }));
  put('bench', 21, 31, 2, 1); put('bench', 29, 37, 2, 1); put('bench', 21, 37, 2, 1);

  return { wall, floor, objs, decos, seats, gates, zones };
}
export const isOut = f => f === 'grass' || f === 'path' || f === 'street';
