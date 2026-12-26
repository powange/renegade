// en = nom et description en anglais. Ordre de passage dans la vidéo. toujours = non décochable, option = éteinte au départ. mineur = retirée si « Interdit aux enfants » est coché. linge = on y enlève un vêtement, la précision pour les mineurs suit. vignette = moment montré quand on coche la règle.
const LISTE=[
 {id:'intro',nom:'Bienvenue et principe du jeu',desc:'La scène, le public, la bière',en:['Welcome and how to play','The stage, the audience, the beer'],toujours:1,vignette:15},
 {id:'enfants',nom:'Interdit aux enfants',desc:'Les petits vont au lit',en:['No children allowed','Little ones go to bed'],option:1,vignette:3},
 {id:'canape',nom:'Le canapé',desc:'La file d’attente pour passer sur scène',en:['The sofa','The queue to go on stage'],vignette:4.5},
 {id:'essai',nom:'Nouveaux essais',en:['New tries'],choix:1}, // remplacé par vet2, vet4, roue2 ou roue4 selon le choix
 {id:'menage',nom:'Tu salis, tu nettoies',desc:'La scène se lave avec ses sous-vêtements',en:['You spill it, you clean it','Mop the stage with your underwear'],option:1,linge:1,vignette:6},
 {id:'filrouge',nom:'Le fil rouge',desc:'On continue ses essais sur le côté de la scène',en:['The side show','Keep trying at the side of the stage'],option:1,vignette:9},
 {id:'groupe',nom:'Un groupe, une seule bière',desc:'À plusieurs, on partage',en:['One group, one beer','Come together, share it'],vignette:2},
 {id:'routine',nom:'Pas de routine',desc:'Un seul trick, pas un enchaînement',en:['No routines','One single trick, not a sequence'],vignette:5.5},
 {id:'clash',nom:'Le clash',desc:'Refaire le trick en mieux et prendre la bière',en:['The clash','Do the trick better and take the beer'],vignette:5},
 {id:'eau',nom:'Réussi, mais pas ouf',desc:'On gagne un verre d’eau',en:['Landed, but meh','You win a glass of water'],option:1,vignette:1.5},
 {id:'soft',nom:'Mineur : un soft',desc:'À la place de la bière',en:['Minors: a soft drink','Instead of the beer'],option:1,mineur:1,vignette:4.5},
 {id:'exceptionnel',nom:'Trick exceptionnel',desc:'Une récompense meilleure que la bière',en:['Exceptional trick','A reward even better than beer'],option:1,vignette:5},
 {id:'next',nom:'« Next ! »',desc:'Le public le crie, on quitte la scène',en:['“Next!”','The audience shouts it, you leave the stage'],vignette:2.2},
 {id:'photo',nom:'Ni photo, ni vidéo',desc:'Ce qui se passe en Renegade reste en Renegade',en:['No photos, no videos','What happens at Renegade stays at Renegade'],vignette:1.2},
 {id:'fin',nom:'Place au jeu',desc:'Et bonne Renegade !',en:['Let’s play','And enjoy the Renegade!'],toujours:1,vignette:9.5},
];
