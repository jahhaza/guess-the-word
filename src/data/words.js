/**
 * Word dataset for the Word Guess game.
 *
 * Total: 99 English words with clues.
 *
 * Each entry has:
 * - word:  The word to be guessed (string, lowercase)
 * - clue:  Hint / definition for that word (string)
 *
 * Words are grouped by length (4-7 letters) for readability.
 * At runtime, BFS graph grouping is done AUTOMATICALLY
 * based on actual word.length.
 *
 * WORD CATEGORIES:
 * - Everyday objects (book, desk, door, lamp, radio, ...)
 * - Human body (eyes, legs, mouth, hands, nose, ...)
 * - Animals (elephant, bird, cat, tiger, ...)
 * - Food & drinks (bread, rice, eggs, milk, banana, orange, ...)
 * - Nature (mountain, ocean, forest, river, cloud, rain, rainbow, ...)
 * - Occupations (teacher, doctor, police, pilot, farmer, ...)
 * - Activities (drink, eat, sleep, sit, jump, sing, ...)
 * - Colors & properties (black, white, large, small, right, wrong, ...)
 * - Places (school, market, beach, field, garden, lake, island, ...)
 */

const words = [
  // ── 4-letter words ──
  { word: "book", clue: "Collection of pages with text or pictures bound together" },
  { word: "desk", clue: "Flat furniture with legs for placing items or working" },
  { word: "legs", clue: "Body parts used for walking and supporting the body" },
  { word: "eyes", clue: "Body organs used for seeing" },
  { word: "coat", clue: "Clothing worn over other clothes for warmth" },
  { word: "door", clue: "Movable barrier for entering or exiting a room" },
  { word: "gold", clue: "Shiny yellow precious metal, very valuable" },
  { word: "read", clue: "Activity of understanding written text in books or screens" },
  { word: "walk", clue: "Movement by putting one foot in front of the other" },
  { word: "talk", clue: "Activity of speaking words to communicate" },
  { word: "milk", clue: "White nutritious liquid from cows or soybeans" },
  { word: "rain", clue: "Water drops falling from the sky, makes things wet" },
  { word: "wind", clue: "Moving air that feels cool or strong" },
  { word: "tree", clue: "Large plant with a trunk, branches, and leaves" },
  { word: "fish", clue: "Aquatic animal with fins and scales" },
  { word: "bird", clue: "Feathered animal with wings that can fly" },

  // ── 5-letter words ──
  { word: "mouth", clue: "Body organ used for speaking and eating" },
  { word: "house", clue: "Building where people live" },
  { word: "world", clue: "Planet Earth and everything on it" },
  { word: "earth", clue: "The ground surface where humans stand and grow crops" },
  { word: "black", clue: "Darkest color, opposite of white" },
  { word: "white", clue: "Bright color like cotton or snow" },
  { word: "large", clue: "Size above average, opposite of small" },
  { word: "small", clue: "Size below average, opposite of large" },
  { word: "wrong", clue: "Not correct or not according to rules" },
  { word: "right", clue: "Correct or according to rules" },
  { word: "class", clue: "Room in school where students learn" },
  { word: "price", clue: "Value of goods expressed in money" },
  { word: "color", clue: "Visual impression from light reflection, like red or blue" },
  { word: "roads", clue: "Paths for vehicle or pedestrian traffic" },
  { word: "drink", clue: "Activity of taking liquid into the mouth" },
  { word: "sleep", clue: "Unconscious rest condition, usually at night" },
  { word: "ocean", clue: "Large body of salt water, smaller than a sea" },
  { word: "cloud", clue: "White collection of water vapor in the sky" },
  { word: "stone", clue: "Hard object made of minerals, found on ground and mountains" },
  { word: "money", clue: "Legal payment tool, can be paper or metal" },
  { word: "laugh", clue: "Sound made when feeling funny or happy" },
  { word: "chair", clue: "Four-legged seat with a backrest" },
  { word: "table", clue: "Flat furniture for placing items or eating" },
  { word: "water", clue: "Clear liquid essential for life" },
  { word: "bread", clue: "Food made from wheat flour that is baked" },
  { word: "apple", clue: "Round red or green fruit, crispy and sweet" },
  { word: "music", clue: "Art of arranging sounds in harmony and rhythm" },
  { word: "dance", clue: "Movement of body following rhythm or music" },
  { word: "write", clue: "Activity of forming letters and words on paper with pen" },
  { word: "plant", clue: "Living organism that grows in soil, like flowers or trees" },
  { word: "field", clue: "Open land area for farming or sports" },
  { word: "beach", clue: "Sandy edge of the ocean, water tourism spot" },
  { word: "river", clue: "Large flow of fresh water from upstream to downstream" },
  { word: "light", clue: "Brightness that allows us to see things" },
  { word: "sound", clue: "Vibration that can be heard by ears" },
  { word: "happy", clue: "Feeling of joy and contentment" },
  { word: "smile", clue: "Facial expression of happiness with raised lip corners" },
  { word: "heart", clue: "Organ that pumps blood throughout the body" },
  { word: "brain", clue: "Organ in the head used for thinking" },
  { word: "hands", clue: "Body parts from shoulder to fingertips" },
  { word: "paper", clue: "Thin material made from wood pulp for writing" },
  { word: "glass", clue: "Transparent material, commonly used in windows" },
  { word: "metal", clue: "Hard shiny material like iron or copper" },
  { word: "radio", clue: "Electronic device that receives voice and music broadcasts" },
  { word: "phone", clue: "Device for communicating with people at a distance" },
  { word: "watch", clue: "Small device worn on wrist to tell time" },
  { word: "clock", clue: "Device that shows the time, usually on a wall" },
  { word: "knife", clue: "Sharp tool with a blade for cutting" },
  { word: "spoon", clue: "Utensil with a bowl-shaped end for eating" },

  // ── 6-letter words ──
  { word: "finger", clue: "One of five digits at the end of each hand" },
  { word: "school", clue: "Place where students and teachers gather to learn" },
  { word: "market", clue: "Place for buying and selling daily necessities" },
  { word: "doctor", clue: "Professional who examines and treats sick people" },
  { word: "police", clue: "Officer who maintains security and public order" },
  { word: "farmer", clue: "Person who grows crops in fields or farms" },
  { word: "window", clue: "Glass opening in a wall to see outside and let light in" },
  { word: "garden", clue: "Land planted with vegetables, fruits, or flowers" },
  { word: "forest", clue: "Large area full of trees, home to wild animals" },
  { word: "island", clue: "Land surrounded by water in the ocean" },
  { word: "bridge", clue: "Structure built over water or roads for crossing" },
  { word: "castle", clue: "Large fortified building, often home to royalty" },
  { word: "church", clue: "Building for Christian worship and prayer" },
  { word: "temple", clue: "Building for religious worship and ceremonies" },
  { word: "palace", clue: "Large magnificent building where royalty lives" },
  { word: "street", clue: "Public road in a city or town with buildings" },
  { word: "square", clue: "Open public space in a city, often with monuments" },
  { word: "circle", clue: "Round shape with all points equidistant from center" },
  { word: "winter", clue: "Coldest season of the year with snow" },
  { word: "spring", clue: "Season when flowers bloom and weather warms" },
  { word: "summer", clue: "Hottest season of the year with long days" },
  { word: "autumn", clue: "Season when leaves fall and weather cools" },
  { word: "flower", clue: "Colorful part of a plant that blooms" },
  { word: "orange", clue: "Round citrus fruit with sour fresh taste, vitamin C source" },
  { word: "banana", clue: "Long yellow nutritious fruit, monkey's favorite food" },

  // ── 7-letter words ──
  { word: "teacher", clue: "Person who teaches students in school" },
  { word: "student", clue: "Person who learns in school or university" },
  { word: "kitchen", clue: "Room in house where food is prepared and cooked" },
  { word: "bedroom", clue: "Room in house where people sleep" },
  { word: "rainbow", clue: "Colorful arc in the sky after rain" },
  { word: "morning", clue: "Early part of the day after sunrise" },
  { word: "evening", clue: "Late part of the day before night" },
  { word: "picture", clue: "Visual representation of objects, can be painting or photo" },
  { word: "brother", clue: "Male sibling in the same family" },

  // ── 8-letter words ──
  { word: "computer", clue: "Electronic machine for processing data and accessing internet" },
  { word: "elephant", clue: "Largest land animal with long trunk and wide ears" },
  { word: "mountain", clue: "Very high hill, peak can be snow-covered" },
  { word: "airplane", clue: "Flying vehicle with wings that carries passengers in the air" },
  { word: "hospital", clue: "Building where sick people are treated by doctors" },
  { word: "birthday", clue: "Anniversary of the day someone was born" },
];

export default words;
