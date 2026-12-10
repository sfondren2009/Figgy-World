import type { PetSpecies, ShopItem } from '../types/app';

import roomPastelNurseryImg from '../assets/images/room_pastel_nursery_1796875983523.jpg';
import roomCloudDreamImg from '../assets/images/room_cloud_dream_1796875983108.jpg';
import roomSunlitCafeImg from '../assets/images/room_sunlit_cafe_1796875983960.jpg';
import roomBlossomGardenImg from '../assets/images/room_blossom_garden_1796875984062.jpg';
import roomStrawberryCottageImg from '../assets/images/room_strawberry_cottage_1796910998767.jpg';
import roomMoonlightLoftImg from '../assets/images/room_moonlight_loft_1796910999539.jpg';
import roomOceanSunroomImg from '../assets/images/room_ocean_sunroom_1796911000110.jpg';
import roomAutumnLibraryImg from '../assets/images/room_autumn_library_1796911000977.jpg';
import roomSakuraPatioImg from '../assets/images/room_sakura_patio_1796911001209.jpg';
import roomPeachyBakeryImg from '../assets/images/room_peachy_bakery_1796911002396.jpg';

export const PET_SPECIES: PetSpecies[] = [
  {
    id: 'mochi_cat',
    name: 'Mochi',
    animalType: 'Cat',
    animalTier: 'Basic',
    rarity: 'Common',
    personality: 'Warm, gentle tea-lover who cheers every penny',
    tagline: 'Cream Velvet Kitty',
    isStarter: true,
    unlockCostCoins: 500,
    unlockRequirementText: 'Basic Fig · Adopt for 500 Star Points',
    unlockRule: { type: 'starter' },
    palette: {
      base: '#FDF2E9',
      shade: '#EAD2C0',
      belly: '#FFFBF7',
      cheeks: '#F9B4C4',
      accent: '#E28A9E',
    },
    dialogues: {
      idle: [
        'We’re getting closer to our goal!',
        'Just checking on your cozy pocket today.',
        'Slow and steady fills the teacup, friend.',
      ],
      pet: [
        'Purr... You’re doing amazing! ♡',
        'Soft head pats make my ears wiggle!',
        'Thank you for visiting me today!',
      ],
      feed: [
        'Mhm! So sweet and comforting!',
        'My tummy is cozy and happy now!',
        'Best treat ever, thank you!',
      ],
      play: [
        'Pounce! That was so fun!',
        'Look at me go! Ready for another goal!',
        'You make saving feel like playtime!',
      ],
      deposit: [
        'You saved again?! I’m so proud of you!',
        'Every coin brings our dream closer!',
        'Purr-fect deposit! +50 XP earned!',
      ],
      dress: [
        'I love my new outfit!',
        'Do I look cozy? Let’s take a peek!',
        'Studio-ready and extra snuggly!',
      ],
    },
  },
  {
    id: 'pip_bunny',
    name: 'Pip',
    animalType: 'Bunny',
    animalTier: 'Basic',
    rarity: 'Common',
    personality: 'Bouncy, optimistic, obsessed with strawberries',
    tagline: 'Blush Plush Lop Bunny',
    isStarter: true,
    unlockCostCoins: 500,
    unlockRequirementText: 'Basic Fig · Adopt for 500 Star Points',
    unlockRule: { type: 'starter' },
    palette: {
      base: '#FCEAE6',
      shade: '#ECC6BF',
      belly: '#FFF6F4',
      cheeks: '#F48CA5',
      accent: '#EB7897',
    },
    dialogues: {
      idle: [
        'Hop, hop! What dream are we saving for today?',
        'My ears perked up just thinking about you!',
        'You’re making wonderful progress!',
      ],
      pet: [
        'Binky hop! I adore ear scratches! ♡',
        'You always brighten my little room!',
        'Snuggle time is my favorite!',
      ],
      feed: [
        'Nibble nibble! Berry delicious!',
        'That gave me an extra spring in my step!',
        'Yum! Saved a crumb for luck!',
      ],
      play: [
        'Boing! Did you see how high I jumped?!',
        'Let’s earn another reward together!',
        'Best playdate ever!',
      ],
      deposit: [
        'Hooray!! Happy bunny hops for your deposit!',
        'You’re unstoppable! Look how far you’ve come!',
        'I’m cheering with both floppy ears!',
      ],
      dress: [
        'Ooh, spin check! I look adorable!',
        'Ready for a pastel photoshoot!',
        'I love my new outfit!',
      ],
    },
  },
  {
    id: 'yuzu_duck',
    name: 'Yuzu',
    animalType: 'Duck',
    animalTier: 'Basic',
    rarity: 'Common',
    personality: 'Sunny, expressive little duckling with big dreams',
    tagline: 'Buttercup Duckling',
    isStarter: true,
    unlockCostCoins: 500,
    unlockRequirementText: 'Basic Fig · Adopt for 500 Star Points',
    unlockRule: { type: 'starter' },
    palette: {
      base: '#FCE89A',
      shade: '#E9CA68',
      belly: '#FFF9DE',
      cheeks: '#F8A98E',
      accent: '#F0984B',
    },
    dialogues: {
      idle: [
        'Quack! Just waddling through a sunny day!',
        'Remember: even small drops make a pond!',
        'Have you checked your XP level lately?',
      ],
      pet: [
        'Flap flap! Warm pats are the best! ♡',
        'Quack-quack! You’re my favorite human!',
        'So cozy I could nap right here!',
      ],
      feed: [
        'Gulp! Oh my goodness, delicious!',
        'Happy wing wiggles! Thank you!',
        'A treat fit for a golden duckling!',
      ],
      play: [
        'Splash! Pretend puddle jumping!',
        'Wheee! Let’s keep the fun rolling!',
        'Quack-tastic energy boost!',
      ],
      deposit: [
        'QUACK! Another deposit?! Legend!',
        'Our little pond is overflowing with progress!',
        'You’re doing amazing! ♡',
      ],
      dress: [
        'Look at this silhouette! Chef’s kiss!',
        'A duck of style and savings!',
        'I love my new outfit!',
      ],
    },
  },
  {
    id: 'pudding_hamster',
    name: 'Pudding',
    animalType: 'Hamster',
    animalTier: 'Basic',
    rarity: 'Common',
    personality: 'Chubby-cheeked little saver who tucks away every dime',
    tagline: 'Caramel Cheek Hamster',
    isStarter: false,
    unlockCostCoins: 550,
    unlockRequirementText: 'Basic Fig · Adopt for 550 Star Points',
    unlockRule: { type: 'total_saved', amount: 50 },
    palette: {
      base: '#FBE5C8',
      shade: '#E7C39A',
      belly: '#FFF9F0',
      cheeks: '#F59CAE',
      accent: '#D9945F',
    },
    dialogues: {
      idle: [
        'Cheeks stuffed with good habits today!',
        'Every tiny coin counts in my cozy pouch!',
        'Let’s nibble away at our savings goal!',
      ],
      pet: [
        'Squeak! Soft cheek rubs are heaven! ♡',
        'Wiggling my little whiskers for you!',
        'So warm and safe!',
      ],
      feed: [
        'Munch munch! Sunflower sweet!',
        'Tucking a crumb for later!',
        'Yummy! Thank you!',
      ],
      play: [
        'Zooming on my invisible wheel!',
        'Tumble roll! Watch this!',
        'Playtime makes me so happy!',
      ],
      deposit: [
        'SQUEAK! Look at our stash growing!',
        'You saved again?! Best keeper ever!',
        'Plus 50 XP straight into the pouch!',
      ],
      dress: [
        'Tiny paws, maximum fashion!',
        'I love my new outfit!',
        'Does this make my cheeks look extra cute?',
      ],
    },
  },
  {
    id: 'matcha_frog',
    name: 'Matcha',
    animalType: 'Frog',
    animalTier: 'Garden',
    rarity: 'Uncommon',
    personality: 'Serene, mindful pond philosopher who celebrates calm habits',
    tagline: 'Sage Plush Froggy',
    isStarter: false,
    unlockCostCoins: 700,
    unlockRequirementText: 'Garden Fig · Adopt for 700 Star Points',
    unlockRule: { type: 'total_saved', amount: 100 },
    palette: {
      base: '#C4E0C6',
      shade: '#9BC19E',
      belly: '#EEF8EE',
      cheeks: '#F5A5B2',
      accent: '#5F8F65',
    },
    dialogues: {
      idle: [
        'Breathe in calm, breathe out worry. Ribbit.',
        'Your savings grow like lotus leaves in rain.',
        'No rush—consistency is peaceful magic.',
      ],
      pet: [
        'Ribbit... Peaceful bliss! ♡',
        'Gentle pats keep the pond serene.',
        'Thank you for taking a mindful pause.',
      ],
      feed: [
        'Sip... Warm and soothing!',
        'Nourished and ready to relax!',
        'Simply delightful, friend.',
      ],
      play: [
        'Boing! Lilypad leap!',
        'Playful moments keep the spirit bright!',
        'Look at that little hop!',
      ],
      deposit: [
        'Ribbit of pride! What thoughtful progress!',
        'A calm mind builds a cozy future.',
        'You’re making wonderful progress!',
      ],
      dress: [
        'Very chic for the conservatory.',
        'Soft textiles suit a plush frog well.',
        'I love my new outfit!',
      ],
    },
  },
  {
    id: 'honey_bear',
    name: 'Barnaby',
    animalType: 'Bear',
    animalTier: 'Garden',
    rarity: 'Uncommon',
    personality: 'Warmhearted pastry bear who celebrates every milestone',
    tagline: 'Peach Custard Bear',
    isStarter: false,
    unlockCostCoins: 780,
    unlockRequirementText: 'Garden Fig · Adopt for 780 Star Points',
    unlockRule: { type: 'total_saved', amount: 250 },
    palette: {
      base: '#F7C9AA',
      shade: '#DEA480',
      belly: '#FFF2E6',
      cheeks: '#F08E86',
      accent: '#B57150',
    },
    dialogues: {
      idle: [
        'Smells like honey buns and smart saving!',
        'Whenever you need a hug, I’m right here.',
        'We’re getting closer to our goal!',
      ],
      pet: [
        'Big cozy bear hug! ♡',
        'Mmm, ear rubs feel wonderful.',
        'You work so hard—be proud of yourself!',
      ],
      feed: [
        'Mmm! Tastes like Sunday morning!',
        'Now that’s a five-star snack!',
        'Thank you, sweet friend!',
      ],
      play: [
        'Roly-poly tumble! Haha!',
        'Let’s earn another reward together!',
        'Dancing paws all around!',
      ],
      deposit: [
        'Sweet as honey! What a great deposit!',
        'Let’s celebrate this step with extra hugs!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Snug, dapper, and café-approved!',
        'I love my new outfit!',
        'Look how tailored this fits!',
      ],
    },
  },
  {
    id: 'clover_hedgehog',
    name: 'Clover',
    animalType: 'Hedgehog',
    animalTier: 'Garden',
    rarity: 'Uncommon',
    personality: 'Bashful woodland gardener who loves tidy budgets',
    tagline: 'Oatmeal Plush Hedgehog',
    isStarter: false,
    unlockCostCoins: 850,
    unlockRequirementText: 'Garden Fig · Adopt for 850 Star Points',
    unlockRule: { type: 'total_saved', amount: 300 },
    palette: {
      base: '#F5E7DA',
      shade: '#D9C0AC',
      belly: '#FFFBF7',
      cheeks: '#F29AB0',
      accent: '#A9836A',
    },
    dialogues: {
      idle: [
        'My soft quills are zero percent prickly, promise!',
        'Let’s tend our little budget garden today.',
        'Small seeds turn into blooming dreams!',
      ],
      pet: [
        'Sniffle... Gentle boops are my favorite! ♡',
        'Curled up in pure coziness!',
        'Thank you for visiting!',
      ],
      feed: [
        'Nom nom! Berry tart perfection!',
        'So sweet!',
        'Happy little nose wiggles!',
      ],
      play: [
        'Peek-a-boo behind a clover leaf!',
        'Waddle dash!',
        'Playtime is the best!',
      ],
      deposit: [
        'A fresh blossom in our savings patch!',
        'I knew you could stick to it!',
        'You’re doing amazing! ♡',
      ],
      dress: [
        'Extra cozy over soft plush!',
        'I love my new outfit!',
        'Looking dapper in the meadow!',
      ],
    },
  },
  {
    id: 'biscuit_pup',
    name: 'Biscuit',
    animalType: 'Dog',
    animalTier: 'Wild',
    rarity: 'Rare',
    personality: 'Loyal, tail-wagging cheerleader for saving streaks',
    tagline: 'Caramel Cream Corgi',
    isStarter: false,
    unlockCostCoins: 1000,
    unlockRequirementText: 'Wild Fig · Adopt for 1,000 Star Points',
    unlockRule: { type: 'streak', count: 3 },
    palette: {
      base: '#F5C48D',
      shade: '#D9A066',
      belly: '#FFF7EC',
      cheeks: '#F49999',
      accent: '#B36F37',
    },
    dialogues: {
      idle: [
        'Woof! My tail hasn’t stopped wagging since you arrived!',
        'Guard pup duty: protecting your Star Points!',
        'You’re doing amazing! ♡',
      ],
      pet: [
        'Tippy-taps!! Belly rubs please!',
        'Best friend energy at 100%!',
        'Arf! I love hanging out with you!',
      ],
      feed: [
        'Cronch cronch! Best biscuit ever!',
        'Tail wagging at warp speed!',
        'Thank you!! Can I have a hug too?',
      ],
      play: [
        'Fetch! Zoomies around the rug!',
        'Caught it! Look at me!',
        'Playtime with you is top tier!',
      ],
      deposit: [
        'ARF ARF! That deposit deserves a medal!',
        'Look at that streak! Good human!',
        'We’re getting closer to our goal!',
      ],
      dress: [
        'Who’s the fanciest pup on the shelf?',
        'I love my new outfit!',
        'Dressed to impress!',
      ],
    },
  },
  {
    id: 'luna_fox',
    name: 'Luna',
    animalType: 'Fox',
    animalTier: 'Wild',
    rarity: 'Rare',
    personality: 'Dreamy lavender stargazer who loves big life goals',
    tagline: 'Lavender Twilight Fox',
    isStarter: false,
    unlockCostCoins: 1150,
    unlockRequirementText: 'Wild Fig · Adopt for 1,150 Star Points',
    unlockRule: { type: 'goals_completed', count: 1 },
    palette: {
      base: '#DFD4F7',
      shade: '#B9A8E2',
      belly: '#F8F5FF',
      cheeks: '#F4A6C9',
      accent: '#7D68B8',
    },
    dialogues: {
      idle: [
        'Count the stars—each one is a wish you’re building.',
        'Dream big, save gently, shine brightly.',
        'You’re making wonderful progress!',
      ],
      pet: [
        'Soft swish of my fluffy tail! ♡',
        'Stargazing feels warmer with you here.',
        'Thank you for your kindness.',
      ],
      feed: [
        'Delicate and sweet, like moonlight.',
        'My energy feels restored!',
        'Such thoughtful care!',
      ],
      play: [
        'Twirl beneath the stars!',
        'Swift fox pounce! Haha!',
        'Let’s earn another reward together!',
      ],
      deposit: [
        'Another star added to your constellation!',
        'Your discipline shines so softly and brightly.',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Velvet twilight elegance!',
        'I love my new outfit!',
        'Ready for an evening stroll.',
      ],
    },
  },
  {
    id: 'miso_red_panda',
    name: 'Miso',
    animalType: 'Red Panda',
    animalTier: 'Wild',
    rarity: 'Rare',
    personality: 'Cheerful bamboo snacker with striped fluffy charm',
    tagline: 'Cinnamon Red Panda',
    isStarter: false,
    unlockCostCoins: 1250,
    unlockRequirementText: 'Wild Fig · Adopt for 1,250 Star Points',
    unlockRule: { type: 'total_saved', amount: 500 },
    palette: {
      base: '#F4A986',
      shade: '#D6825F',
      belly: '#FFF6EE',
      cheeks: '#F48A9E',
      accent: '#7E4A3A',
    },
    dialogues: {
      idle: [
        'Standing up on tiny hind paws to cheer you on!',
        'Striped tail swishing with excitement!',
        'You’re doing amazing! ♡',
      ],
      pet: [
        'Fluffy ear wiggle! That tickles! ♡',
        'Nothing beats a cozy head pat!',
        'So snuggly!',
      ],
      feed: [
        'Crunchy sweet bamboo treat!',
        'Nom nom! Best snack ever!',
        'Thank you, keeper!',
      ],
      play: [
        'Tiny arm-raise spook pose! Rawr!',
        'Tumbling across the plush rug!',
        'Let’s play another round!',
      ],
      deposit: [
        'WHOA! High-paw for that deposit!',
        'Our savings tower is growing taller!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Cinnamon tones match everything!',
        'I love my new outfit!',
        'Ready for a cozy café date!',
      ],
    },
  },
  {
    id: 'yuzu_capybara',
    name: 'Tangerine',
    animalType: 'Capybara',
    animalTier: 'Wild',
    rarity: 'Rare',
    personality: 'Ultra-chill hot spring buddy who never stresses over budgets',
    tagline: 'Mocha Spa Capybara',
    isStarter: false,
    unlockCostCoins: 1350,
    unlockRequirementText: 'Wild Fig · Adopt for 1,350 Star Points',
    unlockRule: { type: 'total_saved', amount: 650 },
    palette: {
      base: '#DEC0A3',
      shade: '#BE9A79',
      belly: '#FBF2E8',
      cheeks: '#F29AA6',
      accent: '#8D674B',
    },
    dialogues: {
      idle: [
        'Zero stress, maximum chill. Just saving gently.',
        'Dreaming of a warm yuzu bath right now.',
        'Take it easy—every deposit counts!',
      ],
      pet: [
        'Zen eyes closed... pure relaxation ♡',
        'Calmest Fig in Figgy World.',
        'Thank you for the gentle pats.',
      ],
      feed: [
        'Slow, peaceful munching...',
        'Delicious!',
        'Now for a cozy nap.',
      ],
      play: [
        'Gentle splash!',
        'Floating peacefully!',
        'What a relaxing game!',
      ],
      deposit: [
        'Smooth sailing! Great deposit!',
        'Steady habits bring deep peace.',
        'We’re getting closer to our goal!',
      ],
      dress: [
        'Spa-ready and stylish!',
        'I love my new outfit!',
        'Unbothered and adorable!',
      ],
    },
  },
  {
    id: 'puff_cloudling',
    name: 'Nimbus',
    animalType: 'Cloud Spirit',
    animalTier: 'Exotic',
    rarity: 'Epic',
    personality: 'Floaty sky-puff spirit who keeps finances stress-free',
    tagline: 'Baby Blue Sky Spirit',
    isStarter: false,
    unlockCostCoins: 1600,
    unlockRequirementText: 'Exotic Fig · Adopt for 1,600 Star Points',
    unlockRule: { type: 'total_saved', amount: 750 },
    palette: {
      base: '#CBE6FA',
      shade: '#A2CBEB',
      belly: '#F4FAFF',
      cheeks: '#F8AFC2',
      accent: '#6BA4D4',
    },
    dialogues: {
      idle: [
        'Floating softly—zero pressure, pure joy.',
        'Clouds gather drop by drop, just like savings!',
        'You’re doing amazing! ♡',
      ],
      pet: [
        'Poof! Like patting a warm cotton cloud!',
        'Happy little halo wiggle!',
        'You make the sky brighter!',
      ],
      feed: [
        'Fluffy and sweet! Cloud-approved!',
        'Floating an inch higher now!',
        'Delicious!',
      ],
      play: [
        'Swoosh! Loop-de-loop in the room!',
        'Catch me if you can!',
        'Breezy playtime!',
      ],
      deposit: [
        'Silver lining unlocked! Wonderful deposit!',
        'Soaring closer to your dream!',
        'We’re getting closer to our goal!',
      ],
      dress: [
        'Even clouds love cozy knitwear!',
        'I love my new outfit!',
        'Floating in style!',
      ],
    },
  },
  {
    id: 'berry_axolotl',
    name: 'Boba',
    animalType: 'Axolotl',
    animalTier: 'Exotic',
    rarity: 'Epic',
    personality: 'Playful pastel water sprite with rosy gill frills',
    tagline: 'Strawberry Milk Axolotl',
    isStarter: false,
    unlockCostCoins: 1750,
    unlockRequirementText: 'Exotic Fig · Adopt for 1,750 Star Points',
    unlockRule: { type: 'deposits_count', count: 10 },
    palette: {
      base: '#FBCAD7',
      shade: '#E79EB3',
      belly: '#FFF2F6',
      cheeks: '#F0759A',
      accent: '#E06089',
    },
    dialogues: {
      idle: [
        'Bloop bloop! Bubble check!',
        'Smile wide—you’re taking great care of yourself!',
        'Let’s earn another reward together!',
      ],
      pet: [
        'Wiggle frills! So ticklish and nice! ♡',
        'Bloop! You’re the absolute best!',
        'Sending tiny heart bubbles!',
      ],
      feed: [
        'Slurp! Pearl-tea perfection!',
        'Bubble tummy happy!',
        'Yum yum yum!',
      ],
      play: [
        'Splash dance! Look at my gill wiggles!',
        'Bubble pop! Wheee!',
        'Never a dull moment with you!',
      ],
      deposit: [
        'BLOOP! Mega splash for that deposit!',
        'Ten out of ten saving energy!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Splashy fashion icon!',
        'I love my new outfit!',
        'Frills + bows = perfection!',
      ],
    },
  },
  {
    id: 'pippin_fennec',
    name: 'Pippin',
    animalType: 'Fennec',
    animalTier: 'Exotic',
    rarity: 'Epic',
    personality: 'Big-eared desert dreamer who hears every coin drop',
    tagline: 'Cream Velvet Fennec Fox',
    isStarter: false,
    unlockCostCoins: 1900,
    unlockRequirementText: 'Exotic Fig · Adopt for 1,900 Star Points',
    unlockRule: { type: 'deposits_count', count: 12 },
    palette: {
      base: '#FCEFD9',
      shade: '#E6CFA9',
      belly: '#FFFBF4',
      cheeks: '#F59CB0',
      accent: '#DF9D73',
    },
    dialogues: {
      idle: [
        'My giant plush ears heard you opening Figgy World!',
        'Listening closely for your next goal win!',
        'You’re making wonderful progress!',
      ],
      pet: [
        'Giant ear flops of pure joy! ♡',
        'Velvet ear scratches are the best!',
        'Thank you, keeper!',
      ],
      feed: [
        'Sweet fig tart! Yum!',
        'Perky ears straight up!',
        'Delicious!',
      ],
      play: [
        'Desert dune hop!',
        'Catching starlight!',
        'So much fun!',
      ],
      deposit: [
        'I heard that +50 XP chime from miles away!',
        'Incredible saving momentum!',
        'We’re getting closer to our goal!',
      ],
      dress: [
        'Ears too big for hats? Never!',
        'I love my new outfit!',
        'Desert royalty!',
      ],
    },
  },
  {
    id: 'starlight_unicorn',
    name: 'Celeste',
    animalType: 'Unicorn',
    animalTier: 'Mythic',
    rarity: 'Legendary',
    personality: 'Bashful pearl-cream unicorn with a golden sculpted horn',
    tagline: 'Pearl Ribbon Unicorn',
    isStarter: false,
    unlockCostCoins: 2200,
    unlockRequirementText: 'Exotic Fig · Adopt for 2,200 Star Points',
    unlockRule: { type: 'total_saved', amount: 1500 },
    palette: {
      base: '#FFF3F6',
      shade: '#EBD1DC',
      belly: '#FFFFFF',
      cheeks: '#F5A5BE',
      accent: '#E9BC5B',
    },
    dialogues: {
      idle: [
        'Every big dream starts with quiet, steady steps.',
        'My golden horn glows whenever you deposit!',
        'You’re making wonderful progress!',
      ],
      pet: [
        'Gentle nuzzle! Thank you, dear keeper! ♡',
        'Your kindness is real magic.',
        'Soft mane sparkles!',
      ],
      feed: [
        'Exquisite! Like cloudberry jam!',
        'Thank you for spoiling me!',
        'Truly heavenly!',
      ],
      play: [
        'Prancing gracefully across the rug!',
        'A joyful gallop!',
        'Let’s earn another reward together!',
      ],
      deposit: [
        'A legendary step toward your dreams!',
        'Pure stardust in your savings vault!',
        'You’re doing amazing! ♡',
      ],
      dress: [
        'Regal yet wonderfully cozy!',
        'I love my new outfit!',
        'A true collector’s centerpiece!',
      ],
    },
  },
  {
    id: 'aurora_dragon',
    name: 'Lyra',
    animalType: 'Dragon',
    animalTier: 'Mythic',
    rarity: 'Legendary',
    personality: 'Tiny pastel treasure dragon who guards your goals proudly',
    tagline: 'Mint & Lilac Pocket Dragon',
    isStarter: false,
    unlockCostCoins: 2400,
    unlockRequirementText: 'Exotic Fig · Adopt for 2,400 Star Points',
    unlockRule: { type: 'goals_completed', count: 3 },
    palette: {
      base: '#BDE8DD',
      shade: '#92CCBE',
      belly: '#EFFBF7',
      cheeks: '#F5A3BC',
      accent: '#A98CD9',
    },
    dialogues: {
      idle: [
        'Guarding your hoard of dreams with tiny wings!',
        'Real dragons hoard freedom and peace of mind.',
        'We’re getting closer to our goal!',
      ],
      pet: [
        'Happy little smoke puff! ♡',
        'Wing flutter! You’re the best treasure!',
        'Scritches behind the horns, please!',
      ],
      feed: [
        'Toasty warm and tasty!',
        'Dragon approved!',
        'Roar—meaning thank you!',
      ],
      play: [
        'Mini wing glide across the room!',
        'Treasure hunt time!',
        'Wheee! Look at my little tail!',
      ],
      deposit: [
        'HOARD EXPANDED! Glorious saving!',
        'Every coin makes our sanctuary stronger!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Even pocket dragons love fine hats!',
        'I love my new outfit!',
        'Fiercely adorable!',
      ],
    },
  },
  {
    id: 'sora_snow_leopard',
    name: 'Sora',
    animalType: 'Snow Leopard',
    animalTier: 'Mythic',
    rarity: 'Legendary',
    personality: 'Plush silver-cloud snow leopard with oversized fluffy paws',
    tagline: 'Moonmist Snow Leopard',
    isStarter: false,
    unlockCostCoins: 2600,
    unlockRequirementText: 'Exotic Fig · Adopt for 2,600 Star Points',
    unlockRule: { type: 'total_saved', amount: 2000 },
    palette: {
      base: '#EFEFF6',
      shade: '#D1D1E4',
      belly: '#FFFFFF',
      cheeks: '#F4A2BA',
      accent: '#8E8EB2',
    },
    dialogues: {
      idle: [
        'Holding my giant fluffy tail like a pillow!',
        'Quiet confidence builds mountain-sized goals.',
        'You’re doing amazing! ♡',
      ],
      pet: [
        'Deep cozy snow-kitty purr! ♡',
        'Softest paws in all of Figgy World!',
        'Thank you for visiting!',
      ],
      feed: [
        'Chilled cream puff! Delicious!',
        'Happy whisker twitches!',
        'So soothing!',
      ],
      play: [
        'Soft snow pounce!',
        'Tail chase!',
        'Pure joy!',
      ],
      deposit: [
        'Summit reached! What a strong deposit!',
        'You’re unstoppable!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'Winter chic and ultra plush!',
        'I love my new outfit!',
        'Softest ensemble ever!',
      ],
    },
  },
  {
    id: 'sakura_kitsune',
    name: 'Hana',
    animalType: 'Kitsune',
    animalTier: 'Mythic',
    rarity: 'Limited Edition',
    personality: 'Collector’s blossom spirit with twin silky tails',
    tagline: 'Sakura Porcelain Kitsune',
    isStarter: false,
    unlockCostCoins: 2900,
    unlockRequirementText: 'Limited Exotic Fig · Adopt for 2,900 Star Points',
    unlockRule: { type: 'deposits_count', count: 20 },
    palette: {
      base: '#FFE8EE',
      shade: '#F1C6D3',
      belly: '#FFF9FB',
      cheeks: '#EE7B9D',
      accent: '#D85A82',
    },
    dialogues: {
      idle: [
        'Blossoms bloom for those who tend them patiently.',
        'Limited Edition luck shines on your pocket today!',
        'You’re making wonderful progress!',
      ],
      pet: [
        'Petal swirl! Your care warms my heart! ♡',
        'Both tails are wagging softly!',
        'Blessed to be your companion!',
      ],
      feed: [
        'Delightful sakura sweetness!',
        'Pure bliss!',
        'Thank you for this thoughtful gift!',
      ],
      play: [
        'Dancing through falling petals!',
        'Graceful kitsune hop!',
        'Let’s earn another reward together!',
      ],
      deposit: [
        'Springtime prosperity! Amazing deposit!',
        'Your dedication is truly rare!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'A collector-worthy plush look!',
        'I love my new outfit!',
        'Perfection in pastel!',
      ],
    },
  },
  {
    id: 'solari_phoenix',
    name: 'Solari',
    animalType: 'Phoenix',
    animalTier: 'Mythic',
    rarity: 'Limited Edition',
    personality: 'Radiant rose-gold sunbird who celebrates triumphant fresh starts',
    tagline: 'Rose-Gold Sun Phoenix',
    isStarter: false,
    unlockCostCoins: 3200,
    unlockRequirementText: 'Limited Exotic Fig · Adopt for 3,200 Star Points',
    unlockRule: { type: 'goals_completed', count: 5 },
    palette: {
      base: '#FFE1D0',
      shade: '#F3B496',
      belly: '#FFF7EE',
      cheeks: '#F27D94',
      accent: '#E9AE43',
    },
    dialogues: {
      idle: [
        'Warm rose-gold feathers glowing softly in your room!',
        'Every goal is a bright new sunrise.',
        'You’re doing amazing! ♡',
      ],
      pet: [
        'Warm golden wing hug! ♡',
        'Sparkling softly under your pats!',
        'You inspire me every day!',
      ],
      feed: [
        'Sun-warmed honey brioche! Divine!',
        'Golden energy restored!',
        'Thank you, keeper!',
      ],
      play: [
        'Radiant flutter spin!',
        'Dancing embers of joy!',
        'Let’s earn another reward together!',
      ],
      deposit: [
        'BLAZING PROGRESS! That deposit shines bright!',
        'Nothing can dim your saving spirit!',
        'You saved again?! I’m so proud of you!',
      ],
      dress: [
        'A crown-jewel look for a sunbird!',
        'I love my new outfit!',
        'Radiant and ultra plush!',
      ],
    },
  },
];

export const SHOP_ITEMS: ShopItem[] = [
  // Clothing (Outfits)
  {
    id: 'outfit_strawberry_cardigan',
    name: 'Strawberry Knit Cardigan',
    category: 'clothing',
    rarity: 'Common',
    price: 45,
    description: 'Soft rose ribbed cardigan with tiny cream buttons.',
    swatchColor: '#F39CB2',
    secondaryColor: '#FFF5F7',
    alwaysAvailable: true,
  },
  {
    id: 'outfit_sky_overalls',
    name: 'Sky Denim Overalls',
    category: 'clothing',
    rarity: 'Uncommon',
    price: 75,
    description: 'Baby blue play overalls with brass pocket clasps.',
    swatchColor: '#97C8EB',
    secondaryColor: '#F6E7B2',
  },
  {
    id: 'outfit_matcha_hoodie',
    name: 'Matcha Froggy Hoodie',
    category: 'clothing',
    rarity: 'Uncommon',
    price: 90,
    description: 'Cozy sage fleece pullover with a cream pocket.',
    swatchColor: '#9FCC9A',
    secondaryColor: '#F4F9F2',
  },
  {
    id: 'outfit_cherry_pinafore',
    name: 'Cherry Picnic Pinafore',
    category: 'clothing',
    rarity: 'Rare',
    price: 115,
    description: 'Gingham-trimmed blush apron dress with ruffled straps.',
    swatchColor: '#F27D9B',
    secondaryColor: '#FFF7F9',
  },
  {
    id: 'outfit_lavender_cape',
    name: 'Lavender Sailor Cape',
    category: 'clothing',
    rarity: 'Rare',
    price: 110,
    description: 'Pleated lilac capelet with ribbon tie.',
    swatchColor: '#C5B3EE',
    secondaryColor: '#FFFFFF',
  },
  {
    id: 'outfit_butter_raincoat',
    name: 'Buttercup Raincoat',
    category: 'clothing',
    rarity: 'Rare',
    price: 125,
    description: 'Sunny yellow matte poncho for cozy rainy days.',
    swatchColor: '#F7D774',
    secondaryColor: '#FFEFC2',
  },
  {
    id: 'outfit_cloud_pajamas',
    name: 'Cloud Nine Pajamas',
    category: 'clothing',
    rarity: 'Epic',
    price: 165,
    description: 'Baby blue satin sleepwear printed with tiny moons.',
    swatchColor: '#A9D6F5',
    secondaryColor: '#FFF8D6',
  },
  {
    id: 'outfit_cozy_kimono',
    name: 'Blossom Festival Haori',
    category: 'clothing',
    rarity: 'Epic',
    price: 185,
    description: 'Silk pastel coral jacket with woven cream sash.',
    swatchColor: '#F59BB1',
    secondaryColor: '#F6DE99',
  },
  {
    id: 'outfit_starlight_cloak',
    name: 'Starlight Velvet Cloak',
    category: 'clothing',
    rarity: 'Legendary',
    price: 220,
    description: 'Plum-velvet collector cloak trimmed with golden thread.',
    swatchColor: '#6D548A',
    secondaryColor: '#F2C96B',
  },
  {
    id: 'outfit_peachy_sweater',
    name: 'Peach Ribbon Sweater',
    category: 'clothing',
    rarity: 'Common',
    price: 55,
    description: 'Soft peach cable-knit pullover with cream collar trim.',
    swatchColor: '#F8B9A8',
    secondaryColor: '#FFF5EF',
  },

  // Hats
  {
    id: 'hat_cream_beret',
    name: 'Cream Wool Beret',
    category: 'hat',
    rarity: 'Common',
    price: 40,
    description: 'Classic French studio beret in warm oat cream.',
    swatchColor: '#F2E3D0',
    secondaryColor: '#C8A58B',
    alwaysAvailable: true,
  },
  {
    id: 'hat_sprout_cap',
    name: 'Little Leaf Sprout',
    category: 'hat',
    rarity: 'Uncommon',
    price: 60,
    description: 'Perky green sprout clip that bounces when you pet.',
    swatchColor: '#8BC48E',
    secondaryColor: '#C5E6C7',
  },
  {
    id: 'hat_bunny_headband',
    name: 'Plush Bunny Ears',
    category: 'hat',
    rarity: 'Rare',
    price: 95,
    description: 'Extra pastel pink ears with satin inner trim.',
    swatchColor: '#F9BED0',
    secondaryColor: '#FFEBF1',
  },
  {
    id: 'hat_baker_toque',
    name: 'Pastry Chef Hat',
    category: 'hat',
    rarity: 'Rare',
    price: 105,
    description: 'Puffy cream bakery toque for sweet savings.',
    swatchColor: '#FFFFFF',
    secondaryColor: '#F5D6BA',
  },
  {
    id: 'hat_royal_crown',
    name: 'Tiny Gold Crown',
    category: 'hat',
    rarity: 'Legendary',
    price: 220,
    description: 'Sculpted brushed-gold collector crown.',
    swatchColor: '#F2C45A',
    secondaryColor: '#F285A2',
  },

  // Accessories
  {
    id: 'acc_satin_bow',
    name: 'Satin Peach Neck Bow',
    category: 'accessory',
    rarity: 'Common',
    price: 35,
    description: 'Silky tied collar ribbon for any figurine.',
    swatchColor: '#F7A894',
    secondaryColor: '#FFD6CA',
    alwaysAvailable: true,
  },
  {
    id: 'acc_round_glasses',
    name: 'Rosy Round Glasses',
    category: 'accessory',
    rarity: 'Uncommon',
    price: 65,
    description: 'Scholarly rose-gold wire frames.',
    swatchColor: '#D98E73',
    secondaryColor: '#FCE8EE',
  },
  {
    id: 'acc_berry_hairclip',
    name: 'Strawberry Hairpin',
    category: 'accessory',
    rarity: 'Uncommon',
    price: 70,
    description: 'Glossy enamel berry clip tucked neatly above the ear.',
    swatchColor: '#EB6D8C',
    secondaryColor: '#86B88D',
  },
  {
    id: 'acc_lavender_scarf',
    name: 'Knitted Lilac Scarf',
    category: 'accessory',
    rarity: 'Rare',
    price: 95,
    description: 'Soft cable-knit neck warmer in pastel lavender.',
    swatchColor: '#C5B3EE',
    secondaryColor: '#EFE9FB',
  },
  {
    id: 'acc_pearl_necklace',
    name: 'Pearl Star Necklace',
    category: 'accessory',
    rarity: 'Rare',
    price: 115,
    description: 'Lustrous pearl strand with a golden star charm.',
    swatchColor: '#FFF8F2',
    secondaryColor: '#F2C45A',
  },
  {
    id: 'acc_flower_crown',
    name: 'Daisy Meadow Halo',
    category: 'accessory',
    rarity: 'Epic',
    price: 150,
    description: 'Delicate woven daisies and rosebuds worn like a halo.',
    swatchColor: '#FFF8E8',
    secondaryColor: '#F7C948',
  },
  {
    id: 'acc_cheek_hearts',
    name: 'Rosy Heart Stickers',
    category: 'accessory',
    rarity: 'Epic',
    price: 140,
    description: 'Adorable pink heart decals on both cheeks.',
    swatchColor: '#F26C95',
    secondaryColor: '#FFC2D6',
  },

  // Food (Always available consumables)
  {
    id: 'food_strawberry_cake',
    name: 'Strawberry Shortcake',
    category: 'food',
    rarity: 'Common',
    price: 15,
    description: 'Whipped cream slice. +30 Hunger, +12 Happiness.',
    swatchColor: '#F8A9BE',
    secondaryColor: '#FFF5F0',
    consumable: true,
    alwaysAvailable: true,
    statsBoost: { hunger: 30, happiness: 12, energy: 8 },
  },
  {
    id: 'food_matcha_puff',
    name: 'Matcha Cream Puff',
    category: 'food',
    rarity: 'Common',
    price: 18,
    description: 'Crisp choux pastry. +25 Hunger, +15 Energy.',
    swatchColor: '#9FCC9A',
    secondaryColor: '#F5E7CE',
    consumable: true,
    alwaysAvailable: true,
    statsBoost: { hunger: 25, happiness: 10, energy: 15 },
  },
  {
    id: 'food_honey_toast',
    name: 'Warm Honey Brioche',
    category: 'food',
    rarity: 'Uncommon',
    price: 24,
    description: 'Golden butter toast. +35 Hunger, +16 Happiness.',
    swatchColor: '#F4C976',
    secondaryColor: '#FFF2CC',
    consumable: true,
    alwaysAvailable: true,
    statsBoost: { hunger: 35, happiness: 16, energy: 12 },
  },
  {
    id: 'food_starlight_boba',
    name: 'Starlight Boba Tea',
    category: 'food',
    rarity: 'Rare',
    price: 30,
    description: 'Lavender taro milk tea. +20 Hunger, +25 Happiness, +20 Energy.',
    swatchColor: '#CBB6F0',
    secondaryColor: '#FFF8FF',
    consumable: true,
    alwaysAvailable: true,
    statsBoost: { hunger: 20, happiness: 25, energy: 20 },
  },
  {
    id: 'food_macaron_box',
    name: 'Pastel Macaron Box',
    category: 'food',
    rarity: 'Epic',
    price: 45,
    description: 'Full gift box of macarons! Max boosts all mood bars.',
    swatchColor: '#F9B8CE',
    secondaryColor: '#B5E2FA',
    consumable: true,
    alwaysAvailable: true,
    statsBoost: { hunger: 45, happiness: 30, energy: 25, playfulness: 15 },
  },

  // Toys
  {
    id: 'toy_plush_bear',
    name: 'Mini Plush Bear',
    category: 'toy',
    rarity: 'Common',
    price: 55,
    description: 'Tiny cuddly friend your figurine holds beside them.',
    swatchColor: '#E5B28E',
    secondaryColor: '#FFF0E3',
    alwaysAvailable: true,
  },
  {
    id: 'toy_ribbon_wand',
    name: 'Star Ribbon Wand',
    category: 'toy',
    rarity: 'Uncommon',
    price: 85,
    description: 'Pastel star wand that boosts play joy.',
    swatchColor: '#F69DC0',
    secondaryColor: '#F5CE62',
  },
  {
    id: 'toy_vinyl_camera',
    name: 'Pastel Toy Camera',
    category: 'toy',
    rarity: 'Rare',
    price: 130,
    description: 'Cute instant camera for capturing savings milestones.',
    swatchColor: '#9FD4EE',
    secondaryColor: '#FFF6E9',
  },
  {
    id: 'toy_tambourine',
    name: 'Golden Tambourine',
    category: 'toy',
    rarity: 'Epic',
    price: 165,
    description: 'Jingly celebration prop for goal completions.',
    swatchColor: '#F4CA64',
    secondaryColor: '#F497B6',
  },

  // Furniture / Room Decor
  {
    id: 'furn_monstera_pot',
    name: 'Cream Ceramic Plant',
    category: 'furniture',
    rarity: 'Common',
    price: 50,
    description: 'Lush little potted houseplant for a cozy corner.',
    swatchColor: '#86B88D',
    secondaryColor: '#F3E5D8',
    alwaysAvailable: true,
    defaultSlot: 'left',
  },
  {
    id: 'furn_brass_lamp',
    name: 'Mushroom Table Lamp',
    category: 'furniture',
    rarity: 'Uncommon',
    price: 80,
    description: 'Warm glowing pastel dome lamp.',
    swatchColor: '#F7C9B6',
    secondaryColor: '#FFF4DE',
    defaultSlot: 'right',
  },
  {
    id: 'furn_book_stack',
    name: 'Pastel Diary Stack',
    category: 'furniture',
    rarity: 'Uncommon',
    price: 70,
    description: 'Tidy stack of linen-bound dream journals.',
    swatchColor: '#C5B8EA',
    secondaryColor: '#F9D6DE',
    defaultSlot: 'floor',
  },
  {
    id: 'furn_gramophone',
    name: 'Cozy Music Box',
    category: 'furniture',
    rarity: 'Rare',
    price: 135,
    description: 'Miniature wind-up music box for the shelf.',
    swatchColor: '#E5BA73',
    secondaryColor: '#FCEEE3',
    defaultSlot: 'shelf',
  },
  {
    id: 'furn_tulip_vase',
    name: 'Pink Tulip Vase',
    category: 'furniture',
    rarity: 'Rare',
    price: 95,
    description: 'Fresh spring tulips in a matte ceramic pitcher.',
    swatchColor: '#F48FB1',
    secondaryColor: '#A2CF9F',
    defaultSlot: 'right',
  },

  // Character Homes (Backgrounds)
  {
    id: 'room_pastel_nursery',
    name: 'Sunlit Pastel Bedroom',
    category: 'background',
    rarity: 'Common',
    price: 0,
    description: 'Warm blush walls, arched window, and braided cream rug.',
    swatchColor: '#F7D9DF',
    secondaryColor: '#FFF3EC',
    alwaysAvailable: true,
    roomImageUrl: roomPastelNurseryImg,
  },
  {
    id: 'room_cloud_dream',
    name: 'Lavender Cloud Studio',
    category: 'background',
    rarity: 'Rare',
    price: 180,
    description: 'Dreamy twilight sky window with a fluffy cloud rug.',
    swatchColor: '#C6DDF5',
    secondaryColor: '#DCD2F2',
    alwaysAvailable: true,
    roomImageUrl: roomCloudDreamImg,
  },
  {
    id: 'room_sunlit_cafe',
    name: 'Buttercup Pastry Café',
    category: 'background',
    rarity: 'Epic',
    price: 240,
    description: 'Warm sunlit bakery corner with checkerboard tiles.',
    swatchColor: '#F8DF95',
    secondaryColor: '#F7C7AE',
    roomImageUrl: roomSunlitCafeImg,
  },
  {
    id: 'room_blossom_garden',
    name: 'Sakura Conservatory',
    category: 'background',
    rarity: 'Legendary',
    price: 320,
    description: 'Glasshouse conservatory filled with cherry blossoms.',
    swatchColor: '#F6CBD7',
    secondaryColor: '#C5DEC3',
    roomImageUrl: roomBlossomGardenImg,
  },
  {
    id: 'room_strawberry_cottage',
    name: 'Strawberry Tea Cottage',
    category: 'background',
    rarity: 'Rare',
    price: 210,
    description: 'Gingham curtains, warm oak beams, and berry-pink parlor walls.',
    swatchColor: '#F9CFD9',
    secondaryColor: '#FFF5EB',
    roomThemeStyle: 'cottage',
    roomImageUrl: roomStrawberryCottageImg,
  },
  {
    id: 'room_moonlight_loft',
    name: 'Moonlight Stargazer Loft',
    category: 'background',
    rarity: 'Epic',
    price: 270,
    description: 'Cozy lavender attic skylight overlooking a crescent moon.',
    swatchColor: '#B8AEDF',
    secondaryColor: '#ECE8FA',
    roomThemeStyle: 'loft',
    roomImageUrl: roomMoonlightLoftImg,
  },
  {
    id: 'room_ocean_sunroom',
    name: 'Seafoam Bay Sunroom',
    category: 'background',
    rarity: 'Rare',
    price: 200,
    description: 'Breezy coastal windows with soft mint wainscoting.',
    swatchColor: '#BDE3DF',
    secondaryColor: '#F4FBF9',
    roomThemeStyle: 'sunroom',
    roomImageUrl: roomOceanSunroomImg,
  },
  {
    id: 'room_autumn_library',
    name: 'Honeycomb Book Nook',
    category: 'background',
    rarity: 'Legendary',
    price: 310,
    description: 'Warm amber bookshelves and arched reading alcove.',
    swatchColor: '#F2CFA0',
    secondaryColor: '#FFF7EA',
    roomThemeStyle: 'library',
    roomImageUrl: roomAutumnLibraryImg,
  },
  {
    id: 'room_sakura_patio',
    name: 'Blossom Tea Terrace',
    category: 'background',
    rarity: 'Epic',
    price: 250,
    description: 'Pastel pink garden pergola under drifting cherry blossoms.',
    swatchColor: '#FCD5E2',
    secondaryColor: '#FFF1F6',
    roomThemeStyle: 'cottage',
    roomImageUrl: roomSakuraPatioImg,
  },
  {
    id: 'room_peachy_bakery',
    name: 'Peach & Cream Parlor',
    category: 'background',
    rarity: 'Uncommon',
    price: 160,
    description: 'Warm peach-tinted parlor with pastel bay windows and cream trim.',
    swatchColor: '#FAD7C7',
    secondaryColor: '#FFF6EE',
    roomThemeStyle: 'sunroom',
    roomImageUrl: roomPeachyBakeryImg,
  },

  // Special Animations
  {
    id: 'anim_heart_twirl',
    name: 'Joyful Heart Twirl',
    category: 'animation',
    rarity: 'Rare',
    price: 120,
    description: 'Unlocks a celebratory 360° twirl with floating hearts.',
    swatchColor: '#F38EB0',
    secondaryColor: '#FFD9E7',
  },
  {
    id: 'anim_starlight_hop',
    name: 'Starlight Bounce',
    category: 'animation',
    rarity: 'Epic',
    price: 180,
    description: 'Unlocks a triple-bounce sparkle dance.',
    swatchColor: '#F2C45A',
    secondaryColor: '#D6C4F4',
  },
];

export const RARITY_ORDER: Record<string, number> = {
  Common: 1,
  Uncommon: 2,
  Rare: 3,
  Epic: 4,
  Legendary: 5,
  'Limited Edition': 6,
};

export const RARITY_TEXT_STYLES: Record<string, string> = {
  Common: 'text-[#7A6B75]',
  Uncommon: 'text-[#4D8B62]',
  Rare: 'text-[#4677B5]',
  Epic: 'text-[#7C59B0]',
  Legendary: 'text-[#B57B1C]',
  'Limited Edition': 'text-[#C24570]',
};

export interface WeeklyShopRotation {
  figurines: PetSpecies[];
  backgrounds: ShopItem[];
  outfits: ShopItem[];
  accessories: ShopItem[];
}

function pickUniqueRotating<T extends { id: string }>(
  pool: T[],
  count: number,
  weekIndex: number,
  salt: number
): T[] {
  if (pool.length <= count) return [...pool];
  // Deterministic stride coprime-friendly shuffle per weekIndex
  const strideCandidates = [3, 5, 7, 11];
  let stride = 1;
  for (const c of strideCandidates) {
    if (pool.length % c !== 0) {
      stride = c;
      break;
    }
  }
  const offset = (((weekIndex * 5 + salt) % pool.length) + pool.length) % pool.length;
  const picked: T[] = [];
  const seen = new Set<string>();
  let step = 0;
  while (picked.length < count && step < pool.length * 2) {
    const candidate = pool[(offset + step * stride) % pool.length];
    if (!seen.has(candidate.id)) {
      seen.add(candidate.id);
      picked.push(candidate);
    }
    step++;
  }
  return picked;
}

/**
 * Deterministic Weekly Shop Rotation (16 curated items every week):
 * - 4 Figurines (always across 4 DIFFERENT rarities)
 * - 4 Backgrounds
 * - 4 Outfits
 * - 4 Accessories (wearables, headwear, and holdable props)
 * Identical for every user worldwide for the entire UTC ISO week.
 */
export function getWeeklyShopRotation(weekIndex: number): WeeklyShopRotation {
  const rarityCombos: ReadonlyArray<ReadonlyArray<PetSpecies['rarity']>> = [
    ['Common', 'Rare', 'Epic', 'Legendary'],
    ['Uncommon', 'Rare', 'Epic', 'Limited Edition'],
    ['Common', 'Uncommon', 'Epic', 'Legendary'],
    ['Common', 'Uncommon', 'Rare', 'Limited Edition'],
    ['Uncommon', 'Epic', 'Legendary', 'Limited Edition'],
    ['Common', 'Rare', 'Legendary', 'Limited Edition'],
  ];
  const combo = rarityCombos[((weekIndex % rarityCombos.length) + rarityCombos.length) % rarityCombos.length];

  const figurines: PetSpecies[] = combo
    .map((rarity, idx) => {
      const bucket = PET_SPECIES.filter((p) => p.rarity === rarity);
      if (bucket.length === 0) return undefined;
      const pickIdx = (((weekIndex + idx * 3) % bucket.length) + bucket.length) % bucket.length;
      return bucket[pickIdx];
    })
    .filter((p): p is PetSpecies => Boolean(p));

  const backgroundsPool = SHOP_ITEMS.filter((i) => i.category === 'background' && i.price > 0);
  const outfitsPool = SHOP_ITEMS.filter((i) => i.category === 'clothing' && i.price > 0);
  const accessoriesPool = SHOP_ITEMS.filter(
    (i) => (i.category === 'accessory' || i.category === 'hat' || i.category === 'toy') && i.price > 0
  );

  return {
    figurines,
    backgrounds: pickUniqueRotating(backgroundsPool, 4, weekIndex, 1),
    outfits: pickUniqueRotating(outfitsPool, 4, weekIndex, 3),
    accessories: pickUniqueRotating(accessoriesPool, 4, weekIndex, 7),
  };
}

export function getSpeciesById(speciesId: string): PetSpecies {
  return PET_SPECIES.find((p) => p.id === speciesId) ?? PET_SPECIES[0];
}

export function getShopItemById(itemId: string): ShopItem | undefined {
  return SHOP_ITEMS.find((item) => item.id === itemId);
}
