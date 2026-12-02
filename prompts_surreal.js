
/**
 * PromptForge: Surreal Pop Music Video Generator
 * Specializing in cinematic, photorealistic and surreal pop music videos.
 *
 * Generates individual 5-second music-video shots.
 *
 * Usage:
 *   node prompts_surreal_pop.js [count]
 *   node prompts_surreal_pop.js 30
 */

const fs = require('fs');
const path = require('path');

// ---------------------------------------------------------
// ARTIST STYLES
// ---------------------------------------------------------

const ARTISTS = [
    {
        label: 'Ethereal Pop',
        tags: '#EtherealPop',
        descriptions: [
            'a striking female pop artist with an elegant, mysterious presence',
            'a charismatic male pop artist with an expressive stage presence',
            'a gender-neutral contemporary pop performer with an avant-garde appearance'
        ],
        costumes: [
            'flowing translucent silk garments with delicate metallic details',
            'sculptural white couture with dramatic flowing fabric',
            'iridescent futuristic fashion with reflective surfaces',
            'minimalist silver designer clothing with sculptural accessories',
            'ethereal layered chiffon with subtle luminous embroidery'
        ]
    },
    {
        label: 'Avant-Garde Pop',
        tags: '#AvantGardePop',
        descriptions: [
            'a confident female pop superstar with an unconventional fashion identity',
            'an expressive male pop performer with experimental styling',
            'an androgynous high-fashion pop artist with a distinctive silhouette'
        ],
        costumes: [
            'oversized architectural couture with exaggerated proportions',
            'experimental black and chrome designer clothing',
            'bold geometric fashion with contrasting materials',
            'sculptural leather couture with unusual accessories',
            'dramatic red haute couture with oversized flowing elements'
        ]
    },
    {
        label: 'Dream Pop',
        tags: '#DreamPop',
        descriptions: [
            'a captivating female singer with a soft dreamlike presence',
            'a charismatic male singer with an atmospheric performance style',
            'a mysterious contemporary pop artist with delicate expressive movements'
        ],
        costumes: [
            'pastel-colored flowing couture with delicate transparent layers',
            'pearl-white satin with subtle iridescent details',
            'soft lavender silk with elaborate flowing sleeves',
            'romantic futuristic clothing with shimmering fabric',
            'dreamlike pastel couture with delicate crystal embellishments'
        ]
    },
    {
        label: 'Electro Pop',
        tags: '#ElectroPop',
        descriptions: [
            'a futuristic female pop performer with powerful stage presence',
            'a stylish male electronic pop artist with an intense gaze',
            'an experimental pop performer with bold futuristic styling'
        ],
        costumes: [
            'sleek metallic couture with illuminated geometric details',
            'black futuristic fashion with reflective chrome accessories',
            'iridescent body-length coat with dramatic movement',
            'sculptural silver fashion with sharp architectural lines',
            'high-fashion neon-accented clothing with reflective materials'
        ]
    },
    {
        label: 'Fantasy Pop',
        tags: '#FantasyPop',
        descriptions: [
            'a mythical female pop artist with an otherworldly appearance',
            'a mysterious male pop performer with regal fantasy styling',
            'an extraordinary pop artist with an elegant fantasy-inspired identity'
        ],
        costumes: [
            'ornate celestial couture with flowing gold embroidery',
            'dramatic fantasy-inspired garments with feather-like textures',
            'luminous white robes with sculptural golden accessories',
            'dark royal couture with elaborate metallic detailing',
            'crystalline fashion with translucent sculptural elements'
        ]
    }
];

// ---------------------------------------------------------
// SURREAL ENVIRONMENTS
// ---------------------------------------------------------

const ENVIRONMENTS = [
    {
        label: 'Floating Worlds',
        tag: '#FloatingWorlds',
        locations: [
            'an endless sky filled with enormous floating islands and waterfalls suspended upside down',
            'a surreal landscape of floating marble staircases disappearing into pink clouds',
            'an impossible city of floating glass buildings above an endless ocean',
            'a vast field of floating flowers suspended in a luminous blue sky',
            'a monumental staircase rising vertically through an infinite cloudscape',
            'a surreal world of giant floating mirrors reflecting different skies'
        ]
    },
    {
        label: 'Dream Architecture',
        tag: '#DreamArchitecture',
        locations: [
            'a monumental surreal palace with endless symmetrical corridors and impossible doorways',
            'a gigantic white marble room with a staircase that loops through the ceiling',
            'an infinite hall filled with oversized classical columns and floating furniture',
            'a dreamlike architectural world with enormous doors standing in the middle of a desert',
            'a surreal cathedral with impossibly tall arches and suspended chandeliers',
            'a vast minimalist room where the walls curve into an endless horizon'
        ]
    },
    {
        label: 'Surreal Nature',
        tag: '#SurrealNature',
        locations: [
            'an enormous forest of luminous pink trees with glowing flowers',
            'a surreal desert filled with gigantic red flowers and reflective pools',
            'a dreamlike ocean with enormous floating translucent jellyfish',
            'a tropical landscape with giant oversized leaves and waterfalls flowing upward',
            'a field of enormous white flowers beneath an impossible purple sunset',
            'a surreal mountain landscape with floating rocks and glowing rivers'
        ]
    },
    {
        label: 'Cosmic Dreams',
        tag: '#CosmicDreams',
        locations: [
            'a surreal celestial world with enormous planets suspended close to the horizon',
            'a reflective black desert beneath a gigantic luminous moon',
            'an infinite mirrored universe filled with floating geometric structures',
            'a glowing cosmic landscape with swirling nebula clouds and distant stars',
            'a surreal planetary landscape with enormous luminous rings in the sky',
            'a dreamlike galaxy of floating transparent spheres and luminous pathways'
        ]
    },
    {
        label: 'Impossible Spaces',
        tag: '#ImpossibleSpaces',
        locations: [
            'a surreal room where gravity appears to operate in several directions simultaneously',
            'an endless mirrored corridor with doors floating at impossible angles',
            'a gigantic chessboard landscape with oversized sculptural chess pieces',
            'a surreal red room with floating furniture and enormous suspended objects',
            'an infinite white space containing a giant floating staircase and isolated windows',
            'a dreamlike black-and-white world with impossible geometric architecture'
        ]
    },
    {
        label: 'Surreal Underwater',
        tag: '#UnderwaterDreams',
        locations: [
            'an underwater palace with enormous translucent glass arches and floating flowers',
            'a surreal ocean world with luminous coral formations and suspended staircases',
            'a submerged ballroom with floating curtains and enormous glowing chandeliers',
            'a dreamlike underwater garden with giant transparent flowers',
            'an endless underwater landscape with floating marble statues',
            'a surreal underwater cathedral illuminated by shafts of blue sunlight'
        ]
    }
];

// ---------------------------------------------------------
// ARTIST ACTIONS AND PERFORMANCE
// ---------------------------------------------------------

const ARTIST_ACTIONS = [
    'performing directly toward the camera with expressive eye contact',
    'walking slowly toward the camera with confident fashion-model movements',
    'singing passionately while extending one hand toward the sky',
    'turning slowly as flowing costume fabric moves around the body',
    'performing expressive contemporary dance movements',
    'standing motionless while the surreal environment moves around the performer',
    'moving gracefully through the environment while singing',
    'raising both arms as the surrounding objects begin to float',
    'dancing slowly with fluid, elegant choreography',
    'looking directly into the camera before turning away dramatically',
    'moving through the scene with controlled rhythmic body movements',
    'reaching toward a floating object with a delicate hand movement',
    'performing a dramatic synchronized movement with surrounding dancers',
    'spinning slowly as the camera moves around the performer',
    'singing while walking across a reflective surface'
];

// ---------------------------------------------------------
// SURREAL VISUAL EVENTS
// ---------------------------------------------------------

const SURREAL_EVENTS = [
    'enormous flowers slowly bloom around the performer',
    'the surrounding architecture begins to rotate very slowly',
    'hundreds of delicate translucent butterflies drift through the scene',
    'floating objects move gently through the air in slow motion',
    'the floor transforms into a perfectly reflective liquid surface',
    'giant fabric ribbons float and twist gracefully through the environment',
    'the sky changes from daylight into a luminous surreal sunset',
    'enormous glowing spheres slowly drift behind the performer',
    'a field of flowers opens in a synchronized wave',
    'the surrounding mirrors create an infinite series of reflections',
    'water droplets float motionlessly in the air',
    'the environment gradually fills with delicate luminous particles',
    'a gigantic moon slowly rises behind the architecture',
    'the landscape subtly transforms into a different surreal world',
    'the performers flowing costume moves dramatically in an invisible wind',
    'a giant translucent fabric sculpture unfolds above the scene',
    'a distant waterfall flows upward into the sky',
    'large geometric sculptures float in perfectly controlled formations',
    'the environment is filled with drifting feathers',
    'glowing lines of light travel across the surrounding architecture'
];

// ---------------------------------------------------------
// CHOREOGRAPHY AND MOVEMENT
// ---------------------------------------------------------

const CHOREOGRAPHY = [
    'elegant contemporary dance with controlled arm movements',
    'slow expressive choreography with fluid body movements',
    'confident pop performance choreography with precise gestures',
    'minimalist fashion-inspired movement with dramatic poses',
    'fluid rotational choreography with flowing costume movement',
    'synchronized group choreography with clean geometric formations',
    'delicate ballet-inspired movements with graceful extensions',
    'powerful rhythmic movements with sharp controlled gestures',
    'slow-motion dance with expressive hand and body movements',
    'stylized runway-inspired walking and turning movements'
];

// ---------------------------------------------------------
// CAMERA SHOTS
// ---------------------------------------------------------

const CAMERA_SHOTS = [
    'wide cinematic establishing shot showing the performer within the surreal environment',
    'medium frontal tracking shot slowly approaching the performer',
    'dramatic low-angle shot emphasizing the scale of the environment',
    'slow circular orbit around the performer',
    'symmetrical centered composition with a gradual camera push-in',
    'wide lateral tracking shot following the performer',
    'intimate cinematic close-up focusing on the performer’s face',
    'slow crane movement revealing the impossible architecture',
    'overhead camera movement looking down at the performer',
    'medium side-profile tracking shot',
    'slow dolly-out revealing the surrounding surreal landscape',
    'dramatic long-lens shot with layered environmental depth',
    'low-angle tracking shot following the performer walking forward',
    'slow cinematic camera rotation with controlled parallax',
    'wide symmetrical shot with the performer positioned centrally'
];

// ---------------------------------------------------------
// CAMERA MOVEMENT MODIFIERS
// ---------------------------------------------------------

const CAMERA_MODIFIERS = [
    'smooth stabilized cinematic camera movement',
    'slow controlled camera acceleration and deceleration',
    'natural motion blur consistent with camera movement',
    'precise subject tracking with stable framing',
    'subtle cinematic parallax between foreground and background',
    'continuous single-take cinematography',
    'shallow depth of field for intimate performance moments',
    'carefully composed cinematic leading lines',
    'natural lens perspective and realistic spatial depth',
    'fluid transitions in camera movement without sudden jumps',
    'subtle handheld cinematic movement where appropriate',
    'professional music-video cinematography'
];

// ---------------------------------------------------------
// LIGHTING
// ---------------------------------------------------------

const LIGHTING = [
    'soft pink and lavender cinematic lighting with gentle atmospheric haze',
    'dramatic golden-hour sunlight with long shadows',
    'deep blue and magenta lighting with luminous highlights',
    'soft diffused white light with delicate pastel reflections',
    'dramatic backlighting creating a luminous silhouette',
    'warm amber lighting against deep cinematic shadows',
    'iridescent reflections and subtle rainbow highlights',
    'volumetric light beams cutting through atmospheric haze',
    'high-contrast red lighting with deep black shadows',
    'dreamlike cyan and violet lighting with soft bloom',
    'bright ethereal daylight with natural skin tones',
    'golden illuminated architecture with soft atmospheric shadows',
    'moonlit silver-blue lighting with reflective surfaces',
    'cinematic sunset lighting with warm orange and pink gradients'
];

// ---------------------------------------------------------
// VISUAL ENHANCERS
// ---------------------------------------------------------

const ENHANCERS = [
    'photorealistic cinematic music-video production',
    'high-end fashion editorial cinematography',
    'surreal fine-art visual composition',
    'luxurious production design and elaborate set construction',
    'rich cinematic color grading',
    'realistic skin texture and natural facial detail',
    'physically realistic fabric movement',
    'beautifully detailed architectural surfaces',
    'immersive atmospheric depth',
    'precise reflections and realistic material properties',
    'elegant visual symmetry and composition',
    'subtle film grain and natural highlight roll-off',
    'high-end commercial music-video aesthetic',
    'visually striking dreamlike atmosphere',
    'sophisticated cinematic production design'
];

// ---------------------------------------------------------
// QUALITY AND CONTINUITY RULES
// ---------------------------------------------------------

const CORE_QUALITY_RULES = [
    'maintain consistent facial identity, hairstyle, body proportions and costume throughout the shot',
    'realistic human anatomy, natural facial expressions and believable body movement',
    'physically plausible interaction between the performer and surrounding objects',
    'consistent lighting, environment and spatial relationships throughout the shot',
    'natural continuous movement with no sudden visual transformations'
];

const EXTRA_QUALITY_RULES = [
    'no text, subtitles, typography, logos or watermarks',
    'no cartoon styling, illustration or artificial video-game appearance',
    'no distorted faces, extra limbs, malformed hands or duplicated body parts',
    'no flickering, morphing or inconsistent geometry',
    'no random costume changes or changes in performer identity',
    'no abrupt camera jumps or unnatural motion',
    'no excessive sharpening or oversaturated skin tones',
    'no static slideshow appearance',
    'no unnatural floating body parts or broken physics',
    'no low-resolution textures or artificial plastic skin'
];

// ---------------------------------------------------------
// HELPERS
// ---------------------------------------------------------

const getRandom = (arr) =>
    arr[Math.floor(Math.random() * arr.length)];

const shuffle = (arr) => {
    const a = [...arr];

    for (let i = a.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [a[i], a[j]] = [a[j], a[i]];
    }

    return a;
};

const pickN = (arr, n) => shuffle(arr).slice(0, n);

const capitalize = (s) =>
    s.charAt(0).toUpperCase() + s.slice(1);

// ---------------------------------------------------------
// TITLE HASHTAG GENERATOR
// 3 hashtags: #SurrealPop + artist style + environment
// ---------------------------------------------------------

const createTitleWithHashtags = (artist, environment) =>
    `${artist.label} Music Video #SurrealPop ${artist.tags} ${environment.tag}`;

// ---------------------------------------------------------
// PROMPT GENERATOR
// ---------------------------------------------------------

const generateSurrealPopBatch = (count = 8) => {

    const results = [];

    let environmentDeck = [];
    let artistDeck = [];

    for (let i = 0; i < count; i++) {

        // Cycle environments without repeating until exhausted
        if (environmentDeck.length === 0) {
            environmentDeck = shuffle(ENVIRONMENTS);
        }

        const environment = environmentDeck.pop();

        // Cycle artist styles
        if (artistDeck.length === 0) {
            artistDeck = shuffle(ARTISTS);
        }

        const artist = artistDeck.pop();

        const artistDescription = getRandom(artist.descriptions);
        const costume = getRandom(artist.costumes);

        const action = getRandom(ARTIST_ACTIONS);
        const choreography = getRandom(CHOREOGRAPHY);
        const location = getRandom(environment.locations);

        const camera = getRandom(CAMERA_SHOTS);
        const cameraModifiers = pickN(CAMERA_MODIFIERS, 3);

        const lighting = getRandom(LIGHTING);
        const visualEvent = getRandom(SURREAL_EVENTS);

        const prompt = [

            'CINEMATIC SURREAL POP MUSIC VIDEO',

            'SHOT DURATION: 5 seconds',

            'FORMAT: 16:9 widescreen cinematic composition',

            `SUBJECT: ${artistDescription}`,

            `IDENTITY AND APPEARANCE: Maintain one consistent performer identity with natural facial features, realistic anatomy and a distinctive recognizable appearance`,

            `COSTUME AND STYLING: ${costume}`,

            `ENVIRONMENT: ${location}`,

            `PERFORMANCE: The artist is ${action}`,

            `MOVEMENT AND CHOREOGRAPHY: ${choreography}`,

            `SURREAL VISUAL EVENT: ${visualEvent}`,

            `CAMERA: ${camera}`,

            `CAMERA CHARACTERISTICS: ${cameraModifiers.join(', ')}`,

            `LIGHTING AND ATMOSPHERE: ${lighting}`,

            `VISUAL STYLE: ${pickN(ENHANCERS, 4).join(', ')}`,

            `QUALITY CONTROL: ${CORE_QUALITY_RULES.join('; ')}`,

            `NEGATIVE CONSTRAINTS: ${pickN(EXTRA_QUALITY_RULES, 5).join('; ')}`,

            'AUDIO: Contemporary surreal pop music with a polished commercial production, rhythmic electronic instrumentation, atmospheric synth textures and a strong melodic identity. No dialogue, narration or environmental sound effects.',

            'FINAL RESULT: A visually extraordinary, premium-quality surreal pop music-video shot with an unforgettable composition and continuous cinematic movement.'

        ].join(' | ');

        results.push({

            description: prompt,

            title: createTitleWithHashtags(artist, environment)

        });
    }

    return results;
};

// ---------------------------------------------------------
// CLI EXECUTION
// ---------------------------------------------------------

const count = Math.max(1, parseInt(process.argv[2], 10) || 8);

const output = generateSurrealPopBatch(count);

const outputPath = path.join(__dirname, 'matrix.json');

fs.writeFileSync(
    outputPath,
    JSON.stringify(output, null, 2),
    'utf8'
);

console.log('');
console.log('==============================================');
console.log('   PROMPTFORGE - SURREAL POP MUSIC VIDEOS');
console.log('==============================================');
console.log(`Generated: ${output.length} music-video shots`);
console.log(`Output:    ${outputPath}`);
console.log('==============================================');
