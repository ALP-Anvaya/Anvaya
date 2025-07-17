// Dyslexia Quiz Questions - Word Building with Jumbled Letters
export const dyslexiaQuestions = [
  // Easy Level (Ages 1-3)
  { id: 1, word: "CAT", hint: "A furry pet that says meow", emoji: "🐱", difficulty: "Easy" },
  { id: 2, word: "DOG", hint: "A loyal pet that barks", emoji: "🐶", difficulty: "Easy" },
  { id: 3, word: "SUN", hint: "Bright light in the sky", emoji: "☀️", difficulty: "Easy" },
  { id: 4, word: "BAL", hint: "Round toy you can throw", emoji: "⚽", difficulty: "Easy" },
  { id: 5, word: "CAR", hint: "Vehicle with four wheels", emoji: "🚗", difficulty: "Easy" },
  { id: 6, word: "EGG", hint: "White oval that chickens lay", emoji: "🥚", difficulty: "Easy" },
  { id: 7, word: "HAT", hint: "You wear this on your head", emoji: "👒", difficulty: "Easy" },
  { id: 8, word: "BED", hint: "Where you sleep at night", emoji: "🛏️", difficulty: "Easy" },
  { id: 9, word: "CUP", hint: "You drink from this", emoji: "☕", difficulty: "Easy" },
  { id: 10, word: "BAG", hint: "You carry things in this", emoji: "🎒", difficulty: "Easy" },

  // Medium Level (Ages 4-5)
  { id: 11, word: "FISH", hint: "Swims in water", emoji: "🐟", difficulty: "Medium" },
  { id: 12, word: "BOOK", hint: "Has pages to read", emoji: "📚", difficulty: "Medium" },
  { id: 13, word: "TREE", hint: "Tall plant with leaves", emoji: "🌳", difficulty: "Medium" },
  { id: 14, word: "CAKE", hint: "Sweet treat for birthdays", emoji: "🎂", difficulty: "Medium" },
  { id: 15, word: "BIRD", hint: "Animal that can fly", emoji: "🐦", difficulty: "Medium" },
  { id: 16, word: "SHOE", hint: "You wear this on your foot", emoji: "👟", difficulty: "Medium" },
  { id: 17, word: "MOON", hint: "Shines at night", emoji: "🌙", difficulty: "Medium" },
  { id: 18, word: "STAR", hint: "Twinkles in the sky", emoji: "⭐", difficulty: "Medium" },
  { id: 19, word: "BALL", hint: "Round toy you can bounce", emoji: "🏀", difficulty: "Medium" },
  { id: 20, word: "DUCK", hint: "Yellow bird that swims", emoji: "🦆", difficulty: "Medium" },

  // Hard Level (Ages 6-7)
  { id: 21, word: "HOUSE", hint: "Place where families live", emoji: "🏠", difficulty: "Hard" },
  { id: 22, word: "APPLE", hint: "Red or green fruit", emoji: "🍎", difficulty: "Hard" },
  { id: 23, word: "SMILE", hint: "Happy expression on your face", emoji: "😊", difficulty: "Hard" },
  { id: 24, word: "WATER", hint: "Clear liquid you drink", emoji: "💧", difficulty: "Hard" },
  { id: 25, word: "BREAD", hint: "Food made from flour", emoji: "🍞", difficulty: "Hard" },
  { id: 26, word: "CHAIR", hint: "Furniture you sit on", emoji: "🪑", difficulty: "Hard" },
  { id: 27, word: "MUSIC", hint: "Sounds that make songs", emoji: "🎵", difficulty: "Hard" },
  { id: 28, word: "HAPPY", hint: "Feeling joyful and glad", emoji: "😄", difficulty: "Hard" },
  { id: 29, word: "TRAIN", hint: "Long vehicle on tracks", emoji: "🚂", difficulty: "Hard" },
  { id: 30, word: "PLANE", hint: "Flies high in the sky", emoji: "✈️", difficulty: "Hard" }
];

// ADHD Quiz Questions - Audio-based with Sound Recognition
export const adhdQuestions = [
  // Easy Level (Ages 1-3)
  { 
    id: 1, 
    instruction: "What animal makes this sound?", 
    soundDescription: "Meow meow", 
    options: [
      { emoji: "🐱", text: "Cat" },
      { emoji: "🐶", text: "Dog" },
      { emoji: "🐄", text: "Cow" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 2, 
    instruction: "What animal makes this sound?", 
    soundDescription: "Woof woof", 
    options: [
      { emoji: "🐱", text: "Cat" },
      { emoji: "🐶", text: "Dog" },
      { emoji: "🐸", text: "Frog" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 3, 
    instruction: "What sound does a car make?", 
    soundDescription: "Beep beep", 
    options: [
      { emoji: "🚗", text: "Beep beep" },
      { emoji: "🎵", text: "La la la" },
      { emoji: "💧", text: "Splash" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 4, 
    instruction: "What makes this sound?", 
    soundDescription: "Tick tock", 
    options: [
      { emoji: "⏰", text: "Clock" },
      { emoji: "🔔", text: "Bell" },
      { emoji: "📱", text: "Phone" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 5, 
    instruction: "What animal says this?", 
    soundDescription: "Moo moo", 
    options: [
      { emoji: "🐷", text: "Pig" },
      { emoji: "🐄", text: "Cow" },
      { emoji: "🐑", text: "Sheep" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 6, 
    instruction: "What makes this happy sound?", 
    soundDescription: "Clap clap", 
    options: [
      { emoji: "👏", text: "Clapping" },
      { emoji: "🥁", text: "Drum" },
      { emoji: "🎹", text: "Piano" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 7, 
    instruction: "What sound does water make?", 
    soundDescription: "Splash splash", 
    options: [
      { emoji: "🔥", text: "Crackle" },
      { emoji: "💧", text: "Splash" },
      { emoji: "💨", text: "Whoosh" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 8, 
    instruction: "What bird makes this sound?", 
    soundDescription: "Tweet tweet", 
    options: [
      { emoji: "🦆", text: "Duck" },
      { emoji: "🐓", text: "Rooster" },
      { emoji: "🐦", text: "Bird" }
    ], 
    correctAnswer: 2, 
    difficulty: "Easy" 
  },
  { 
    id: 9, 
    instruction: "What makes this ringing sound?", 
    soundDescription: "Ring ring", 
    options: [
      { emoji: "🔔", text: "Bell" },
      { emoji: "📻", text: "Radio" },
      { emoji: "🎺", text: "Trumpet" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 10, 
    instruction: "What makes this buzzing sound?", 
    soundDescription: "Buzz buzz", 
    options: [
      { emoji: "🐛", text: "Bug" },
      { emoji: "🐝", text: "Bee" },
      { emoji: "🦋", text: "Butterfly" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },

  // Medium Level (Ages 4-5)
  { 
    id: 11, 
    instruction: "What instrument makes this sound?", 
    soundDescription: "Ding ding", 
    options: [
      { emoji: "🎹", text: "Piano" },
      { emoji: "🔔", text: "Triangle" },
      { emoji: "🎸", text: "Guitar" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 12, 
    instruction: "What weather makes this sound?", 
    soundDescription: "Boom boom", 
    options: [
      { emoji: "☀️", text: "Sunny" },
      { emoji: "⛈️", text: "Thunder" },
      { emoji: "🌈", text: "Rainbow" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 13, 
    instruction: "What vehicle makes this sound?", 
    soundDescription: "Choo choo", 
    options: [
      { emoji: "🚂", text: "Train" },
      { emoji: "🚁", text: "Helicopter" },
      { emoji: "🚢", text: "Boat" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 14, 
    instruction: "What makes this cooking sound?", 
    soundDescription: "Sizzle sizzle", 
    options: [
      { emoji: "🍳", text: "Frying pan" },
      { emoji: "🥤", text: "Drink" },
      { emoji: "🍞", text: "Bread" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 15, 
    instruction: "What makes this wind sound?", 
    soundDescription: "Whoosh whoosh", 
    options: [
      { emoji: "🌪️", text: "Tornado" },
      { emoji: "💨", text: "Wind" },
      { emoji: "🌊", text: "Wave" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 16, 
    instruction: "What makes this door sound?", 
    soundDescription: "Creak creak", 
    options: [
      { emoji: "🚪", text: "Door opening" },
      { emoji: "🪑", text: "Chair" },
      { emoji: "📦", text: "Box" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 17, 
    instruction: "What makes this baby sound?", 
    soundDescription: "Giggle giggle", 
    options: [
      { emoji: "😢", text: "Crying" },
      { emoji: "😊", text: "Laughing" },
      { emoji: "😴", text: "Sleeping" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 18, 
    instruction: "What makes this eating sound?", 
    soundDescription: "Crunch crunch", 
    options: [
      { emoji: "🥕", text: "Carrot" },
      { emoji: "🍯", text: "Honey" },
      { emoji: "🥛", text: "Milk" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 19, 
    instruction: "What makes this night sound?", 
    soundDescription: "Hoot hoot", 
    options: [
      { emoji: "🌙", text: "Moon" },
      { emoji: "🦉", text: "Owl" },
      { emoji: "⭐", text: "Star" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 20, 
    instruction: "What makes this popping sound?", 
    soundDescription: "Pop pop", 
    options: [
      { emoji: "🎈", text: "Balloon" },
      { emoji: "🍿", text: "Popcorn" },
      { emoji: "🎆", text: "Fireworks" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },

  // Hard Level (Ages 6-7)
  { 
    id: 21, 
    instruction: "What emergency vehicle makes this sound?", 
    soundDescription: "Wee-ooo wee-ooo", 
    options: [
      { emoji: "🚑", text: "Ambulance" },
      { emoji: "🚛", text: "Truck" },
      { emoji: "🚌", text: "Bus" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 22, 
    instruction: "What kitchen appliance makes this sound?", 
    soundDescription: "Ding! Food ready", 
    options: [
      { emoji: "🔥", text: "Stove" },
      { emoji: "🍽️", text: "Microwave" },
      { emoji: "❄️", text: "Refrigerator" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 23, 
    instruction: "What tool makes this building sound?", 
    soundDescription: "Bang bang bang", 
    options: [
      { emoji: "🔨", text: "Hammer" },
      { emoji: "✂️", text: "Scissors" },
      { emoji: "🖊️", text: "Pen" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 24, 
    instruction: "What cleaning tool makes this sound?", 
    soundDescription: "Vroom vroom (suction)", 
    options: [
      { emoji: "🧹", text: "Broom" },
      { emoji: "🧽", text: "Sponge" },
      { emoji: "🔌", text: "Vacuum" }
    ], 
    correctAnswer: 2, 
    difficulty: "Hard" 
  },
  { 
    id: 25, 
    instruction: "What communication device makes this sound?", 
    soundDescription: "Ring ring ring", 
    options: [
      { emoji: "📱", text: "Phone" },
      { emoji: "📺", text: "TV" },
      { emoji: "📻", text: "Radio" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 26, 
    instruction: "What makes this celebration sound?", 
    soundDescription: "Hooray! Clap clap!", 
    options: [
      { emoji: "🎉", text: "Party" },
      { emoji: "📚", text: "Reading" },
      { emoji: "🛏️", text: "Sleeping" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 27, 
    instruction: "What makes this morning sound?", 
    soundDescription: "Cock-a-doodle-doo", 
    options: [
      { emoji: "🐓", text: "Rooster" },
      { emoji: "🐈", text: "Cat" },
      { emoji: "🐇", text: "Rabbit" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 28, 
    instruction: "What makes this writing sound?", 
    soundDescription: "Scribble scribble", 
    options: [
      { emoji: "✏️", text: "Pencil" },
      { emoji: "🎨", text: "Paint" },
      { emoji: "📐", text: "Ruler" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 29, 
    instruction: "What makes this flying sound?", 
    soundDescription: "Zoom whoosh", 
    options: [
      { emoji: "🚁", text: "Helicopter" },
      { emoji: "✈️", text: "Airplane" },
      { emoji: "🚀", text: "Rocket" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 30, 
    instruction: "What makes this musical sound?", 
    soundDescription: "Strum strum", 
    options: [
      { emoji: "🎹", text: "Piano" },
      { emoji: "🎸", text: "Guitar" },
      { emoji: "🥁", text: "Drums" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  }
];

// Visual Quiz Questions - Image-based Recognition
export const visualQuestions = [
  // Easy Level (Ages 1-3)
  { 
    id: 1, 
    question: "What color is this apple?", 
    mainImage: "🍎", 
    options: [
      { emoji: "🔴", text: "Red" },
      { emoji: "🟦", text: "Blue" },
      { emoji: "🟡", text: "Yellow" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 2, 
    question: "How many fingers am I showing?", 
    mainImage: "✋", 
    options: [
      { emoji: "3️⃣", text: "Three" },
      { emoji: "4️⃣", text: "Four" },
      { emoji: "5️⃣", text: "Five" }
    ], 
    correctAnswer: 2, 
    difficulty: "Easy" 
  },
  { 
    id: 3, 
    question: "What shape is this?", 
    mainImage: "⭐", 
    options: [
      { emoji: "🔵", text: "Circle" },
      { emoji: "⭐", text: "Star" },
      { emoji: "⬛", text: "Square" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 4, 
    question: "What do you see?", 
    mainImage: "🌞", 
    options: [
      { emoji: "🌙", text: "Moon" },
      { emoji: "☀️", text: "Sun" },
      { emoji: "⭐", text: "Star" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 5, 
    question: "What animal is this?", 
    mainImage: "🐶", 
    options: [
      { emoji: "🐱", text: "Cat" },
      { emoji: "🐶", text: "Dog" },
      { emoji: "🐰", text: "Rabbit" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 6, 
    question: "What do we use to eat?", 
    mainImage: "🥄", 
    options: [
      { emoji: "🥄", text: "Spoon" },
      { emoji: "✏️", text: "Pencil" },
      { emoji: "🧸", text: "Toy" }
    ], 
    correctAnswer: 0, 
    difficulty: "Easy" 
  },
  { 
    id: 7, 
    question: "Where do we sleep?", 
    mainImage: "🛏️", 
    options: [
      { emoji: "🪑", text: "Chair" },
      { emoji: "🛏️", text: "Bed" },
      { emoji: "🚗", text: "Car" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 8, 
    question: "What do we wear on our feet?", 
    mainImage: "👟", 
    options: [
      { emoji: "👒", text: "Hat" },
      { emoji: "👟", text: "Shoes" },
      { emoji: "🧤", text: "Gloves" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 9, 
    question: "What flies in the sky?", 
    mainImage: "🐦", 
    options: [
      { emoji: "🐟", text: "Fish" },
      { emoji: "🐦", text: "Bird" },
      { emoji: "🐛", text: "Bug" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },
  { 
    id: 10, 
    question: "What do we drink?", 
    mainImage: "🥛", 
    options: [
      { emoji: "🍎", text: "Apple" },
      { emoji: "🥛", text: "Milk" },
      { emoji: "🍞", text: "Bread" }
    ], 
    correctAnswer: 1, 
    difficulty: "Easy" 
  },

  // Medium Level (Ages 4-5)
  { 
    id: 11, 
    question: "What season do you see?", 
    mainImage: "🌸", 
    options: [
      { emoji: "🌸", text: "Spring" },
      { emoji: "☀️", text: "Summer" },
      { emoji: "❄️", text: "Winter" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 12, 
    question: "What vehicle goes on water?", 
    mainImage: "⛵", 
    options: [
      { emoji: "🚗", text: "Car" },
      { emoji: "✈️", text: "Plane" },
      { emoji: "⛵", text: "Boat" }
    ], 
    correctAnswer: 2, 
    difficulty: "Medium" 
  },
  { 
    id: 13, 
    question: "What do bees make?", 
    mainImage: "🍯", 
    options: [
      { emoji: "🥛", text: "Milk" },
      { emoji: "🍯", text: "Honey" },
      { emoji: "🧀", text: "Cheese" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 14, 
    question: "What grows on trees?", 
    mainImage: "🍊", 
    options: [
      { emoji: "🍊", text: "Orange" },
      { emoji: "🥕", text: "Carrot" },
      { emoji: "🧅", text: "Onion" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 15, 
    question: "What do we use to see better?", 
    mainImage: "👓", 
    options: [
      { emoji: "👂", text: "Ears" },
      { emoji: "👓", text: "Glasses" },
      { emoji: "👃", text: "Nose" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 16, 
    question: "What makes music?", 
    mainImage: "🎸", 
    options: [
      { emoji: "📚", text: "Book" },
      { emoji: "🎸", text: "Guitar" },
      { emoji: "🍕", text: "Pizza" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 17, 
    question: "What do we use to clean our teeth?", 
    mainImage: "🪥", 
    options: [
      { emoji: "🪥", text: "Toothbrush" },
      { emoji: "🧽", text: "Sponge" },
      { emoji: "🧹", text: "Broom" }
    ], 
    correctAnswer: 0, 
    difficulty: "Medium" 
  },
  { 
    id: 18, 
    question: "Where do we go to learn?", 
    mainImage: "🏫", 
    options: [
      { emoji: "🏪", text: "Store" },
      { emoji: "🏫", text: "School" },
      { emoji: "🏥", text: "Hospital" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },
  { 
    id: 19, 
    question: "What do we use when it rains?", 
    mainImage: "☂️", 
    options: [
      { emoji: "👒", text: "Hat" },
      { emoji: "🧤", text: "Gloves" },
      { emoji: "☂️", text: "Umbrella" }
    ], 
    correctAnswer: 2, 
    difficulty: "Medium" 
  },
  { 
    id: 20, 
    question: "What do caterpillars become?", 
    mainImage: "🦋", 
    options: [
      { emoji: "🐛", text: "Worm" },
      { emoji: "🦋", text: "Butterfly" },
      { emoji: "🐝", text: "Bee" }
    ], 
    correctAnswer: 1, 
    difficulty: "Medium" 
  },

  // Hard Level (Ages 6-7)
  { 
    id: 21, 
    question: "What helps plants grow?", 
    mainImage: "💧", 
    options: [
      { emoji: "🍭", text: "Candy" },
      { emoji: "💧", text: "Water" },
      { emoji: "📱", text: "Phone" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 22, 
    question: "What do we use to tell time?", 
    mainImage: "⏰", 
    options: [
      { emoji: "⏰", text: "Clock" },
      { emoji: "📏", text: "Ruler" },
      { emoji: "🔍", text: "Magnifier" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 23, 
    question: "What do doctors use to listen to your heart?", 
    mainImage: "🩺", 
    options: [
      { emoji: "🔬", text: "Microscope" },
      { emoji: "🩺", text: "Stethoscope" },
      { emoji: "💊", text: "Medicine" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 24, 
    question: "What do we use to communicate far away?", 
    mainImage: "📱", 
    options: [
      { emoji: "📱", text: "Phone" },
      { emoji: "📝", text: "Paper" },
      { emoji: "🎨", text: "Paint" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 25, 
    question: "What do firefighters use to put out fires?", 
    mainImage: "💧", 
    options: [
      { emoji: "🔥", text: "More fire" },
      { emoji: "💧", text: "Water" },
      { emoji: "🌪️", text: "Wind" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 26, 
    question: "What do we use to cut paper?", 
    mainImage: "✂️", 
    options: [
      { emoji: "✂️", text: "Scissors" },
      { emoji: "🔨", text: "Hammer" },
      { emoji: "🥄", text: "Spoon" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 27, 
    question: "What do we use to see stars better?", 
    mainImage: "🔭", 
    options: [
      { emoji: "🔍", text: "Magnifier" },
      { emoji: "🔭", text: "Telescope" },
      { emoji: "👓", text: "Glasses" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 28, 
    question: "What do we use to measure things?", 
    mainImage: "📏", 
    options: [
      { emoji: "📏", text: "Ruler" },
      { emoji: "✏️", text: "Pencil" },
      { emoji: "📚", text: "Book" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  },
  { 
    id: 29, 
    question: "What do we save money in?", 
    mainImage: "🏦", 
    options: [
      { emoji: "🏪", text: "Store" },
      { emoji: "🏦", text: "Bank" },
      { emoji: "🏠", text: "House" }
    ], 
    correctAnswer: 1, 
    difficulty: "Hard" 
  },
  { 
    id: 30, 
    question: "What do scientists use to see tiny things?", 
    mainImage: "🔬", 
    options: [
      { emoji: "🔬", text: "Microscope" },
      { emoji: "🔭", text: "Telescope" },
      { emoji: "📱", text: "Phone" }
    ], 
    correctAnswer: 0, 
    difficulty: "Hard" 
  }
];