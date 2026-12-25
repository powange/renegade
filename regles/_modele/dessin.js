// Une fonction, appelée 12 fois par seconde. t = secondes écoulées depuis le début de la séquence.
// Elle renvoie le dessin de cet instant, dans une image de 1440 x 1080. Le sol est vers y = 852.
//   debut(2) : moment où commence la phrase 2     fin(2) : moment où elle finit
//   dans(2, .5) : moment où elle en est à la moitié     dur : durée de la séquence
//   parle(t) : visage du présentateur, bouche calée sur la voix
function dessine(t, { debut, fin, dans, dur, parle }) {
  const balance = Math.sin(t * 4.2);                 // petit mouvement permanent
  const arrive = debut(2) + .1, bravo = dans(2, .65), reveil = fin(3) + .05;

  // 1. le décor : le rond de lumière est centré sur x = 620
  let s = set(620);

  // 2. le canapé, avec Tom qui dort jusqu'à la fin de la phrase 3
  const saut = t > reveil ? 30 * Math.abs(Math.sin((t - reveil) * 8)) : 0;
  s += sofa(290, 858, .9, guy({ ...tom, ...sit, x: 290, y: 862 - saut, s: .82,
    ...(t > reveil ? applaudit(t) : knees), e: t > reveil ? 'happy' : 'closed', headTilt: t > reveil ? 0 : 14 + 3 * balance }));
  if (t < reveil) for (let i = 0; i < 3; i++) {      // les Z qui montent
    const q = (t * .6 + i / 3) % 1;
    s += T(350 + q * 50, 590 - q * 130, 30 + q * 30, 'Z', C.ink, 'l', `opacity="${Math.sin(q * Math.PI)}"`);
  }

  // 3. Léa entre par la gauche, puis jongle
  if (t > arrive) {
    const u = cl((t - arrive) / .8), x = mix(-150, 690, ease(u));
    s += guy({ ...lea, x, y: 852, s: 1.05, ...(u < 1 ? walk(t) : cascade(t)), e: t > bravo ? 'happy' : 'smile' });
    s += stars(t - bravo, 690, 480, 220);
  }

  // 4. le présentateur, puis le rideau par-dessus
  s += guy({ ...host, x: 1165, y: 856, s: 1.03, e: t > reveil ? 'wink' : parle(t), headTilt: -4 + 3 * balance, ...present(balance) });
  s += curtain();

  // 5. les textes : ils grossissent d'un coup, et le tampon s'efface avant la phrase 2
  if (t < arrive) s += tampon(620, 300, t - fin(1) - .05, 'RÈGLE MAISON', .7);
  if (t > reveil) s += burst(690, 300, -5, .62 * back((t - reveil) / .2), 'CLAP CLAP !');

  // 6. le public au premier plan : 0 = calme, 1 = bras en l'air. Puis le rond noir qui ouvre et ferme la séquence
  const public_ = t > bravo && t < debut(3) || t > reveil ? 1 : 0;
  return shake(t - fin(1) - .05, s + crowd(t, public_)) + irisIO(t, dur, 690, 600);
}

// Une pose à soi : la main va en h, le coude passe par k, a est l'angle de la main.
function applaudit(t) {
  const m = 10 + 26 * Math.abs(Math.sin(t * 12));
  return { L: { h: [-m, -175], k: [-105, -130], a: 20, t: 'flat' }, R: { h: [m, -175], k: [105, -130], a: -20, t: 'flat' } };
}
