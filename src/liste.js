// Ordre de passage dans la vidéo. toujours = non décochable. vignette = moment montré quand on coche la règle.
const LISTE=[
 {id:'intro',nom:'Bienvenue et principe du jeu',desc:'La scène, le public, la bière',toujours:1,vignette:15},
 {id:'canape',nom:'Le canapé',desc:'La file d’attente pour passer sur scène',vignette:4.5},
 {id:'essai',nom:'Nouveaux essais',choix:1}, // remplacé par vet2, vet4, roue2 ou roue4 selon le choix
 {id:'groupe',nom:'Un groupe, une seule bière',desc:'À plusieurs, on partage',vignette:2},
 {id:'routine',nom:'Pas de routine',desc:'Un seul trick, pas un enchaînement',vignette:5.5},
 {id:'clash',nom:'Le clash',desc:'Refaire le trick en mieux et prendre la bière',vignette:5},
 {id:'next',nom:'« Next ! »',desc:'Le public le crie, on quitte la scène',vignette:2.2},
 {id:'photo',nom:'Ni photo, ni vidéo',desc:'Ce qui se passe en Renegade reste en Renegade',vignette:1.2},
 {id:'fin',nom:'Place au jeu',desc:'Et bonne Renegade !',toujours:1,vignette:9.5},
];
