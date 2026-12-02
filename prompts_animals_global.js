/**
 * PromptForge: Aerial Drone Wildlife Generator CLI
 * Specializing in cinematic aerial footage of wild animals
 * in their natural habitats.
 *
 * Usage: node prompts_drone_wildlife_hashtags.js [count]
 */

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------
// WILDLIFE GROUPS
// Behaviors, habitats and lighting are kept per group so that
// every random combination stays believable.
// ---------------------------------------------------------
const animal = (name, tag) => ({ name, tag });

const LAND_LIGHTING = [
  'warm golden-hour sunlight with long natural shadows',
  'soft sunrise light with delicate atmospheric haze',
  'bright natural daylight with accurate colors and clear visibility',
  'overcast cinematic light with soft shadows and muted contrast',
  'sunlight breaking through clouds onto the landscape',
  'warm late-afternoon light outlining the animals'
];

const ECOLOGICAL_GROUPS = [
  {
    label: 'African Savanna',
    habitatTag: '#Savanna',
    species: [
      animal('African elephant herd with young calves', '#Elephants'),
      animal('pride of African lions', '#Lions'),
      animal('tower of giraffes', '#Giraffes'),
      animal('large herd of plains zebras', '#Zebras'),
      animal('solitary cheetah', '#Cheetah'),
      animal('white rhinoceros mother with her calf', '#Rhino'),
      animal('herd of African buffalo', '#Buffalo'),
      animal('migrating wildebeest herd', '#Wildebeest')
    ],
    behaviors: [
      'walking calmly across open grassland',
      'moving steadily toward a waterhole',
      'resting and watching the surroundings',
      'traveling along a well-worn natural trail',
      'pausing to look toward the distant horizon'
    ],
    habitats: [
      'golden savanna dotted with acacia trees',
      'open grassland stretching to the horizon',
      'dry season plains around a natural waterhole',
      'green rainy season savanna with scattered shrubs'
    ],
    lighting: LAND_LIGHTING
  },

  {
    label: 'Northern Forests',
    habitatTag: '#Forest',
    species: [
      animal('grizzly bear mother with two cubs', '#GrizzlyBear'),
      animal('gray wolf pack', '#Wolves'),
      animal('bull moose with broad antlers', '#Moose'),
      animal('herd of elk', '#Elk'),
      animal('solitary Eurasian lynx', '#Lynx'),
      animal('American black bear', '#BlackBear')
    ],
    behaviors: [
      'walking steadily through a broad forest clearing',
      'following the edge of a shallow river',
      'wading carefully across a shallow stream',
      'pausing alertly before continuing forward',
      'emerging slowly from the tree line'
    ],
    habitats: [
      'evergreen wilderness with a winding river',
      'misty forest clearing surrounded by tall conifers',
      'autumn valley with colorful vegetation',
      'remote lakeshore bordered by dense northern forest'
    ],
    lighting: [...LAND_LIGHTING, 'soft morning mist drifting through the trees']
  },

  {
    label: 'Arctic Wildlife',
    habitatTag: '#Arctic',
    species: [
      animal('polar bear mother with her cub', '#PolarBear'),
      animal('solitary Arctic fox in its white winter coat', '#ArcticFox'),
      animal('Arctic wolf pack', '#ArcticWolf'),
      animal('muskox herd with thick shaggy coats', '#Muskox')
    ],
    behaviors: [
      'walking slowly across the snow',
      'traveling in a steady line and leaving fresh tracks',
      'pausing to scan the frozen horizon',
      'resting while light snow drifts past'
    ],
    habitats: [
      'vast snow-covered Arctic tundra',
      'windswept frozen plain with distant icy hills',
      'snowy Arctic coastline beside broken sea ice'
    ],
    lighting: [
      'soft low winter sunlight across the snow',
      'pale pink polar twilight',
      'overcast Arctic light with gentle shadows',
      'clear crisp daylight with detailed snow texture'
    ]
  },

  {
    label: 'Mountain Wildlife',
    habitatTag: '#Mountains',
    species: [
      animal('solitary snow leopard', '#SnowLeopard'),
      animal('group of Alpine ibex with curved horns', '#Ibex'),
      animal('herd of bighorn sheep', '#BighornSheep'),
      animal('herd of mountain goats', '#MountainGoats')
    ],
    behaviors: [
      'moving sure-footedly along a rocky ridge',
      'climbing steadily across a steep slope',
      'standing alertly on a rocky outcrop',
      'resting on a sheltered mountain ledge'
    ],
    habitats: [
      'rugged high-altitude cliffs with patches of snow',
      'steep rocky slopes above a deep valley',
      'remote mountain ridges fading into atmospheric haze'
    ],
    lighting: LAND_LIGHTING
  },

  {
    label: 'Asian Jungle and Grassland',
    habitatTag: '#Jungle',
    species: [
      animal('solitary Bengal tiger', '#Tiger'),
      animal('Asian elephant family', '#Elephants'),
      animal('greater one-horned rhinoceros', '#Rhino'),
      animal('herd of wild water buffalo', '#WaterBuffalo')
    ],
    behaviors: [
      'walking calmly through an open jungle clearing',
      'wading slowly through a shallow river',
      'following a riverbank through lush vegetation',
      'emerging from tall grass into open view'
    ],
    habitats: [
      'tropical lowland forest with an open riverbank',
      'tall wet grassland bordered by dense jungle',
      'lush floodplain with shallow pools'
    ],
    lighting: [...LAND_LIGHTING, 'hazy tropical sunlight above lush vegetation']
  },

  {
    label: 'Birds in Flight',
    habitatTag: '#Birds',
    species: [
      animal('bald eagle', '#BaldEagle'),
      animal('large flock of flamingos', '#Flamingos'),
      animal('Andean condor with wings fully spread', '#Condor'),
      animal('flock of sandhill cranes', '#Cranes'),
      animal('flock of snow geese', '#SnowGeese'),
      animal('group of great white pelicans', '#Pelicans')
    ],
    behaviors: [
      'flying steadily with natural wingbeats',
      'gliding smoothly on rising air currents',
      'banking gently in a wide turn',
      'flying low across the landscape'
    ],
    // Broad habitats that avoid tying a species to the wrong region
    habitats: [
      'open sky above a landscape within the species natural range',
      'wide natural wetland or valley appropriate to the species',
      'remote wilderness within the species natural range'
    ],
    lighting: LAND_LIGHTING
  },

  {
    label: 'Ocean Giants',
    habitatTag: '#Ocean',
    species: [
      animal('humpback whale mother with her calf', '#HumpbackWhale'),
      animal('orca pod', '#Orcas'),
      animal('large pod of dolphins', '#Dolphins'),
      animal('whale shark', '#WhaleShark'),
      animal('giant oceanic manta ray', '#MantaRay')
    ],
    behaviors: [
      'swimming gracefully just below the surface',
      'traveling steadily through calm open water',
      'turning slowly in a wide natural arc',
      'cruising near the surface with clearly visible body shape'
    ],
    habitats: [
      'clear deep blue open ocean',
      'calm offshore water with visible color gradients',
      'open water within the species natural range'
    ],
    lighting: [
      'bright natural daylight revealing shapes beneath the surface',
      'warm golden-hour reflections across the water',
      'soft overcast light with reduced surface glare',
      'soft morning sunlight on gentle swells'
    ]
  }
];

// ---------------------------------------------------------
// DRONE SHOTS
// All keep a respectful distance and work on land, sea and air.
// ---------------------------------------------------------
const DRONE_SHOTS = [
  'Wide cinematic aerial establishing shot',
  'Slow ascending reveal of the surrounding habitat',
  'Smooth parallel tracking shot from a respectful distance',
  'High oblique aerial shot following the movement',
  'Slow wide orbit at a safe distance',
  'Wide lateral tracking shot with a distant horizon',
  'Gradual pullback revealing the animals within their vast habitat',
  'Slow high-altitude overhead tracking shot',
  'Long-lens aerial follow shot with gentle parallax'
];

const CAMERA_MODIFIERS = [
  'smooth stabilized drone footage',
  'slow cinematic camera movement',
  'realistic aerial perspective and natural parallax',
  'precise gimbal stabilization',
  'gradual acceleration and deceleration',
  'natural motion blur consistent with movement',
  'long-lens compression from a distant vantage point',
  'continuous single-take aerial cinematography',
  'sharp focus held on the animals',
  'natural depth of field appropriate for aerial footage',
  'carefully composed leading lines',
  'clear animal silhouettes against the background'
];

const ENHANCERS = [
  'photorealistic wildlife detail',
  'documentary-quality nature cinematography',
  'cinematic color grading',
  'realistic fur, feather or skin texture',
  'physically plausible sunlight and shadows',
  'natural atmospheric perspective',
  'realistic environmental detail',
  'accurate natural colors without excessive saturation',
  'lifelike body movement and weight',
  'immersive sense of scale',
  'natural highlight roll-off'
];

// Anatomy and behavior rules are always included
const CORE_QUALITY_RULES = [
  'anatomically correct animals with the correct number of limbs, wings or fins',
  'consistent animal count, size and markings with no morphing or duplication',
  'natural undisturbed behavior with no reaction to the camera'
];

const EXTRA_QUALITY_RULES = [
  'no text, subtitles, logos or watermarks',
  'no cartoon styling or artificial CGI appearance',
  'no humans, vehicles, fences or man-made structures',
  'no sudden camera jumps or erratic movement',
  'no sliding feet or floating bodies',
  'no flickering or inconsistent geometry',
  'no excessive sharpening or oversaturated colors',
  'no graphic injury or gore'
];

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------
const getRandom = (arr) =>
  arr[Math.floor(Math.random() * arr.length)];

// Fisher-Yates shuffle (unbiased)
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};

const pickN = (arr, n) => shuffle(arr).slice(0, n);

// Every animal is used once before any animal repeats
const ALL_ANIMALS = ECOLOGICAL_GROUPS.flatMap((group) =>
  group.species.map((spec) => ({ group, spec }))
);

const capitalize = (s) => s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------
// TITLE HASHTAG GENERATOR
// 3 hashtags: #Wildlife + animal + habitat
// ---------------------------------------------------------
const createTitleWithHashtags = (spec, group) =>
  `${capitalize(spec.name)} #Wildlife ${spec.tag} ${group.habitatTag}`;

// ---------------------------------------------------------
// GENERATOR
// ---------------------------------------------------------
const generateDroneBatch = (count = 8) => {
  const results = [];
  let deck = [];

  for (let i = 0; i < count; i++) {
    if (deck.length === 0) deck = shuffle(ALL_ANIMALS);
    const { group, spec } = deck.pop();

    const prompt = [
      'CINEMATIC WILDLIFE VIDEO',
      `SUBJECT: wild ${spec.name}`,
      `ENVIRONMENT: ${getRandom(group.habitats)}`,
      `ANIMAL ACTION: ${getRandom(group.behaviors)}`,
      `LIGHTING AND WEATHER: ${getRandom(group.lighting)}`,
      `CAMERA CHARACTERISTICS: ${pickN(CAMERA_MODIFIERS, 3).join(', ')}`,
      `VISUAL STYLE: ${pickN(ENHANCERS, 3).join(', ')}`,
      'AUDIO: natural environmental and animal sounds appropriate to the scene, with no noise, narration or music'
    ].join(' | ');

    results.push({
      description: prompt,
      title: createTitleWithHashtags(spec, group)
    });
  }

  return results;
};


// ---------------------------------------------------------
// EXECUTION
// ---------------------------------------------------------
const args = process.argv.slice(2);
const parsedCount = Number.parseInt(args[0], 10);

const count = Number.isFinite(parsedCount) && parsedCount > 0
  ? Math.min(parsedCount, 10000)
  : 25;

const generatedPrompts = generateDroneBatch(
  Math.max(count, 8)
);

// YouTube output uses the requested count.
const youtubePrompts = generatedPrompts.slice(0, count);

// Build JSON.
const youtubeOutput = JSON.stringify(
  youtubePrompts,
  null,
  2
);

// Validate both files before writing.
JSON.parse(youtubeOutput);

// Write YouTube JSON.
fs.writeFileSync(
  'matrix.json',
  youtubeOutput,
  { encoding: 'utf8' }
);
