
/**
 * PromptForge: Animal Sports Video Generator
 *
 * Generates cinematic, photorealistic videos of animals
 * participating in human sports.
 *
 * Animals compete in recognisable sports with equipment,
 * sporting venues, uniforms and realistic athletic action.
 *
 * Usage:
 *   node prompts_animal_sports.js [count]
 *
 * Output:
 *   matrix.json
 */

const fs = require('fs');

// ---------------------------------------------------------
// ANIMAL GROUPS
// ---------------------------------------------------------

const animal = (name, tag) => ({ name, tag });

const ANIMAL_GROUPS = [
    {
        label: 'African Wildlife',
        species: [
            animal('African lions', '#Lions'),
            animal('African elephants', '#Elephants'),
            animal('giraffes', '#Giraffes'),
            animal('plains zebras', '#Zebras'),
            animal('cheetahs', '#Cheetahs'),
            animal('rhinoceroses', '#Rhinos'),
            animal('African buffalo', '#Buffalo'),
            animal('meerkats', '#Meerkats')
        ]
    },
    {
        label: 'Forest Animals',
        species: [
            animal('brown bears', '#Bears'),
            animal('grizzly bears', '#GrizzlyBears'),
            animal('red foxes', '#Foxes'),
            animal('gray wolves', '#Wolves'),
            animal('raccoons', '#Raccoons'),
            animal('red pandas', '#RedPandas'),
            animal('squirrels', '#Squirrels'),
            animal('badgers', '#Badgers')
        ]
    },
    {
        label: 'Jungle Animals',
        species: [
            animal('Bengal tigers', '#Tigers'),
            animal('chimpanzees', '#Chimpanzees'),
            animal('orangutans', '#Orangutans'),
            animal('gorillas', '#Gorillas'),
            animal('lemurs', '#Lemurs'),
            animal('sloths', '#Sloths'),
            animal('capuchin monkeys', '#Monkeys'),
            animal('giant pandas', '#Pandas')
        ]
    },
    {
        label: 'Arctic Animals',
        species: [
            animal('polar bears', '#PolarBears'),
            animal('penguins', '#Penguins'),
            animal('Arctic foxes', '#ArcticFoxes'),
            animal('seals', '#Seals'),
            animal('walruses', '#Walruses'),
            animal('reindeer', '#Reindeer')
        ]
    },
    {
        label: 'Farm Animals',
        species: [
            animal('golden retrievers', '#Dogs'),
            animal('border collies', '#Dogs'),
            animal('domestic cats', '#Cats'),
            animal('horses', '#Horses'),
            animal('goats', '#Goats'),
            animal('pigs', '#Pigs'),
            animal('sheep', '#Sheep'),
            animal('cows', '#Cows'),
            animal('rabbits', '#Rabbits')
        ]
    },
    {
        label: 'Australian Wildlife',
        species: [
            animal('kangaroos', '#Kangaroos'),
            animal('koalas', '#Koalas'),
            animal('wombats', '#Wombats'),
            animal('wallabies', '#Wallabies'),
            animal('emu birds', '#Emus')
        ]
    },
    {
        label: 'Birds',
        species: [
            animal('bald eagles', '#Eagles'),
            animal('flamingos', '#Flamingos'),
            animal('ostriches', '#Ostriches'),
            animal('peacocks', '#Peacocks'),
            animal('parrots', '#Parrots'),
            animal('owls', '#Owls'),
            animal('ducks', '#Ducks')
        ]
    }
];


// ---------------------------------------------------------
// SPORTS
// Each sport has its own action, equipment and venue.
// ---------------------------------------------------------

const SPORTS = [

    {
        name: 'Football',
        tag: '#Football',
        equipment: 'a regulation football',
        venue: 'a professional football stadium with green grass, white pitch markings and full-size goals',
        action: 'dribbling the football, passing to teammates and attempting an exciting shot at goal',
        detail: 'opposing animal teams defending and attacking, with a goalkeeper protecting the net'
    },

    {
        name: 'Basketball',
        tag: '#Basketball',
        equipment: 'an orange basketball and professional basketball hoops',
        venue: 'an indoor professional basketball arena with polished wooden flooring and court markings',
        action: 'dribbling the basketball, passing between teammates and jumping to shoot toward the hoop',
        detail: 'fast team movement, defensive blocking and a dramatic basketball shot'
    },

    {
        name: 'Tennis',
        tag: '#Tennis',
        equipment: 'professional tennis rackets and a yellow tennis ball',
        venue: 'a professional outdoor tennis court with a net and clearly marked playing lines',
        action: 'rallying across the net, striking powerful forehands and returning fast tennis shots',
        detail: 'two opposing animal players competing in an energetic tennis rally'
    },

    {
        name: 'Boxing',
        tag: '#Boxing',
        equipment: 'large padded boxing gloves and a boxing ring',
        venue: 'a professional boxing arena with a raised ring, ropes and overhead spotlights',
        action: 'moving around the ring, performing controlled boxing combinations and dodging an opponent',
        detail: 'two animal competitors wearing boxing gloves and maintaining realistic sporting distance'
    },

    {
        name: 'Ice Hockey',
        tag: '#IceHockey',
        equipment: 'hockey sticks, a black hockey puck and protective sports equipment',
        venue: 'a professional indoor ice hockey arena with rink markings and surrounding barriers',
        action: 'skating rapidly across the ice, passing the puck and taking a powerful shot at goal',
        detail: 'fast skating, coordinated teamwork and an opposing goalkeeper defending the net'
    },

    {
        name: 'Rugby',
        tag: '#Rugby',
        equipment: 'an oval rugby ball',
        venue: 'a professional rugby stadium with grass pitch, goalposts and white field markings',
        action: 'running forward with the rugby ball, passing to teammates and attempting to cross the try line',
        detail: 'a competitive match with attacking and defending animal players'
    },

    {
        name: 'Baseball',
        tag: '#Baseball',
        equipment: 'a wooden baseball bat, baseball and leather fielding gloves',
        venue: 'a professional baseball stadium with a diamond-shaped field and spectator stands',
        action: 'swinging the baseball bat, hitting the ball and sprinting toward first base',
        detail: 'an opposing team of animal players fielding the ball'
    },

    {
        name: 'Volleyball',
        tag: '#Volleyball',
        equipment: 'a colourful volleyball and regulation net',
        venue: 'a professional indoor volleyball court with polished flooring and spectator seating',
        action: 'jumping to spike the volleyball over the net and teammates positioning themselves for a return',
        detail: 'two opposing animal teams performing coordinated volleyball plays'
    },

    {
        name: 'Golf',
        tag: '#Golf',
        equipment: 'professional golf clubs, a small white golf ball and a golf bag',
        venue: 'a beautifully maintained championship golf course with rolling fairways and putting greens',
        action: 'carefully addressing the golf ball, swinging a golf club and watching the ball travel toward the green',
        detail: 'concentrated sporting movements and realistic golf technique'
    },

    {
        name: 'Surfing',
        tag: '#Surfing',
        equipment: 'a colourful professional surfboard',
        venue: 'a beautiful ocean surf break with rolling turquoise waves and white sea spray',
        action: 'balancing on a surfboard, riding along the face of a powerful wave and performing a smooth turn',
        detail: 'dynamic ocean spray, realistic wave movement and impressive balance'
    },

    {
        name: 'Skateboarding',
        tag: '#Skateboarding',
        equipment: 'a professional skateboard with visible wheels and grip tape',
        venue: 'a modern outdoor skatepark with ramps, rails, bowls and concrete obstacles',
        action: 'riding a skateboard, building speed and performing an impressive airborne trick',
        detail: 'realistic skateboard movement, controlled landing and athletic balance'
    },

    {
        name: 'Skiing',
        tag: '#Skiing',
        equipment: 'professional skis, ski poles and winter sports equipment',
        venue: 'a spectacular alpine ski resort with groomed snow slopes and snow-covered mountains',
        action: 'skiing downhill at speed, carving sharp turns and spraying snow from the skis',
        detail: 'realistic skiing posture, dynamic snow spray and controlled athletic movement'
    },

    {
        name: 'American Football',
        tag: '#AmericanFootball',
        equipment: 'an American football, protective shoulder pads and sports helmets',
        venue: 'a professional American football stadium with yard markings and goalposts',
        action: 'running with the football, passing downfield and attempting an exciting touchdown',
        detail: 'animal teammates blocking, defending and chasing the ball carrier'
    },

    {
        name: 'Cricket',
        tag: '#Cricket',
        equipment: 'a wooden cricket bat, red cricket ball and three wooden stumps',
        venue: 'a professional cricket ground with a central pitch and large green outfield',
        action: 'swinging the cricket bat to hit the ball and running between the wickets',
        detail: 'fielders positioned around the pitch and an opposing bowler delivering the ball'
    },

    {
        name: 'Gymnastics',
        tag: '#Gymnastics',
        equipment: 'professional gymnastics mats, balance beams and competition apparatus',
        venue: 'a spectacular indoor Olympic gymnastics arena',
        action: 'performing an athletic floor routine with controlled jumps, spins and acrobatic movements',
        detail: 'precise balance, impressive athletic coordination and a clean landing'
    },

    {
        name: 'Badminton',
        tag: '#Badminton',
        equipment: 'professional badminton rackets and a white shuttlecock',
        venue: 'an indoor professional badminton court with a net and bright arena lighting',
        action: 'rallying at high speed, performing overhead smashes and returning the shuttlecock',
        detail: 'fast footwork and coordinated racket movements'
    },

    {
        name: 'Bowling',
        tag: '#Bowling',
        equipment: 'a shiny bowling ball and ten white bowling pins',
        venue: 'a modern professional bowling alley with polished wooden lanes',
        action: 'rolling a bowling ball down the lane toward the pins',
        detail: 'a focused approach, a controlled release and bowling pins scattering dramatically'
    },

    {
        name: 'Table Tennis',
        tag: '#TableTennis',
        equipment: 'small table tennis paddles, a white ping-pong ball and a regulation table',
        venue: 'a professional indoor table tennis competition arena',
        action: 'performing a rapid table tennis rally with powerful forehand shots and quick returns',
        detail: 'fast reactions and precise paddle movements'
    },

    {
        name: 'Cycling',
        tag: '#Cycling',
        equipment: 'a professional racing bicycle with a helmet',
        venue: 'a professional cycling race circuit through scenic countryside',
        action: 'pedalling hard, accelerating and racing alongside competitors',
        detail: 'realistic bicycle mechanics, racing posture and fast-moving scenery'
    },

    {
        name: 'Archery',
        tag: '#Archery',
        equipment: 'a professional sporting bow and target arrows',
        venue: 'an outdoor Olympic archery competition range with distant circular targets',
        action: 'taking a controlled archery stance, drawing the bow and releasing an arrow toward the target',
        detail: 'precise concentration, controlled release and a target hit'
    },

    {
        name: 'Track and Field',
        tag: '#TrackAndField',
        equipment: 'professional running shoes and athletic competition equipment',
        venue: 'an Olympic athletics stadium with a red running track and field markings',
        action: 'sprinting at full speed, accelerating toward the finish line and competing against other animals',
        detail: 'powerful running strides, athletic form and a dramatic finish'
    },

    {
        name: 'Wrestling',
        tag: '#Wrestling',
        equipment: 'professional wrestling singlets and a padded competition mat',
        venue: 'a professional wrestling arena with a circular competition mat',
        action: 'performing a controlled wrestling takedown and attempting to pin an opponent',
        detail: 'athletic grappling movements and competitive positioning without injury'
    },

    {
        name: 'Formula Racing',
        tag: '#Motorsport',
        equipment: 'a professional single-seat racing car with aerodynamic bodywork and racing tyres',
        venue: 'a world-class motorsport circuit with pit buildings and grandstands',
        action: 'driving at high speed around a racing circuit, accelerating out of corners and competing wheel to wheel',
        detail: 'realistic racing car physics, fast corners and precise steering'
    },

    {
        name: 'Diving',
        tag: '#Diving',
        equipment: 'a professional springboard diving platform and competition pool',
        venue: 'an Olympic aquatic centre with a deep blue diving pool',
        action: 'launching from a springboard, performing an elegant aerial rotation and entering the water',
        detail: 'a spectacular dive with a controlled water entry and realistic water splashes'
    }

];


// ---------------------------------------------------------
// SPORTING ENVIRONMENTS
// ---------------------------------------------------------

const LIGHTING = [
    'bright natural daylight with realistic colours',
    'warm golden-hour sunlight with long shadows',
    'dramatic stadium spotlights illuminating the playing area',
    'soft overcast daylight with cinematic contrast',
    'bright indoor arena lighting with realistic reflections',
    'beautiful late-afternoon sunlight',
    'dramatic evening sports lighting with illuminated spectators'
];


// ---------------------------------------------------------
// CAMERA
// ---------------------------------------------------------

const CAMERA_SHOTS = [
    'wide cinematic establishing shot showing the entire sporting venue',
    'medium tracking shot following the animal athletes',
    'low-angle sports camera capturing the intensity of the competition',
    'dynamic sideline tracking shot following the action',
    'smooth lateral tracking shot keeping the main athlete in focus',
    'cinematic close-up followed by a wider view of the sporting action',
    'slightly elevated broadcast-style sports camera',
    'wide-angle shot capturing the athletes and surrounding stadium',
    'slow-motion sports cinematography during the key athletic movement'
];

const CAMERA_MODIFIERS = [
    'smooth professional camera movement',
    'realistic motion blur consistent with athletic speed',
    'precise subject tracking',
    'natural depth of field',
    'stable cinematic framing',
    'realistic camera perspective',
    'continuous single-take cinematography',
    'professional sports broadcast composition',
    'dynamic but controlled camera movement'
];


// ---------------------------------------------------------
// VISUAL ENHANCERS
// ---------------------------------------------------------

const ENHANCERS = [
    'photorealistic animal fur, feathers and skin texture',
    'high-end sports commercial cinematography',
    'cinematic colour grading',
    'realistic sporting equipment and materials',
    'physically accurate lighting and shadows',
    'detailed stadium architecture',
    'realistic athletic movement and weight',
    'dynamic sporting atmosphere',
    'highly detailed environmental textures',
    'lifelike animal expressions',
    'realistic contact between animals and sports equipment',
    'spectacular professional sports production quality',
    'immersive sporting environment'
];


// ---------------------------------------------------------
// ANATOMY AND CONSISTENCY RULES
// ---------------------------------------------------------

const CORE_QUALITY_RULES = [
    'animals remain clearly recognisable as their real species',
    'anatomically consistent animal bodies throughout the entire shot',
    'correct number of limbs, paws, wings, tails and body parts',
    'natural-looking animal expressions and realistic movement',
    'animals interact physically with sports equipment in a believable way',
    'consistent animal markings, fur colours and body proportions',
    'clear physical contact between feet, paws, sports equipment and playing surfaces',
    'realistic object movement, gravity and sporting physics'
];


// ---------------------------------------------------------
// EXTRA QUALITY RULES
// ---------------------------------------------------------

const EXTRA_QUALITY_RULES = [
    'no humans anywhere in the scene',
    'no cartoon styling or artificial CGI appearance',
    'no morphing, duplicated limbs or distorted anatomy',
    'no floating sports equipment',
    'no disappearing or changing sports equipment',
    'no incorrect sports rules or impossible equipment',
    'no logos, brand names, subtitles or watermarks',
    'no random text or illegible stadium signage',
    'no sudden camera jumps or scene transitions',
    'no flickering or inconsistent geometry',
    'no graphic injury or gore',
    'no human faces or human skin on animals'
];


// ---------------------------------------------------------
// SPORT CLOTHING
// ---------------------------------------------------------

const SPORTS_CLOTHING = [
    'wearing colourful professional team jerseys adapted to their animal bodies',
    'wearing matching athletic competition uniforms',
    'wearing simple team-coloured sports clothing and appropriate protective equipment',
    'wearing professional competition outfits in contrasting team colours',
    'wearing realistic sport-specific protective equipment where appropriate',
    'wearing coordinated athletic outfits with no visible logos'
];


// ---------------------------------------------------------
// AUDIO
// ---------------------------------------------------------

const AUDIO_STYLES = [
    'authentic sports stadium ambience, excited animal crowd sounds and natural sporting sounds',
    'realistic equipment impacts, footsteps and energetic crowd reactions',
    'immersive competition atmosphere with cheering animal spectators',
    'natural sports sounds, ball impacts, movement and crowd ambience',
    'authentic sporting sounds with energetic stadium atmosphere'
];


// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const getRandom = arr =>
    arr[Math.floor(Math.random() * arr.length)];

const shuffle = arr => {

    const a = [...arr];

    for (let i = a.length - 1; i > 0; i--) {

        const j = Math.floor(Math.random() * (i + 1));

        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
};

const pickN = (arr, n) =>
    shuffle(arr).slice(0, n);

const capitalize = s =>
    s.charAt(0).toUpperCase() + s.slice(1);


// ---------------------------------------------------------
// ANIMAL DECK
// Every animal is used once before repeating.
// ---------------------------------------------------------

const ALL_ANIMALS = ANIMAL_GROUPS.flatMap(group =>
    group.species.map(spec => ({
        group,
        spec
    }))
);


// ---------------------------------------------------------
// SPORT DECK
// Every sport is used once before repeating.
// ---------------------------------------------------------

const ALL_SPORTS = [...SPORTS];


// ---------------------------------------------------------
// TITLE GENERATOR
// Three hashtags.
// ---------------------------------------------------------

const createTitleWithHashtags = (spec, sport) => {

    const animalName = capitalize(spec.name);

    return `${animalName} Playing ${sport.name} #AnimalSports ${sport.tag} ${spec.tag}`;
};


// ---------------------------------------------------------
// PROMPT GENERATOR
// ---------------------------------------------------------

const generateAnimalSportsBatch = (count = 25) => {

    const results = [];

    let animalDeck = [];
    let sportDeck = [];

    for (let i = 0; i < count; i++) {

        // Refill animal deck when empty.
        if (animalDeck.length === 0) {
            animalDeck = shuffle(ALL_ANIMALS);
        }

        // Refill sports deck when empty.
        if (sportDeck.length === 0) {
            sportDeck = shuffle(ALL_SPORTS);
        }

        const { group, spec } = animalDeck.pop();

        const sport = sportDeck.pop();

        const clothing = getRandom(SPORTS_CLOTHING);

        const prompt = [

            'CINEMATIC ANIMAL SPORTS VIDEO',

            `SUBJECT: A team of ${spec.name} competing in ${sport.name}`,

            `SPORTING ACTION: ${sport.action}`,

            `SPORTING EQUIPMENT: ${sport.equipment}`,

            `SPORTING VENUE: ${sport.venue}`,

            `COMPETITION DETAILS: ${sport.detail}`,

            `CLOTHING: ${clothing}`,

            `ANIMAL CHARACTER: The animals display focused, determined and expressive athletic behaviour while remaining recognisable as their real species`,

            `ENVIRONMENT AND LIGHTING: ${getRandom(LIGHTING)}`,

            `CAMERA: ${getRandom(CAMERA_SHOTS)}, ${pickN(CAMERA_MODIFIERS, 3).join(', ')}`,

            `VISUAL STYLE: ${pickN(ENHANCERS, 4).join(', ')}`,

            `ANATOMY AND REALISM: ${CORE_QUALITY_RULES.join(', ')}`,

            `NEGATIVE REQUIREMENTS: ${pickN(EXTRA_QUALITY_RULES, 7).join(', ')}`,

            'SHOT STRUCTURE: One continuous five-second cinematic shot. The sporting action is immediately visible, develops naturally and has a clear athletic movement. No cuts, no scene transitions and no frozen poses.',

            'COMPOSITION: Widescreen 16:9 professional sports cinematography, clear main subject, recognisable sporting action and visually engaging background.',

            `AUDIO: ${getRandom(AUDIO_STYLES)}, no narration and no background music`

        ].join(' | ');

        results.push({

            description: prompt,

            title: createTitleWithHashtags(spec, sport)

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


// Generate prompts.
const generatedPrompts = generateAnimalSportsBatch(count);


// Build JSON.
const output = JSON.stringify(
    generatedPrompts,
    null,
    2
);


// Validate before writing.
JSON.parse(output);


// Write matrix.json.
fs.writeFileSync(
    'matrix.json',
    output,
    { encoding: 'utf8' }
);


console.log('-----------------------------------------');
console.log('ANIMAL SPORTS PROMPT GENERATOR');
console.log('-----------------------------------------');

console.log('Animals available:', ALL_ANIMALS.length);
console.log('Sports available:', SPORTS.length);
console.log('Prompts generated:', generatedPrompts.length);

console.log('-----------------------------------------');
console.log('COMPLETE');
console.log('-----------------------------------------');
