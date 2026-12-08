/* Art+ — base de contenus éditoriaux.
 * Chaque histoire est écrite à la main. Chaque zoom est une zone [x, y, largeur, hauteur]
 * en pourcentage de l'image. Aucune génération automatique de texte.
 */
window.CATALOG = [
{
  id: 'holbein-ambassadors',
  title: 'Les Ambassadeurs',
  artist: 'Hans Holbein le Jeune',
  year: '1533',
  medium: 'Huile sur panneau de chêne',
  size: '207 × 209,5 cm',
  museum: 'National Gallery',
  city: 'Londres',
  hook: 'Ce tableau cache une tête de mort. Tu la vois ?',
  source: 'https://commons.wikimedia.org/wiki/File:Hans_Holbein_the_Younger_-_The_Ambassadors_-_Google_Art_Project.jpg',
  slides: [
    { t: 'cover' },
    { r: [12, 7, 22, 20], k: 'À gauche', h: 'Jean de Dinteville, 29 ans', p: 'Ambassadeur du roi de France François Ier à Londres, c’est lui qui commande le tableau. Fourrure, satin rose, médaille de l’ordre de Saint-Michel : tout dit la richesse et le pouvoir.' },
    { r: [10, 47, 19, 11], k: 'Le détail qui date', h: 'Son âge est gravé sur le poignard', p: 'Sur le fourreau doré, une inscription latine : « AET. SUAE 29 », « à l’âge de 29 ans ». Holbein signe ainsi une sorte de carte d’identité peinte.' },
    { r: [74, 9, 22, 19], k: 'À droite', h: 'Georges de Selve, 25 ans', p: 'Son ami, évêque de Lavaur, venu lui rendre visite. Robe sombre, posture sage : c’est l’homme d’Église face à l’homme d’État. Son âge est écrit sur la tranche du livre sous son coude.' },
    { r: [37, 14, 34, 21], k: 'L’étagère du haut', h: 'Le monde du ciel', p: 'Globe céleste, cadrans solaires, instruments pour mesurer le temps et les astres. Selon certains historiens, un cadran indiquerait le 11 avril 1533, un Vendredi saint.' },
    { r: [40, 54, 12, 12], k: 'L’étagère du bas', h: 'Le monde de la Terre', p: 'Un globe terrestre. Regarde bien la France : Holbein y a inscrit « Polisy », le château de Dinteville. Un clin d’œil pour le commanditaire.' },
    { r: [56, 53, 21, 12], k: 'Un détail minuscule', h: 'Le luth a une corde cassée', p: 'En 1533, l’Europe se déchire entre catholiques et protestants. Le luth brisé évoque cette discorde. Juste à côté, un livre de cantiques luthériens est ouvert.' },
    { r: [52, 61, 17, 10], k: 'À côté du luth', h: 'Un recueil de cantiques de Luther', p: 'On y lit un chant traduit en allemand par Martin Luther. Mettre un livre protestant dans le portrait de deux catholiques : un appel à la réconciliation ?' },
    { r: [16, 72, 58, 27], k: 'Le grand mystère', h: 'Cette forme étrange est un crâne', p: 'C’est une anamorphose : une image déformée qu’on ne voit qu’en se plaçant de biais, tout près du tableau, sur la droite. Un « memento mori » : souviens-toi que tu vas mourir.' },
    { r: [0, 0, 8, 9], k: 'Tout en haut à gauche', h: 'Un crucifix presque caché', p: 'À moitié dissimulé par le rideau vert, le Christ en croix répond au crâne. La mort est partout, mais l’espoir aussi, discret, dans un coin.' },
    { t: 'end', points: ['Deux hommes puissants, mais la mort plane sur eux.', 'Les objets racontent les savoirs et les déchirures de 1533.', 'Le crâne n’apparaît qu’à celui qui change de point de vue.'] }
  ]
},
{
  id: 'van-eyck-arnolfini',
  title: 'Les Époux Arnolfini',
  artist: 'Jan van Eyck',
  year: '1434',
  medium: 'Huile sur panneau de chêne',
  size: '82,2 × 60 cm',
  museum: 'National Gallery',
  city: 'Londres',
  hook: 'Un selfie de 1434 ? Le peintre s’est glissé dans le miroir.',
  source: 'https://commons.wikimedia.org/wiki/File:Van_Eyck_-_Arnolfini_PortraitFXD.jpg',
  slides: [
    { t: 'cover' },
    { r: [15, 9, 22, 17], k: 'Lui', h: 'Giovanni Arnolfini', p: 'Un riche marchand italien, venu de Lucques et installé à Bruges. Son immense chapeau de paille teinte en noir et sa cape bordée de fourrure coûtent une fortune.' },
    { r: [64, 16, 22, 16], k: 'Elle', h: 'Une épouse… ou un souvenir ?', p: 'On pense souvent qu’il s’agit de sa femme. Mais une hypothèse dit que sa première épouse, Costanza, était morte en 1433 : le tableau serait alors un portrait en sa mémoire.' },
    { r: [47, 34, 16, 10], k: 'Le geste', h: 'Des mains qui se tiennent', p: 'Lui lève la main droite comme pour un serment ou un salut. Elle pose sa main dans la sienne. Un mariage, une promesse, une scène d’accueil ? Les historiens débattent encore.' },
    { r: [56, 30, 26, 32], k: 'Idée reçue', h: 'Non, elle n’est pas enceinte', p: 'C’était la mode : on relevait l’énorme robe verte, doublée de fourrure, pour la porter. Tant de tissu, c’est un signe de richesse, pas de grossesse.' },
    { r: [36, 3, 30, 17], k: 'Au plafond', h: 'Une seule bougie allumée', p: 'En plein jour, une unique flamme brûle dans le lustre. Symbole de la présence divine, ou d’une personne disparue ? Le détail nourrit tous les mystères.' },
    { r: [40, 18, 19, 7], k: 'La signature', h: '« Jan van Eyck était ici »', p: 'Au-dessus du miroir, en belles lettres : « Johannes de eyck fuit hic 1434 ». Le peintre ne signe pas comme un artiste, il signe comme un témoin.' },
    { r: [41, 23, 15, 13], k: 'Zoom maximum', h: 'Le miroir montre deux visiteurs', p: 'Dans ce miroir bombé, on voit le couple de dos… et deux silhouettes à la porte. L’une d’elles serait Van Eyck lui-même. Autour, dix médaillons racontent la Passion du Christ.' },
    { r: [35, 81, 24, 18], k: 'En bas', h: 'Le petit chien', p: 'Un griffon, race de luxe. Il symbolise la fidélité, comme son nom latin « fido » le suggère. Chaque poil semble peint un par un.' },
    { r: [0, 40, 16, 17], k: 'Près de la fenêtre', h: 'Des oranges, le luxe absolu', p: 'Dans le nord de l’Europe, les oranges venaient de très loin et coûtaient très cher. Les laisser traîner sur un coffre, c’est montrer sa fortune sans en avoir l’air.' },
    { r: [0, 83, 17, 16], k: 'Le détail qu’on rate', h: 'Les sabots retirés', p: 'Ses socques en bois sont posés au sol. Signe d’un lieu sacré où l’on se déchausse, ou simple scène de la vie domestique ? À toi de choisir.' },
    { t: 'end', points: ['Un des premiers grands chefs-d’œuvre de la peinture à l’huile.', 'Chaque objet signale la richesse ou une idée religieuse.', 'Le peintre se met en scène dans le miroir, comme témoin.'] }
  ]
},
{
  id: 'delacroix-liberty',
  title: 'La Liberté guidant le peuple',
  artist: 'Eugène Delacroix',
  year: '1830',
  medium: 'Huile sur toile',
  size: '260 × 325 cm',
  museum: 'Musée du Louvre',
  city: 'Paris',
  hook: 'Elle n’a jamais existé. Pourtant, toute la France la connaît.',
  source: 'https://commons.wikimedia.org/wiki/File:Eug%C3%A8ne_Delacroix_-_La_libert%C3%A9_guidant_le_peuple.jpg',
  slides: [
    { t: 'cover' },
    { r: [0, 0, 100, 100], k: 'Le contexte', h: 'Trois jours qui renversent un roi', p: 'Les 27, 28 et 29 juillet 1830, Paris se soulève contre Charles X. On les appelle les Trois Glorieuses. Delacroix peint la scène à l’automne, sous le titre « Le 28 juillet ».' },
    { r: [52, 7, 16, 15], k: 'Au centre', h: 'Ce n’est pas une vraie femme', p: 'C’est une allégorie : l’idée de Liberté, en chair et en os. Profil de statue grecque, poitrine nue comme une déesse antique, et le bonnet phrygien, symbole des esclaves affranchis.' },
    { r: [32, 0, 30, 20], k: 'Au sommet', h: 'Le drapeau interdit', p: 'Sous la Restauration, le drapeau tricolore était banni au profit du drapeau blanc. Le brandir, c’est un acte révolutionnaire. Ses trois couleurs se répètent partout dans le tableau.' },
    { r: [37, 43, 16, 25], k: 'À ses pieds', h: 'Bleu, blanc, rouge', p: 'Cet homme blessé lève les yeux vers elle. Regarde sa tenue : veste bleue, chemise blanche, ceinture rouge. Le drapeau est aussi dans le peuple.' },
    { r: [17, 23, 20, 27], k: 'À gauche', h: 'L’homme au chapeau haut-de-forme', p: 'Un bourgeois, fusil en main, aux côtés d’un ouvrier au sabre. Toutes les classes sociales se battent ensemble. On a longtemps dit qu’il s’agissait de Delacroix lui-même, sans preuve.' },
    { r: [66, 18, 20, 44], k: 'À droite', h: 'Le gamin aux pistolets', p: 'Un enfant de Paris, cartouchière en bandoulière, qui crie en avançant. On dit souvent qu’il a inspiré à Victor Hugo le personnage de Gavroche dans Les Misérables.' },
    { r: [82, 33, 18, 22], k: 'Dans la fumée', h: 'Les tours de Notre-Dame', p: 'Discrètes au loin, elles situent la scène en plein cœur de Paris. Le combat a lieu dans la vraie ville, pas dans un décor imaginaire.' },
    { r: [0, 72, 58, 28], k: 'Au premier plan', h: 'Les morts, sans héroïsme', p: 'Un cadavre à demi nu, une seule chaussette, un soldat du roi renversé. Delacroix montre le prix de la révolution. La Liberté marche littéralement sur les corps.' },
    { r: [82, 57, 18, 10], k: 'Pour les curieux', h: 'La signature en rouge', p: 'Sur une poutre de la barricade, à droite : « Eug. Delacroix 1830 ». Le rouge de la signature fait écho au drapeau.' },
    { t: 'end', points: ['Une allégorie qui fait de la Liberté un personnage vivant.', 'Tout le peuple uni, du bourgeois à l’enfant des rues.', 'Le prix du combat, montré sans détour au premier plan.'] }
  ]
},
{
  id: 'gericault-raft-medusa',
  title: 'Le Radeau de La Méduse',
  artist: 'Théodore Géricault',
  year: '1818-1819',
  medium: 'Huile sur toile',
  size: '491 × 716 cm',
  museum: 'Musée du Louvre',
  city: 'Paris',
  hook: 'Un fait divers devenu un scandale d’État.',
  source: 'https://commons.wikimedia.org/wiki/File:JEAN_LOUIS_TH%C3%89ODORE_G%C3%89RICAULT_-_La_Balsa_de_la_Medusa_(Museo_del_Louvre,_1818-19).jpg',
  slides: [
    { t: 'cover' },
    { r: [0, 0, 100, 100], k: 'L’histoire vraie', h: 'Juillet 1816, un naufrage', p: 'La frégate La Méduse s’échoue au large de la Mauritanie. Son capitaine, nommé pour ses relations plutôt que ses compétences, abandonne environ 150 personnes sur un radeau de fortune.' },
    { r: [8, 60, 55, 38], k: 'Treize jours', h: 'L’enfer en pleine mer', p: 'Faim, soif, folie, meurtres et même cannibalisme. Quand on les retrouve, ils ne sont plus que quinze. Le récit des survivants fait scandale en France.' },
    { r: [23, 49, 24, 36], k: 'À gauche', h: 'Le père et son fils mort', p: 'Un vieil homme tient le corps de son fils, le regard perdu. Il a abandonné tout espoir. Géricault s’inspire du comte Ugolin, personnage tragique de Dante.' },
    { r: [12, 0, 40, 55], k: 'Première pyramide', h: 'La voile du désespoir', p: 'Le mât et la voile gonflée forment un triangle. Le vent pousse le radeau… dans la mauvaise direction, loin du navire qui pourrait les sauver.' },
    { r: [60, 9, 26, 44], k: 'Seconde pyramide', h: 'L’espoir, tout en haut', p: 'Un amas de corps monte vers un homme qui agite un tissu. Il est noir : en 1819, Géricault place un homme noir au sommet de l’espoir, un geste fort contre l’esclavage.' },
    { r: [76, 33, 10, 11], k: 'Zoom maximum', h: 'Le point minuscule à l’horizon', p: 'C’est l’Argus, le navire qui va les sauver. Il est si petit qu’on le rate. Toute la tension du tableau est là : vont-ils être vus ?' },
    { r: [40, 70, 22, 22], k: 'Un clin d’œil', h: 'Delacroix a posé ici', p: 'Le jeune homme mort, face contre le radeau, le bras tendu : c’est Eugène Delacroix, ami de Géricault, qui a servi de modèle.' },
    { r: [0, 0, 100, 100], k: 'La méthode', h: 'Une enquête de journaliste', p: 'Géricault a interrogé des survivants, fait construire une maquette du radeau et étudié des cadavres à la morgue. Le tableau est immense : plus de 7 mètres de large.' },
    { t: 'end', points: ['Un fait divers réel transformé en tragédie universelle.', 'Deux pyramides : le désespoir et l’espoir.', 'Une critique du pouvoir et un geste contre l’esclavage.'] }
  ]
},
{
  id: 'hokusai-great-wave',
  title: 'La Grande Vague de Kanagawa',
  artist: 'Katsushika Hokusai',
  year: 'vers 1831',
  medium: 'Estampe, gravure sur bois',
  size: '25,7 × 37,9 cm',
  museum: 'Tirage du Tokyo Fuji Art Museum',
  city: 'Tokyo',
  hook: 'Le vrai sujet de cette image n’est pas la vague.',
  source: 'https://commons.wikimedia.org/wiki/File:Katsushika_Hokusai_-_The_Great_Wave_off_the_Coast_of_Kanagawa.jpg',
  slides: [
    { t: 'cover' },
    { r: [54, 62, 16, 13], k: 'Le vrai sujet', h: 'Le mont Fuji, tout petit', p: 'L’estampe fait partie d’une série : les « Trente-six vues du mont Fuji ». La montagne sacrée est minuscule, coincée sous la vague. Qui est le plus fort, l’éternel ou l’instant ?' },
    { r: [40, 16, 22, 24], k: 'Regarde l’écume', h: 'Des griffes', p: 'Le haut de la vague se termine en doigts crochus, comme une main de monstre prête à saisir les barques. La nature devient une créature vivante.' },
    { r: [74, 51, 26, 19], k: 'Les barques', h: 'Des pêcheurs dans la tempête', p: 'Ce sont des bateaux rapides qui apportaient le poisson frais aux marchés d’Edo, l’ancienne Tokyo. Les rameurs se couchent pour traverser la vague.' },
    { r: [3, 45, 32, 26], k: 'Une deuxième barque', h: 'Avalée par la mer', p: 'Hokusai en peint trois au total. Ici, la barque plonge dans le creux de la vague. Les hommes, accrochés aux rames, ne forment plus qu’une ligne.' },
    { r: [2, 4, 15, 28], k: 'En haut à gauche', h: 'Le titre et la signature', p: 'Dans le cartouche : « Sous la vague au large de Kanagawa », et à côté la signature de l’artiste, qui changeait souvent de nom. Hokusai a environ 70 ans quand il crée cette image.' },
    { r: [18, 10, 46, 62], k: 'La couleur', h: 'Le bleu de Prusse', p: 'Ce pigment synthétique venu d’Europe est alors nouveau et bon marché au Japon. Il donne à la vague ce bleu intense qui ne fanait pas, et qui a fait le succès de la série.' },
    { r: [0, 0, 100, 100], k: 'Sens de lecture', h: 'Elle se lit de droite à gauche', p: 'Pour un œil japonais, on lit de droite à gauche : les barques foncent vers la vague. Pour nous, la vague semble fondre sur elles. Même image, deux histoires.' },
    { r: [0, 0, 100, 100], k: 'Son héritage', h: 'Elle a conquis l’Occident', p: 'Tirée à des milliers d’exemplaires, elle inspire le japonisme en Europe. Van Gogh admirait Hokusai, et Debussy fit imprimer la vague sur la partition de « La Mer ».' },
    { t: 'end', points: ['Une estampe tirée en série, pas un tableau unique.', 'Le Fuji, minuscule et immobile, face à la vague éphémère.', 'Un bleu venu d’Europe pour une image qui a conquis l’Europe.'] }
  ]
},
{
  id: 'leonardo-mona-lisa',
  title: 'La Joconde',
  artist: 'Léonard de Vinci',
  year: 'vers 1503-1519',
  medium: 'Huile sur panneau de peuplier',
  size: '77 × 53 cm',
  museum: 'Musée du Louvre',
  city: 'Paris',
  hook: 'Pourquoi le tableau le plus célèbre du monde est-il si petit ?',
  source: 'https://commons.wikimedia.org/wiki/File:Mona_Lisa,_by_Leonardo_da_Vinci,_from_C2RMF_retouched.jpg',
  slides: [
    { t: 'cover' },
    { r: [30, 9, 40, 32], k: 'Qui est-elle ?', h: 'Lisa Gherardini', p: 'L’épouse d’un marchand florentin, Francesco del Giocondo. D’où son nom : la Gioconda, la Joconde. Le portrait a sans doute été commandé vers 1503.' },
    { r: [34, 23, 22, 10], k: 'Le secret', h: 'Un sourire qui bouge', p: 'Léonard utilise le sfumato : des contours fondus en couches très fines, sans trait. Regarde ses yeux, le sourire apparaît. Regarde sa bouche, il s’efface.' },
    { r: [32, 17, 28, 10], k: 'Tu as remarqué ?', h: 'Pas de sourcils', p: 'Ni sourcils ni cils visibles. Effacés par des nettoyages au fil des siècles, ou jamais peints ? Des analyses scientifiques suggèrent qu’ils existaient à l’origine.' },
    { r: [0, 14, 100, 36], k: 'Le paysage', h: 'Deux horizons qui ne collent pas', p: 'À gauche, l’horizon est plus bas qu’à droite. Ce décalage crée une impression de mouvement : le visage semble légèrement changer selon le côté où l’on regarde.' },
    { r: [70, 36, 26, 16], k: 'À droite', h: 'Un pont à arches', p: 'Seul signe humain du paysage, avec un chemin sinueux à gauche. Certains y voient un pont réel de Toscane, mais rien n’est certain.' },
    { r: [20, 69, 60, 28], k: 'En bas', h: 'Des mains au repos', p: 'La main droite posée sur la gauche, détendue. Cette pose de trois quarts, en buste avec les mains, va devenir le modèle du portrait pendant des siècles.' },
    { r: [0, 0, 100, 100], k: 'La célébrité', h: 'Le vol de 1911', p: 'Le 21 août 1911, un vitrier italien, Vincenzo Peruggia, la vole au Louvre. Elle reste introuvable deux ans. Les journaux du monde entier en parlent : elle devient une star.' },
    { r: [0, 0, 100, 100], k: 'Le dernier secret', h: 'Léonard ne l’a jamais livrée', p: 'Il l’a gardée avec lui jusqu’à sa mort en France, en la retouchant pendant des années. C’est ainsi qu’elle est arrivée dans les collections du roi François Ier.' },
    { t: 'end', points: ['Un petit portrait devenu une icône mondiale.', 'Le sfumato : un sourire fait de lumière et d’ombre.', 'Sa gloire vient aussi de son histoire, comme le vol de 1911.'] }
  ]
},
{
  id: 'starry-night',
  title: 'La Nuit étoilée',
  artist: 'Vincent van Gogh',
  year: '1889',
  medium: 'Huile sur toile',
  size: '73,7 × 92,1 cm',
  museum: 'Museum of Modern Art (MoMA)',
  city: 'New York',
  hook: 'Peinte de mémoire, depuis un asile, pendant la journée.',
  source: 'https://commons.wikimedia.org/wiki/File:Van_Gogh_-_Starry_Night_-_Google_Art_Project.jpg',
  slides: [
    { t: 'cover' },
    { r: [0, 0, 100, 100], k: 'Le contexte', h: 'Saint-Rémy-de-Provence, juin 1889', p: 'Après plusieurs crises, Van Gogh entre volontairement à l’asile de Saint-Paul-de-Mausole. De sa fenêtre, il voit la campagne. Mais il peint ce tableau en atelier, de jour.' },
    { r: [9, 3, 40, 97], k: 'Au premier plan', h: 'Le cyprès, comme une flamme', p: 'Il relie la terre au ciel. Dans le Midi, le cyprès pousse dans les cimetières : il évoque la mort. Van Gogh le trouvait « beau comme un obélisque égyptien ».' },
    { r: [34, 16, 46, 34], k: 'Le ciel', h: 'Des tourbillons vivants', p: 'Le vent devient visible en spirales épaisses. Des physiciens ont même comparé ces tourbillons aux lois mathématiques de la turbulence des fluides.' },
    { r: [79, 6, 21, 24], k: 'En haut à droite', h: 'Une lune qui brille comme un soleil', p: 'Un croissant enveloppé d’un halo orange. Le jaune contre le bleu : deux couleurs complémentaires qui se font vibrer l’une l’autre.' },
    { r: [27, 43, 17, 17], k: 'Près du cyprès', h: 'L’étoile du matin', p: 'Cette grosse étoile blanche serait Vénus. Van Gogh écrit à son frère Theo qu’il a vu, avant le lever du soleil, « l’étoile du matin qui avait l’air très grande ».' },
    { r: [44, 64, 20, 28], k: 'Dans le village', h: 'Un clocher venu du Nord', p: 'Ce village est en partie inventé. Son clocher pointu ressemble davantage à ceux des Pays-Bas, son pays natal, qu’aux églises de Provence. Un souvenir, une nostalgie.' },
    { r: [58, 76, 38, 22], k: 'Regarde bien', h: 'Les fenêtres allumées', p: 'De petits carrés jaunes dans les maisons. Pendant que le ciel s’agite, la vie humaine reste calme et minuscule.' },
    { r: [0, 0, 100, 100], k: 'Le paradoxe', h: 'Il n’en était pas fier', p: 'Van Gogh restait critique envers cette toile, qu’il jugeait trop éloignée du réel. Elle est aujourd’hui l’une des images les plus reproduites au monde.' },
    { t: 'end', points: ['Un paysage recomposé de mémoire, entre réel et rêve.', 'Le cyprès relie la terre, la mort et le ciel.', 'Des touches épaisses qui rendent le mouvement visible.'] }
  ]
}
];
