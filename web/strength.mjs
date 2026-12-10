// Each entry has a bilingual display name and cue, plus a direct demonstration video.
function exercise(nl, en, cueNL, cueEN, videoId, source) {
  return { name: [nl, en], guide: [cueNL, cueEN], video: 'https://www.youtube.com/watch?v=' + videoId, link: [source, source] };
}

export const exercises = {
  wallPushup: exercise(
    "Push-up tegen de muur", "Wall push-up",
    "Plaats je handen op schouderhoogte tegen de muur. Houd je lijf recht, buig je ellebogen en breng je borst naar de muur. Duw jezelf rustig terug.",
    "Place your hands on the wall at shoulder height. Keep your body straight as you bend your elbows and bring your chest towards the wall. Press back gently.",
    "og2ACu3atsk", "Well Newham"
  ),
  inclinePushup: exercise(
    "Push-up tegen het aanrecht", "Countertop push-up",
    "Zet je handen op een vast aanrecht en stap naar achteren. Houd je lijf recht terwijl je je borst naar de rand laat zakken. Duw rustig terug.",
    "Place your hands on a fixed countertop and step back. Keep your body straight as you lower your chest towards the edge. Press back up with control.",
    "yAbg3_pJKvw", "PureGym"
  ),
  floorPushup: exercise(
    "Push-up op de vloer", "Floor push-up",
    "Steun op handen en tenen. Houd je buik aangespannen en laat je borst beheerst naar de vloer zakken. Duw omhoog terwijl je schouders en heupen samen bewegen.",
    "Support yourself on your hands and toes. Brace your trunk and lower your chest towards the floor with control. Press up, moving shoulders and hips together.",
    "Fx2_vTIv9Ec", "Push-up progression"
  ),
  inclinePlank: exercise(
    "Plank tegen tafel", "Table incline plank",
    "Zet je handen op schouderbreedte op een stevig aanrecht of een tafel die niet kan schuiven. Stap naar achteren tot je lijf van hoofd tot hiel één lijn vormt. Adem rustig door en stap naar voren om te stoppen.",
    "Place your hands shoulder-width apart on a fixed countertop or a sturdy table that cannot slide. Step back until your body forms a straight line from head to heels. Breathe freely and step forward to finish.",
    "QuLekEa1lIs", "Wellen"
  ),
  plank: exercise(
    "Onderarmplank", "Forearm plank",
    "Plaats de ellebogen onder je schouders. Steun op onderarmen en tenen en houd je heupen in lijn met je romp. Zet de knieën neer zodra je houding verandert.",
    "Place your elbows under your shoulders. Support yourself on forearms and toes with hips in line with your torso. Lower your knees as soon as your form changes.",
    "3QZlgJ40LfU", "Hospital for Special Surgery"
  ),
  bandRow: exercise(
    "Roeien met een elastiek", "Resistance band row",
    "Bevestig het elastiek aan een vast anker op borsthoogte. Trek je ellebogen langs je zij naar achteren en laat de band beheerst terugkomen.",
    "Secure the band to a fixed anchor at chest height. Draw your elbows back close to your sides and control the return.",
    "db43OS-4ruY", "Health e-University"
  ),
  row: exercise(
    "Gesteund roeien met één arm", "Supported one-arm row",
    "Steun met één hand op een stevige bank. Buig vanuit de heupen en trek het gewicht richting je heup. Laat het rustig zakken en wissel van kant.",
    "Brace one hand on a sturdy bench. Hinge at the hips and draw the weight towards your hip. Lower slowly and switch sides.",
    "dFzUjzfih7k", "Max Euceda"
  ),
  sitStand: exercise(
    "Opstaan uit een stoel", "Sit to stand",
    "Zet een stevige stoel tegen de muur. Schuif naar voren, zet beide voeten op de vloer en breng je borst iets naar voren om op te staan. Ga rustig zitten. Gebruik je handen voor steun als dat helpt.",
    "Place a sturdy chair against a wall. Move towards the front, plant your feet and lean your chest slightly forward to stand. Sit down slowly. Use your hands for support if helpful.",
    "29WFLqHgYZ0", "NHS inform"
  ),
  lightWallSit: exercise(
    "Ondiepe muurzit", "Shallow wall sit",
    "Leun met je rug tegen een muur, voeten iets naar voren. Zak een klein stukje tot een comfortabele kniehoek en adem rustig door. Schuif terug omhoog.",
    "Rest your back against a wall with your feet slightly in front. Slide down a little to a comfortable knee angle and keep breathing. Slide back up.",
    "vSrxia0hZiY", "Rehab My Patient"
  ),
  wallSit: exercise(
    "Muurzit", "Wall sit",
    "Zet je rug tegen een muur en je voeten iets naar voren. Schuif omlaag tot een kniehoek die je beheerst kunt vasthouden. Houd de voeten plat en schuif weer omhoog.",
    "Stand with your back against a wall and feet a little forward. Slide down to a knee angle you can hold comfortably. Keep both feet flat and slide back up.",
    "9funz5oA4ZA", "Elite Performance Institute"
  ),
  lightPress: exercise(
    "Lichte zittende schouderdruk", "Light seated shoulder press",
    "Zit stevig met je voeten op de vloer. Begin zonder gewicht of met lichte gewichten op schouderhoogte. Strek de armen omhoog binnen je comfortabele bereik en laat ze beheerst zakken.",
    "Sit firmly with feet on the floor. Start with empty hands or light weights at shoulder height. Press upwards through a comfortable range and lower with control.",
    "ngCNamnJ1qM", "Seated Dumbbell Overhead Press"
  ),
  press: exercise(
    "Zittende schouderdruk", "Seated dumbbell press",
    "Zit stabiel met de gewichten naast je schouders. Span je romp licht aan en duw omhoog. Houd je ribben boven je bekken en laat de gewichten rustig terugzakken.",
    "Sit securely with the weights beside your shoulders. Gently brace your trunk and press overhead. Keep your ribs over your pelvis and lower the weights smoothly.",
    "ngCNamnJ1qM", "Seated Dumbbell Overhead Press"
  ),
  birdDog: exercise(
    "Bird dog (vogelhond)", "Bird dog",
    "Begin op handen en knieën. Reik één arm en het tegenoverliggende been uit. Houd de heupen horizontaal, keer rustig terug en wissel van kant.",
    "Begin on hands and knees. Reach one arm and the opposite leg away. Keep hips level, return slowly and alternate sides.",
    "ZdAHe9_HeEw", "NASM"
  ),
  deadBug: exercise(
    "Dead bug op de rug", "Dead bug",
    "Lig op je rug met je armen omhoog en benen gebogen. Beweeg één arm en het tegenoverliggende been van elkaar weg terwijl je romp stil blijft. Kom terug en wissel.",
    "Lie on your back with arms raised and legs bent. Reach one arm and the opposite leg away while keeping your trunk still. Return and alternate.",
    "kSYl6XOzQ5U", "SOS Physiotherapy"
  ),
  chairSquat: exercise(
    "Squat tot aan een stoel", "Chair squat",
    "Zet een stevige stoel achter je tegen de muur. Beweeg de heupen naar achteren, raak de zitting licht aan en sta weer op. Houd de voeten plat.",
    "Place a sturdy chair behind you against a wall. Send your hips back, lightly touch the seat and stand. Keep your feet flat.",
    "5Wd4S29E-yE", "BEYOND Physical Therapy"
  ),
  squat: exercise(
    "Squat met lichaamsgewicht", "Bodyweight squat",
    "Ga stevig staan met de voeten iets uit elkaar. Buig knieën en heupen samen en houd de knieën in de richting van de tenen. Sta op vanuit een diepte die je beheerst.",
    "Stand with your feet comfortably apart. Bend your hips and knees together and let your knees follow your toes. Stand up from a depth you can control.",
    "H8PQR8-dUlY", "FITBODY"
  ),
  assistedPullup: exercise(
    "Optrekken met een elastiek", "Band-assisted pull-up",
    "Gebruik een stevig gemonteerde stang en een onbeschadigd optrekelastiek. Stap vanaf een stabiel opstapje in de lus. Trek jezelf rustig omhoog, laat beheerst zakken en gebruik het opstapje om uit te stappen.",
    "Use a securely fitted bar and an intact pull-up band. Use a stable step to enter the loop. Pull up smoothly, lower under control and use the step to exit.",
    "567NlAKVcqI", "Band-assisted pull-up tutorial"
  ),
  pullup: exercise(
    "Strikt optrekken", "Strict pull-up",
    "Gebruik deze variant als je het hangen en zakken beheerst. Pak een vaste stang bovenhands, trek de ellebogen omlaag en laat langzaam zakken. Houd je benen rustig.",
    "Choose this version when you can control the hang and descent. Take an overhand grip on a fixed bar, draw your elbows down and lower slowly. Keep your legs still.",
    "Zall5pJiuVM", "WODprep"
  ),
  standingSide: exercise(
    "Zijplank tegen de muur", "Standing wall side plank",
    "Ga zijwaarts bij een muur staan. Zet de onderarm tegen de muur met de elleboog onder de schouder en stap iets naar buiten. Houd je lichaam in één lijn en wissel van kant.",
    "Stand side-on to a wall. Place your forearm against it with your elbow below your shoulder and move your feet slightly away. Keep your body in line and switch sides.",
    "Ogg2D8_n8ck", "Standing Side Wall Planks"
  ),
  kneeSidePlank: exercise(
    "Zijplank op de knieën", "Side plank from knees",
    "Lig op je zij met gebogen knieën en je elleboog onder de schouder. Duw de onderarm en onderste knie in de vloer om je heupen te heffen. Laat rustig zakken en wissel.",
    "Lie on your side with bent knees and your elbow beneath your shoulder. Press your forearm and lower knee into the floor to lift your hips. Lower smoothly and switch sides.",
    "rQSOhTUM948", "PhysioSpace"
  ),
  sidePlank: exercise(
    "Zijplank op de voeten", "Forearm side plank",
    "Zet op je zij de elleboog onder de schouder en strek je benen. Hef je heupen zodat voeten, heupen en schouders op één lijn liggen. Blijf doorademen en wissel van kant.",
    "Lie on your side with elbow under shoulder and legs straight. Lift your hips to line up your feet, hips and shoulders. Breathe throughout and switch sides.",
    "Zu4so2D2atM", "Live Lean TV"
  ),
  bridge: exercise(
    "Heupbrug", "Glute bridge",
    "Lig op je rug met gebogen knieën en voeten plat. Duw in de vloer, til je bekken beheerst op en laat het rustig zakken. Houd je gewicht op schouders en voeten.",
    "Lie on your back with bent knees and feet flat. Press into the floor, lift your pelvis smoothly and lower gently. Keep your weight on your shoulders and feet.",
    "FdE7Qjbdw0s", "The BeFit Physio Method"
  ),
  deadlift: exercise(
    "Kettlebell-deadlift", "Kettlebell deadlift",
    "Zet de kettlebell tussen je voeten. Beweeg je heupen naar achteren en buig de knieën om het handvat te pakken. Sta rechtop met de bel dichtbij en zet hem langs dezelfde weg terug.",
    "Place the kettlebell between your feet. Hinge your hips back and bend your knees to reach the handle. Stand tall with the bell close and reverse the movement to set it down.",
    "MJPGkNqAXzg", "NASM"
  ),
  swing: exercise(
    "Kettlebell-swing met twee handen", "Two-hand kettlebell swing",
    "Kies deze variant als je de heupscharnier en swingtechniek hebt geleerd. Laat de bel tussen de benen komen, strek de heupen en laat de bel tot ongeveer borsthoogte zweven. Parkeer hem beheerst.",
    "Choose this option once you have learned the hinge and swing technique. Let the bell travel between the legs, extend the hips and let it float to around chest height. Park it under control.",
    "yHxcTn1UeAc", "StrongFirst"
  ),
  supportedLunge: exercise(
    "Uitvalspas met steun", "Supported split squat",
    "Houd een vaste steun vast en zet één voet voor de andere, op heupbreedte. Buig beide benen binnen een comfortabel bereik en kom rustig terug. Wissel van kant.",
    "Hold a fixed support and place one foot ahead of the other, keeping hip-width spacing. Bend both legs through a comfortable range and rise smoothly. Switch sides.",
    "vUikQQsXCbg", "Rehab My Patient"
  ),
  reverseLunge: exercise(
    "Achterwaartse uitvalspas", "Reverse lunge",
    "Stap één voet naar achteren en houd je voorste voet plat. Buig beide knieën zo ver als je beheerst kunt terugkeren. Duw je af met het voorste been en wissel.",
    "Step one foot back, keeping the front foot flat. Bend both knees only as far as you can return with control. Push through the front leg and alternate.",
    "xrPteyQLGAo", "PureGym"
  ),
  weightedLunge: exercise(
    "Achterwaartse uitvalspas met gewichten", "Weighted reverse lunge",
    "Kies gewicht zodra de onbelaste beweging stabiel voelt. Houd de gewichten naast je lichaam, stap naar achteren en zak beheerst. Kom rustig weer naast de voorste voet staan.",
    "Add load once the unweighted movement feels stable. Hold weights at your sides, step back and lower with control. Return smoothly to stand with feet together.",
    "gd2gU83tk5w", "Red Dot Fitness"
  ),
  farmerCarry: exercise(
    "Lichte farmer carry", "Light farmer’s carry",
    "Houd een licht gewicht in elke hand, recht naast je lichaam. Loop rechtop met rustige passen over een vrije route. Zet de gewichten via de heupen en knieën beheerst neer.",
    "Hold a light weight at each side. Walk tall with steady steps along a clear route. Bend your hips and knees to set the weights down with control.",
    "8OtwXwrJizk", "PureGym"
  ),
  suitcaseCarry: exercise(
    "Lopen met één gewicht", "Suitcase carry",
    "Neem één gewicht in één hand. Loop rustig rechtop en houd beide schouders op gelijke hoogte. Zet het gewicht beheerst neer en herhaal aan de andere kant.",
    "Hold one weight in one hand. Walk tall at a steady pace with your shoulders level. Set the weight down with control and repeat on the other side.",
    "9z0kbFpRFCI", "Knob Noster Physical Therapy"
  ),
  heavyCarry: exercise(
    "Zware suitcase carry", "Heavy suitcase carry",
    "Kies pas een zwaarder gewicht als je de lichte suitcase carry beheerst. Draag het in één hand en houd je schouders op gelijke hoogte. Zet het beheerst neer terwijl je greep nog stevig is en wissel van kant.",
    "Choose a heavier weight once you can control the light suitcase carry. Carry it in one hand with your shoulders level. Set it down under control while your grip is still secure, then switch sides.",
    "9z0kbFpRFCI", "Knob Noster Physical Therapy"
  )
};

const wall = '<path d="M66 20v132" stroke="#828d78" stroke-width="8"/>';
const chair = '<path d="M105 64v50h67m-57 2-4 36m54-36 4 36" fill="none" stroke="#877657" stroke-width="6"/>';
const bench = '<path d="M66 101h55m-48 2-4 49m45-49 4 49" fill="none" stroke="#877657" stroke-width="6"/>';
const rail = '<path d="M73 80h34m-24 0v72" fill="none" stroke="#877657" stroke-width="6"/>';
const bar = '<path d="M86 17h106" stroke="#565e50" stroke-width="7"/>';

function dumbbell(x, y, size = 1) {
  return `<g transform="translate(${x} ${y}) scale(${size})" fill="#263e36"><path d="M-10-2h20v4h-20z"/><rect x="-12" y="-6" width="5" height="12" rx="1"/><rect x="7" y="-6" width="5" height="12" rx="1"/></g>`;
}
function kettlebell(x, y) {
  return `<g transform="translate(${x} ${y})"><path d="M-5 1q-3-13 5-13t5 13" fill="none" stroke="#42584b" stroke-width="3"/><circle cy="3" r="9" fill="#42584b"/></g>`;
}
function pair(x, y, offset, size = 1) {
  return dumbbell(x - offset, y, size) + dumbbell(x + offset, y, size);
}

// Points run from a proximal joint to the hand or foot. The far limbs use a
// separate shade so that the supporting and moving limbs can be distinguished.
function figure(head, shoulder, hip, nearArm, farArm, nearLeg, farLeg) {
  function line(points, color, width) {
    return `<polyline points="${points.join(' ')}" fill="none" stroke="${color}" stroke-width="${width}"/>`;
  }
  function foot(leg, color) {
    const [x, y] = leg.at(-1).split(',').map(Number);
    return line([leg.at(-1), (x - 8) + ',' + (y + 1)], color, 5);
  }
  const [x, y] = head.split(',');
  return line([hip, ...farLeg], '#628477', 8) + foot(farLeg, '#506a5e') +
    line([shoulder, ...farArm], '#b7825f', 6) +
    line([hip, ...nearLeg], '#2d4d43', 10) + foot(nearLeg, '#294439') +
    line([shoulder, hip], '#387764', 17) +
    line([shoulder, ...nearArm], '#a66b48', 7) +
    `<circle cx="${x}" cy="${y}" r="9.5" fill="#ba825c"/><path d="M${x-8} ${y-3}q1-12 11-8q6 2 6 8q-8-4-10-3l-5 6z" fill="#3c493d"/>`;
}

function seatedPress(light) {
  return chair + figure('142,51','141,70','138,107',['119,74','116,51'],['161,71','165,48'],['173,109','176,147'],['166,114','163,148']) +
    dumbbell(116,51,light ? .52 : .85) + dumbbell(165,48,light ? .52 : .85);
}
function wallSit(shallow) {
  const seat = shallow ? '82,96' : '82,113';
  return wall + figure(shallow ? '82,38' : '82,55',shallow ? '81,56' : '81,73',seat,
    shallow ? ['97,76','110,89'] : ['99,89','111,100'],
    shallow ? ['89,77','101,91'] : ['93,92','104,102'],
    [shallow ? '107,114' : '120,113','121,148'],
    [shallow ? '113,110' : '127,110','130,145']);
}
function squat(withChair, seated) {
  return (withChair ? chair : '') + figure(seated ? '164,61' : '163,59','151,78','131,107',
    seated ? ['161,93','169,101'] : ['169,76','189,75'],
    seated ? ['156,96','161,102'] : ['164,80','183,81'],
    ['169,110','162,149'],['159,113','151,148']);
}
function pullup(assisted) {
  const band = assisted ? '<path d="M165 17q14 47-12 110q-5 5-13 0q20-54 25-110" fill="none" stroke="#c68e37" stroke-width="3"/>' : '';
  return bar + band + figure('141,40','141,59','141,94',['115,56','106,19'],['167,56','177,19'],
    ['142,118', assisted ? '146,127' : '138,145'],['150,119','150,143']);
}
function sidePlank(knees) {
  return figure('95,69','106,84',knees ? '145,107' : '150,107',
    ['104,143','79,147'], ['123,80','145,105'],
    knees ? ['178,145','198,128'] : ['177,125','212,147'],
    knees ? ['184,143','204,126'] : ['183,124','217,144']);
}
function lunge(supported, loaded) {
  return (supported ? rail : '') + figure('147,45','146,63','151,101',
    supported ? ['125,78','100,80'] : loaded ? ['144,85','143,104'] : ['130,79','133,69'],
    loaded ? ['155,83','160,101'] : ['153,83','165,94'],
    ['118,111','117,149'],['179,129','201,148']) +
    (loaded ? dumbbell(143,106,.72) + dumbbell(161,102,.72) : '');
}
function carry(single, heavy) {
  return figure('143,46','142,64','142,105',['127,84','121,105'],['156,83','161,105'],
    ['130,127','120,147'],['153,127','169,146']) +
    (single ? dumbbell(121,107,heavy ? 1.2 : .9) : pair(141,107,20,.74));
}

const scenes = {
  wallPushup: () => wall + figure('88,49','98,65','121,101',['87,87','70,66'],['90,82','70,60'],['139,127','152,149'],['148,125','161,148']),
  inclinePushup: () => bench + figure('93,66','107,79','150,103',['111,97','93,99'],['117,93','103,99'],['177,125','205,149'],['186,124','213,147']),
  floorPushup: () => figure('80,107','100,111','149,122',['112,137','90,149'],['118,133','100,146'],['181,136','214,149'],['189,135','222,147']),
  inclinePlank: () => bench + figure('99,45','111,60','148,96',['104,78','97,99'],['110,80','106,98'],['174,121','200,148'],['181,119','208,147']),
  plank: () => figure('83,79','101,89','146,105',['99,143','73,146'],['107,140','84,142'],['177,121','217,146'],['185,119','224,143']),
  bandRow: () => '<path d="M75 41v107m0-60 58-4m-58 4 59 3" fill="none" stroke="#ae8438" stroke-width="3"/>' +
    figure('146,44','146,63','147,104',['165,86','133,84'],['164,90','134,91'],['138,126','132,149'],['153,126','163,148']),
  row: () => bench + figure('112,54','129,65','168,81',['144,85','145,102'],['107,82','95,98'],['163,114','150,149'],['182,111','192,148']) + dumbbell(145,104),
  sitStand: () => squat(true,true),
  lightWallSit: () => wallSit(true),
  wallSit: () => wallSit(false),
  lightPress: () => seatedPress(true),
  press: () => seatedPress(false),
  birdDog: () => figure('102,78','119,86','164,88',['118,116','113,148'],['90,85','63,82'],['165,143','193,147'],['193,87','218,84']),
  deadBug: () => figure('87,144','108,140','148,141',['92,125','68,115'],['109,111','110,91'],['168,107','191,108'],['179,128','215,135']),
  chairSquat: () => squat(true,false),
  squat: () => squat(false,false),
  assistedPullup: () => pullup(true),
  pullup: () => pullup(false),
  standingSide: () => wall + figure('90,37','95,55','110,96',['72,66','70,47'],['117,68','109,86'],['123,124','130,149'],['130,121','138,148']),
  kneeSidePlank: () => sidePlank(true),
  sidePlank: () => sidePlank(false),
  bridge: () => figure('80,141','102,139','148,108',['125,144','143,145'],['124,139','142,139'],['172,89','190,147'],['178,91','201,145']),
  deadlift: () => figure('124,61','135,77','157,101',['135,101','134,128'],['142,100','140,128'],['140,123','148,149'],['157,123','163,148']) + kettlebell(137,139),
  swing: () => figure('153,42','151,61','152,102',['127,68','99,73'],['127,64','99,69'],['143,126','139,149'],['164,123','172,148']) + kettlebell(94,81),
  supportedLunge: () => lunge(true,false),
  reverseLunge: () => lunge(false,false),
  weightedLunge: () => lunge(false,true),
  farmerCarry: () => carry(false,false),
  suitcaseCarry: () => carry(true,false),
  heavyCarry: () => carry(true,true)
};

export function illustration(key) {
  if (!Object.hasOwn(scenes, key)) return '';
  const locale = globalThis.document?.documentElement?.lang?.startsWith('en') ? 1 : 0;
  const title = exercises[key].name[locale];
  return `<svg class="art" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg" width="280" height="170" viewBox="0 0 280 170" stroke-linecap="round" stroke-linejoin="round"><title>${title}</title><rect width="280" height="170" rx="15" fill="#eeeedf"/><ellipse cx="141" cy="86" rx="77" ry="64" fill="#e0e7d5"/><path d="M41 154h198" stroke="#9eaf96" stroke-width="2"/>${scenes[key]()}</svg>`;
}

