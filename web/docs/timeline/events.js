/* The one list that both the map and the timeline read. Made by build_events.py; pictures are in pictures.js.
   Places: ll = [longitude, latitude]; about = the spot is only roughly known; side = where the name sits beside the dot;
   town = its spot on the Anandpur close-up; of = the place it belongs to on every other map. */
const PLACES = {
  "anandpur": {"name": "Anandpur", "gu": "ਅਨੰਦਪੁਰ", "ll": [76.503, 31.239], "side": {"near": "e", "hills": "w", "punjab": "e", "east": "n", "india": "e"}},
  "nirmohgarh": {"name": "Nirmohgarh", "gu": "ਨਿਰਮੋਹਗੜ੍ਹ", "ll": [76.545, 31.2], "about": true, "side": "e"},
  "basali": {"name": "Basali", "gu": "ਬਸਾਲੀ", "ll": [76.42, 31.195], "about": true, "side": "w"},
  "sarsa": {"name": "River Sarsa", "gu": "ਸਰਸਾ", "ll": [76.6, 31.095], "about": true, "side": "e"},
  "kotla": {"name": "Kotla Nihang", "ll": [76.54, 30.948], "side": "e", "minor": true},
  "chamkaur": {"name": "Chamkaur", "gu": "ਚਮਕੌਰ", "ll": [76.425, 30.89], "side": {"near": "sw", "punjab": "e"}},
  "kheri": {"name": "Kheri", "ll": [76.48, 30.835], "about": true, "side": "e", "minor": true, "tight": true},
  "morinda": {"name": "Morinda", "ll": [76.499, 30.79], "side": "e", "minor": true},
  "sirhind": {"name": "Sirhind", "gu": "ਸਰਹਿੰਦ", "ll": [76.384, 30.643], "side": "e"},
  "machhiwara": {"name": "Machhiwara", "gu": "ਮਾਛੀਵਾੜਾ", "ll": [76.2, 30.915], "side": "n"},
  "jattpura": {"name": "Jattpura", "gu": "ਜੱਟਪੁਰਾ", "ll": [75.5, 30.62], "about": true, "side": "se"},
  "dina": {"name": "Dina", "gu": "ਦੀਨਾ", "ll": [75.27, 30.5], "about": true, "side": "s"},
  "kotkapura": {"name": "Kot Kapura", "gu": "ਕੋਟ ਕਪੂਰਾ", "ll": [74.826, 30.581], "side": "n"},
  "muktsar": {"name": "Muktsar", "gu": "ਮੁਕਤਸਰ", "ll": [74.517, 30.474], "side": "w"},
  "chhatiana": {"name": "Chhatiana", "gu": "ਛੱਤਿਆਣਾ", "ll": [74.65, 30.3], "about": true, "side": "w"},
  "talwandi": {"name": "Talwandi Sabo", "gu": "ਤਲਵੰਡੀ ਸਾਬੋ", "ll": [75.082, 29.984], "side": "e"},
  "nohar": {"name": "Nohar", "ll": [74.771, 29.183], "side": "w", "minor": true},
  "naraina": {"name": "Naraina", "gu": "ਨਰਾਇਣਾ", "ll": [75.206, 26.791], "side": "w"},
  "baghaur": {"name": "Baghaur", "ll": [74.37, 25.35], "about": true, "side": "w"},
  "delhi": {"name": "Delhi", "ll": [77.231, 28.652], "side": "e", "gu": "ਦਿੱਲੀ", "ctx": ["east", "india"]},
  "agra": {"name": "Agra", "gu": "ਆਗਰਾ", "ll": [78.017, 27.183], "side": "e", "about": true},
  "chittor": {"name": "Chittor", "ll": [74.63, 24.88], "side": "se"},
  "burhanpur": {"name": "Burhanpur", "ll": [76.23, 21.31], "side": "w"},
  "nanded": {"name": "Nanded", "gu": "ਨਾਂਦੇੜ", "ll": [77.315, 19.16], "side": "e"},
  "kesgarh": {"name": "Kesgarh", "gu": "ਕੇਸਗੜ੍ਹ", "of": "anandpur", "town": [233, 346], "side": "e", "ctx": ["town", "core"]},
  "anandgarh": {"name": "Anandgarh", "gu": "ਅਨੰਦਗੜ੍ਹ", "of": "anandpur", "town": [246, 431], "side": "e", "ctx": ["town", "core"]},
  "lohgarh": {"name": "Lohgarh", "gu": "ਲੋਹਗੜ੍ਹ", "of": "anandpur", "town": [118, 378], "side": "w", "ctx": ["town", "core"]},
  "holgarh": {"name": "Holgarh", "gu": "ਹੋਲਗੜ੍ਹ", "of": "anandpur", "town": [102, 199], "side": "w", "ctx": ["town", "core"]},
  "fatehgarh": {"name": "Fatehgarh", "gu": "ਫਤਿਹਗੜ੍ਹ", "of": "anandpur", "town": [260, 135], "side": "n", "ctx": ["town", "core"]},
  "sisganj": {"name": "Sis Ganj", "gu": "ਸੀਸ ਗੰਜ", "of": "anandpur", "town": [270, 247], "side": "e", "ctx": ["town", "core"]},
  "mahal": {"name": "Guru ke Mahal", "gu": "ਗੁਰੂ ਕੇ ਮਹਲ", "of": "anandpur", "town": [206, 246], "side": "ne", "ctx": ["town", "core"]},
  "damdama": {"name": "Damdama", "gu": "ਦਮਦਮਾ", "of": "anandpur", "town": [197, 244], "side": "nw", "ctx": ["town", "core"]},
  "manji": {"name": "Manji Sahib", "gu": "ਮੰਜੀ ਸਾਹਿਬ", "of": "anandpur", "town": [196.6, 251.4], "side": "w", "ctx": ["town", "core"]},
  "jito": {"name": "Dehra Mata Jito Ji", "of": "anandpur", "town": [41, 178], "side": "n", "ctx": ["town", "core"]},
  "satbank": {"name": "Bank of the Satluj", "gu": "ਸਤਲੁਜ ਦਾ ਕੰਢਾ", "of": "anandpur", "town": [-12, 354], "side": "ne", "about": true, "own": true},
  "patna": {"name": "Patna", "gu": "ਪਟਨਾ", "ll": [85.23, 25.596], "side": "n"},
  "prayag": {"name": "Prayag", "ll": [81.88, 25.43], "side": "s", "minor": true},
  "kashi": {"name": "Kashi", "ll": [83.01, 25.31], "side": "s", "minor": true},
  "ayodhya": {"name": "Ayodhya", "ll": [82.2, 26.8], "side": "w", "minor": true},
  "nanakmatta": {"name": "Nanakmatta", "ll": [79.81, 28.94], "side": "e", "minor": true},
  "hardwar": {"name": "Hardwar", "ll": [78.16, 29.95], "side": "e", "minor": true},
  "lakhnaur": {"name": "Lakhnaur", "gu": "ਲਖਨੌਰ", "ll": [76.79, 30.3], "side": "w"},
  "bakala": {"name": "Bakala", "gu": "ਬਕਾਲਾ", "ll": [75.26, 31.56], "side": "w"},
  "gurulahore": {"name": "Guru ka Lahore", "gu": "ਗੁਰੂ ਕਾ ਲਾਹੌਰ", "ll": [76.6, 31.3], "side": "e", "about": true},
  "paonta": {"name": "Paonta", "gu": "ਪਾਉਂਟਾ", "ll": [77.62, 30.44], "side": {"hills": "w", "near": "w"}},
  "bhangani": {"name": "Bhangani", "gu": "ਭੰਗਾਣੀ", "ll": [77.73, 30.52], "side": "n", "about": true},
  "dehradun": {"name": "Dehradun", "gu": "ਦੇਹਰਾਦੂਨ", "ll": [78.03, 30.32], "side": "e"},
  "kapalmochan": {"name": "Kapal Mochan", "ll": [77.32, 30.32], "side": "w", "minor": true},
  "bilaspur": {"name": "Bilaspur", "ll": [76.757, 31.33], "side": "e", "minor": true},
  "nadaun": {"name": "Nadaun", "gu": "ਨਦੌਣ", "ll": [76.343, 31.783], "side": "w"},
  "guler": {"name": "Guler", "gu": "ਗੁਲੇਰ", "ll": [76.16, 32.0], "side": "w", "about": true},
  "rawalsar": {"name": "Rawalsar", "gu": "ਰਵਾਲਸਰ", "ll": [76.833, 31.633], "side": "e"},
  "kurukshetra": {"name": "Kurukshetra", "gu": "ਕੁਰੂਕਸ਼ੇਤਰ", "ll": [76.84, 29.97], "side": "w"},
  "bassi": {"name": "Bassi", "gu": "ਬੱਸੀ", "ll": [75.95, 31.47], "side": "w", "about": true},
  "lahore": {"name": "Lahore", "ll": [74.34, 31.55], "side": "e", "minor": true, "ctx": ["punjab", "india"]},
  "amritsar": {"name": "Amritsar", "ll": [74.88, 31.62], "side": "n", "minor": true, "ctx": ["punjab"]},
  "nainadevi": {"name": "Naina Devi", "ll": [76.535, 31.305], "side": "n", "minor": true, "ctx": ["near"]},
  "kiratpur": {"name": "Kiratpur", "ll": [76.57, 31.182], "side": "e", "minor": true},
  "srinagar": {"name": "Srinagar", "ll": [78.78, 30.22], "side": "n", "minor": true, "ctx": ["hills"]}
};

/* trip = parts with the same number are one journey, and share a line on the map */
const PARTS = [
 {
  "id": "childhood",
  "name": "Childhood",
  "trip": 1
 },
 {
  "id": "guru",
  "name": "Anandpur",
  "trip": 2
 },
 {
  "id": "paonta",
  "name": "Paonta",
  "trip": 3
 },
 {
  "id": "hills",
  "name": "The hill wars",
  "trip": 4
 },
 {
  "id": "khalsa",
  "name": "The Khalsa",
  "trip": 5
 },
 {
  "id": "wars",
  "name": "War at Anandpur",
  "trip": 6
 },
 {
  "id": "leaving",
  "name": "Leaving",
  "trip": 7
 },
 {
  "id": "malwa",
  "name": "Malwa",
  "trip": 7
 },
 {
  "id": "south",
  "name": "The south",
  "trip": 7
 }
];

/* via = places passed on the way. branch = someone else's road (dotted), and where it starts.
   read = our own translated chapters. gu = the Gurmukhi of the quotation.
   src = other books, Sikh accounts first: gks, sukha, koer, mahima (sakhi or story). */
const EVENTS = [
 {
  "id": "birth",
  "part": "childhood",
  "year": "1666",
  "short": "Birth",
  "title": "Born at Patna",
  "date": "22 December 1666",
  "at": "patna",
  "map": "east",
  "text": "Guru Tegh Bahadur and Mata Gujri travel east. Their son is born in Patna, and they name him Gobind Das.",
  "quote": [
   "It was there that my light appeared, / and in the city of Patna I took birth;",
   "bn-7",
   2
  ],
  "read": [
   "bn-7"
  ],
  "src": [
   "sukha 18",
   "koer 13"
  ],
  "differ": "Guru Kian Sakhian and the Bhatt Vahis put the birth in 1661. Sukha Singh gives 1666.",
  "gu": "ਤਹੀ ਪ੍ਰਕਾਸ ਹਮਾਰਾ ਭਯੋ ॥ / ਪਟਨਾ ਸਹਰ ਬਿਖੈ ਭਵ ਲਯੋ ॥"
 },
 {
  "id": "patna",
  "part": "childhood",
  "year": "1670",
  "short": "Leaving Patna",
  "title": "The family leaves Patna",
  "date": "About 1670",
  "at": "lakhnaur",
  "map": "east",
  "via": [
   "prayag",
   "kashi",
   "ayodhya",
   "nanakmatta",
   "hardwar"
  ],
  "text": "The boy travels home with his mother, his grandmother and his uncle Kirpal Chand. They pass the holy towns on the Ganga and stay with Mata Gujri's family at Lakhnaur.",
  "quote": [
   "they brought me to the Madra country, / and nurses cherished me in every way.",
   "bn-7",
   2
  ],
  "read": [
   "bn-7"
  ],
  "src": [
   "sukha 22 to 26",
   "koer 16 to 23",
   "gks 26"
  ],
  "differ": "The stops on the way come from Sukha Singh and Koer Singh. Guru Kian Sakhian has the family at Lakhnaur in 1670.",
  "gu": "ਮੱਦ੍ਰ ਦੇਸ ਹਮ ਕੋ ਲੇ ਆਏ ॥ / ਭਾਂਤਿ ਭਾਂਤਿ ਦਾਈਅਨਿ ਦੁਲਰਾਏ ॥੨॥"
 },
 {
  "id": "chak-nanki",
  "part": "childhood",
  "year": "1672",
  "short": "Chak Nanki",
  "title": "Home to Chak Nanki",
  "date": "Vaisakhi 1672",
  "at": "anandpur",
  "map": "town",
  "via": [
   "bakala"
  ],
  "text": "After two years at Bakala the boy asks to see the town his father built. They come for Vaisakhi. This is the place that will be called Anandpur.",
  "read": [],
  "src": [
   "gks 27",
   "sukha 30"
  ]
 },
 {
  "id": "pandits",
  "part": "childhood",
  "year": "1675",
  "short": "The pandits",
  "title": "The pandits of Kashmir",
  "date": "May 1675",
  "at": "manji",
  "map": "town",
  "text": "Kashmiri Brahmins led by Kripa Ram are being forced to become Muslim, and they ask for help. Guru Tegh Bahadur names Gobind Das as the next Guru, and sets out for Delhi.",
  "quote": [
   "I was taught in every way; / when I came of age for the duties of dharam, / my father departed for the world of the gods.",
   "bn-7",
   3
  ],
  "read": [
   "bn-7"
  ],
  "src": [
   "gks 28",
   "sukha 32"
  ],
  "gu": "ਦੀਨੀ ਭਾਂਤਿ ਭਾਂਤਿ ਕੀ ਸਿੱਛਾ ॥ / ਜਬ ਹਮ ਧਰਮ ਕਰਮ ਮੋ ਆਏ ॥ / ਦੇਵ ਲੋਕ ਤਬ ਪਿਤਾ ਸਿਧਾਏ ॥੩॥"
 },
 {
  "id": "delhi-1675",
  "part": "childhood",
  "year": "1675",
  "short": "Delhi",
  "title": "The martyrdom of Guru Tegh Bahadur",
  "date": "11 November 1675",
  "at": "delhi",
  "map": "east",
  "branch": {
   "from": "anandpur",
   "via": []
  },
  "text": "Bhai Mati Das, Bhai Sati Das and Bhai Dial Das are martyred in front of the Guru. Then the Guru himself is beheaded and becomes shaheed. He would not give up his dharam, or anyone else's right to theirs.",
  "quote": [
   "Who is there but Sri Gurdev who would give his own life to keep dharam standing in the world?",
   "rut1-3",
   20
  ],
  "read": [
   "rut1-3"
  ],
  "src": [
   "gks 29 to 31",
   "sukha 37"
  ],
  "gu": "ਸ਼੍ਰੀ ਗੁਰਦੇਵ ਬਿਨਾ ਹੁਇ ਕੌਨ, ਜੁ ਪ੍ਰਾਨ ਕੋ ਦੇ ਜਗ ਧਰਮ ਟਿਕਾਵੈ ॥੨੦॥"
 },
 {
  "id": "sis",
  "part": "guru",
  "year": "1675",
  "short": "The head",
  "title": "The head comes home",
  "date": "November 1675",
  "at": "sisganj",
  "map": "town",
  "text": "Bhai Jaita carries the head of Guru Tegh Bahadur from Delhi. The young Guru has it cremated at Anandpur, not at Kiratpur where the family was always cremated.",
  "quote": [
   "\"I alone could see the Guru's head; no one else saw it. / They stopped searching the road and went back to their own city.",
   "rut1-3",
   26
  ],
  "read": [
   "rut1-3",
   "rut1-4"
  ],
  "src": [
   "gks 33",
   "sukha 38"
  ],
  "gu": "ਗੁਰ ਸਿਰ ਇਕ ਮੋ ਕਹੁ ਦਿਖਤਿ, ਅਪਰ ਨ ਦੇਖਤਿ ਕੋਇ। / ਖੋਜ ਹਟੇ ਨਰ ਪੰਥ ਕੋ, ਗਮਨੇ ਪੁਰਿ ਨਿਜ ਸੋਇ ॥੨੬॥"
 },
 {
  "id": "dastar",
  "part": "guru",
  "year": "1675",
  "short": "The dastār",
  "title": "The dastār is tied",
  "date": "After the rites, 1675",
  "at": "damdama",
  "map": "town",
  "text": "Sangats come from everywhere. The young Guru is dressed and led through the streets, and he bows to the throne before he sits on it.",
  "quote": [
   "Sri Gobind Singh looked at the throne, / folded his hands, and bowed before it.",
   "rut1-5",
   37
  ],
  "read": [
   "rut1-4",
   "rut1-5"
  ],
  "src": [
   "gks 34",
   "sukha 39",
   "koer 44"
  ],
  "gu": "ਸ਼੍ਰੀ ਗੋਬਿੰਦ ਸਿੰਘ ਤਖਤ ਨਿਹਾਰਾ। / ਜੋਰਤਿ ਕਰ ਪ੍ਰਣਾਮ ਕੋ ਧਾਰਾ ॥੩੭॥"
 },
 {
  "id": "wedding",
  "part": "guru",
  "year": "1677",
  "short": "The wedding",
  "title": "The wedding at Guru ka Lahore",
  "date": "About 1677",
  "at": "gurulahore",
  "map": "near",
  "text": "Bhikhia of Lahore gives his daughter Jito to the Guru. The Guru does not go to Lahore. A camp called the Guru's Lahore is built in the hills near Anandpur.",
  "read": [],
  "src": [
   "gks 28",
   "sukha 33",
   "koer 40"
  ],
  "differ": "Guru Kian Sakhian puts the wedding in May 1673, before Guru Tegh Bahadur left for Delhi."
 },
 {
  "id": "ratan-rai",
  "part": "guru",
  "year": "About 1680",
  "short": "Ratan Rai",
  "title": "The gifts from Assam",
  "date": "About 1680",
  "at": "anandpur",
  "map": "town",
  "text": "Raja Ratan Rai of Assam comes with his mother. He brings five horses, a throne, a weapon that is five weapons in one, and a clever elephant called Prasadi.",
  "quote": [
   "\"With great effort, this very rare creature / he brought from far away, and had a sight of the Guru.",
   "rut1-32",
   36
  ],
  "read": [
   "rut1-24",
   "rut1-32"
  ],
  "src": [
   "sukha 106 to 108",
   "koer 118 to 120"
  ],
  "differ": "Guru Kian Sakhian 40 puts these gifts later, at Paonta.",
  "gu": "ਅਨਿਕ ਜਤਨ ਤੇ ਦੁਲਭ ਬਡੇਰੋ। / ਆਨਿ ਦੂਰ ਤੇ ਦਰਸ਼ਨ ਹੇਰੋ।"
 },
 {
  "id": "nagara",
  "part": "guru",
  "year": "1680",
  "short": "The drum",
  "title": "The Ranjit Nagara",
  "date": "Spring 1680",
  "at": "anandpur",
  "map": "town",
  "text": "The Guru has a great war drum made. The masands are afraid that the hill rajas will be angry, and they go to Mata Gujri. The Guru has it beaten anyway.",
  "quote": [
   "We shall not start the enmity; why would we? If they make peace, we shall make peace, and if they fight, we shall fight.",
   "rut1-25",
   15
  ],
  "read": [
   "rut1-24",
   "rut1-25"
  ],
  "src": [
   "gks 37",
   "sukha 42",
   "koer 48, 49"
  ],
  "gu": "ਪ੍ਰਥਮ ਬਿਰੋਧ ਨਹੀਂ ਕਿਮ ਕਰੈਂ। / ਮਿਲਹਿ ਤ ਮੇਲਹਿਂ ਲਰਹਿ ਤ ਲਰੈਂ ॥੧੫॥"
 },
 {
  "id": "first-hola",
  "part": "guru",
  "year": "1683",
  "short": "First Hola",
  "title": "Nand Lal, and the first Hola Mahalla",
  "date": "Spring 1683",
  "at": "anandpur",
  "map": "town",
  "text": "Bhai Nand Lal, a Persian poet, has joined the court. On the day after Holi there are horse races and practice with weapons, and the Guru names the day Hola Mahalla.",
  "quote": [
   "Earth and sky, everything shone red, as if love itself had taken on its own form.",
   "rut3-27",
   14
  ],
  "read": [
   "rut3-27",
   "rut3-2",
   "rut3-33"
  ],
  "src": [
   "gks 37",
   "mahima 18"
  ],
  "differ": "Suraj Prakash tells of Nand Lal and Holi in a later part of the book, and gives no year.",
  "gu": "ਅਵਨੀ ਅਕਾਸ਼ ਲਾਲ ਮਈ ਸਭਿ ਭਾਸੁ ਰਹੀ ਮਾਨੋ ਅਨੁਰਾਗ ਨਿਜ ਰੂਪ ਧਰਿ ਲੀਨਿਓ।"
 },
 {
  "id": "elephant-asked",
  "part": "guru",
  "year": "About 1684",
  "short": "Bhim Chand",
  "title": "Bhim Chand asks for the elephant",
  "date": "About 1684",
  "at": "anandpur",
  "map": "town",
  "text": "Raja Bhim Chand of Kahlur wants the elephant for his son's wedding, and does not mean to give it back. The Guru sees the trick and says no. Kesri Chand and Pamma come next, and are thrown out.",
  "quote": [
   "\"We shall not strike first, nor turn back if he sends his warriors to war.",
   "rut1-40",
   24
  ],
  "read": [
   "rut1-31",
   "rut1-32",
   "rut1-39",
   "rut1-40",
   "rut1-41"
  ],
  "src": [
   "sukha 43 to 46",
   "koer 53, 54"
  ],
  "gu": "ਪ੍ਰਥਮ ਨ ਛੇਰਹਿਂ, ਚਹਿਤਿ ਨ ਫੇਰਹਿਂ, ਪ੍ਰੇਰਹਿ ਸੁਭਟ ਜੰਗ ਮਹਿਂ ਜੋਇ।"
 },
 {
  "id": "naming",
  "part": "guru",
  "year": "1684",
  "short": "Anandpur",
  "title": "The town is named Anandpur",
  "date": "1684",
  "at": "anandpur",
  "map": "town",
  "text": "Rani Champa, Bhim Chand's mother, gives more land. A new town grows beside Chak Nanki and is called Anandpur. The Guru begins to write Krishan Avtar.",
  "read": [],
  "src": [
   "gks 38"
  ]
 },
 {
  "id": "to-paonta",
  "part": "paonta",
  "year": "1685",
  "short": "Paonta",
  "title": "The move to Paonta",
  "date": "1685",
  "at": "paonta",
  "map": "hills",
  "text": "Raja Medini Prakash of Sirmaur invites the Guru, and he builds a home on the bank of the Jamuna. Poets come from many places, and there is a court of poetry every day.",
  "quote": [
   "on the bank of the Jamuna we took our pleasure / and watched sights and wonders of every kind.",
   "bn-8",
   2
  ],
  "read": [
   "bn-8"
  ],
  "src": [
   "gks 39, 40",
   "koer 56 to 59"
  ],
  "gu": "ਕਾਲਿੰਦ੍ਰੀ ਤਟਿ ਕਰੇ ਬਿਲਾਸਾ ॥ / ਅਨਿਕ ਭਾਂਤ ਕੇ ਪੇਖ ਤਮਾਸਾ ॥੨॥"
 },
 {
  "id": "ram-rai",
  "part": "paonta",
  "year": "1687",
  "short": "Ram Rai",
  "title": "Ram Rai at Dehradun",
  "date": "1686 and 1687",
  "at": "dehradun",
  "map": "hills",
  "text": "The Guru meets Ram Rai, the elder son of Guru Har Rai, who was sent away from the family. Ram Rai dies soon after. The Guru protects his widow, Mata Panjab Kaur, from the masands.",
  "read": [],
  "src": [
   "gks 41, 42"
  ]
 },
 {
  "id": "ajit-singh",
  "part": "paonta",
  "year": "1687",
  "short": "Ajit Singh",
  "title": "Sahibzada Ajit Singh is born",
  "date": "1687",
  "at": "paonta",
  "map": "hills",
  "text": "The Guru's eldest son is born at Paonta. His mother is Mata Sundari.",
  "read": [],
  "src": [],
  "differ": "Suraj Prakash gives Magh, Samvat 1743, which is January 1687."
 },
 {
  "id": "bhangani",
  "part": "paonta",
  "year": "1688",
  "short": "Bhangani",
  "title": "The battle of Bhangani",
  "date": "September 1688",
  "at": "bhangani",
  "map": "hills",
  "text": "Fateh Shah of Srinagar and other hill rajas attack for no reason. Pir Budhu Shah sends his own sons to help the Guru. Sango Shah and Jit Mall are martyred. The Guru's arrow kills Hari Chand, and the rajas run.",
  "quote": [
   "then Raja Fateh Shah flared with fury / and came at us with iron for no cause at all.",
   "bn-8",
   3
  ],
  "read": [
   "bn-8"
  ],
  "src": [
   "gks 44",
   "sukha 56 to 60"
  ],
  "gu": "ਫਤੇਸਾਹ ਕੋਪਾ ਤਬਿ ਰਾਜਾ ॥ / ਲੋਹ ਪਰਾ ਹਮ ਸੋ ਬਿਨੁ ਕਾਜਾ ॥੩॥"
 },
 {
  "id": "way-back",
  "part": "paonta",
  "year": "1688",
  "short": "The road home",
  "title": "Back to Anandpur",
  "date": "Autumn 1688",
  "at": "anandpur",
  "map": "hills",
  "via": [
   "kapalmochan",
   "kotla",
   "bilaspur"
  ],
  "text": "The Guru leaves Paonta after the battle. He stops at Kapal Mochan and at Kotla Nihang, and goes to see Rani Champa at Bilaspur.",
  "read": [
   "bn-8"
  ],
  "src": [
   "gks 45 to 47",
   "sukha 61",
   "koer 73"
  ]
 },
 {
  "id": "forts",
  "part": "hills",
  "year": "1689",
  "short": "The forts",
  "title": "The forts of Anandpur",
  "date": "From 1689",
  "at": "anandgarh",
  "map": "town",
  "text": "The Guru has forts built round the town: Anandgarh, Lohgarh, Fatehgarh, Agamgarh and Taragarh. Kesgarh and Holgarh come about ten years later.",
  "read": [],
  "src": [
   "gks 48"
  ],
  "differ": "The place names on this close-up come from the map in the Mahan Kosh (1930). Taragarh is on a hill about 5 km away, so it is not on it."
 },
 {
  "id": "nadaun",
  "part": "hills",
  "year": "1691",
  "short": "Nadaun",
  "title": "The battle of Nadaun",
  "date": "Spring 1691",
  "at": "nadaun",
  "map": "hills",
  "text": "Alif Khan comes to take tribute from the hill rajas. Bhim Chand now asks the Guru for help, and the Guru fights beside him. Alif Khan runs away in the night.",
  "quote": [
   "We put down the musket and took arrows in hand; / we took four arrows and shot them with the right hand, / took three more and shot them with the left;",
   "bn-9",
   18
  ],
  "read": [
   "bn-9"
  ],
  "src": [
   "gks 49",
   "sukha 63"
  ],
  "gu": "ਤਜਿਯੋ ਤੁਪਕੰ ਬਾਨ ਪਾਨੰ ਸੰਭਾਰੇ ॥ / ਚਤੁਰ ਬਾਨਯੰ ਲੈ ਸੁ ਸੱਬਿਯੰ ਪ੍ਰਹਾਰੇ ॥ / ਤ੍ਰਿਯੋ ਬਾਨ ਲੈ ਬਾਮ ਪਾਨੰ ਚਲਾਏ ॥"
 },
 {
  "id": "second-son",
  "part": "hills",
  "year": "1691",
  "short": "Second son",
  "title": "The second Sahibzada is born",
  "date": "Spring 1691",
  "at": "mahal",
  "map": "town",
  "text": "A son is born to Mata Jito at Anandpur, not long after Nadaun.",
  "read": [
   "rut2-49"
  ],
  "src": [],
  "differ": "Suraj Prakash calls this son Zorawar Singh. Sainapat, the earliest writer, calls him Jujhar Singh."
 },
 {
  "id": "rawalsar",
  "part": "hills",
  "year": "1692",
  "short": "Rawalsar",
  "title": "The meeting at Rawalsar",
  "date": "Vaisakhi 1692",
  "at": "rawalsar",
  "map": "hills",
  "text": "The Guru meets the hill rajas at the lake of Rawalsar. Bhim Chand dies soon after, and his son Ajmer Chand becomes raja of Kahlur.",
  "read": [],
  "src": [
   "gks 50"
  ],
  "differ": "Suraj Prakash has a visit to Rawalsar much later, after the Khalsa is made."
 },
 {
  "id": "khanzada",
  "part": "hills",
  "year": "1694",
  "short": "Khanzada",
  "title": "The night attack",
  "date": "A winter night, 1694",
  "at": "anandpur",
  "map": "near",
  "text": "Dilawar Khan sends his son to surprise Anandpur in the dark. A guard called Alam wakes the Guru, the drums sound, and the army runs from the cold river without fighting.",
  "quote": [
   "The river looked to them like the night of death, / and the cold left their warriors as numb as cripples;",
   "bn-10",
   6
  ],
  "read": [
   "bn-10"
  ],
  "src": [
   "gks 53",
   "sukha 65"
  ],
  "gu": "ਨਦੀਯੰ ਲਖਿਯੋ ਕਾਲ ਰਾਤ੍ਰੰ ਸਮਾਨੰ ॥ / ਕਰੇ ਸੂਰਮਾ ਸੀਤ ਪਿੰਗੰ ਪ੍ਰਮਾਨੰ ॥"
 },
 {
  "id": "husaini",
  "part": "hills",
  "year": "1696",
  "short": "Husaini",
  "title": "Husaini is killed near Guler",
  "date": "Winter of 1695–96",
  "at": "guler",
  "map": "hills",
  "branch": {
   "from": "anandpur",
   "via": []
  },
  "text": "Husain Khan robs the hills and marches on Anandpur, but first he quarrels with Raja Gopal of Guler. The Guru sends Bhai Sangatia Singh to make peace. He is martyred in the battle, and Husaini is killed too.",
  "quote": [
   "The Lord of the world saved the Guru, / and the steel cloud rained down elsewhere.",
   "rut2-49",
   19
  ],
  "read": [
   "bn-11",
   "bn-12",
   "rut2-48",
   "rut2-49"
  ],
  "src": [
   "gks 54",
   "sukha 66"
  ],
  "gu": "ਰਾਖਿ ਲਓ ਗੁਰ ਕੋ ਜਗਰਾਈ। / ਲੋਹ ਘਟਾ ਅਨਤੈ ਬਰਸਾਈ।"
 },
 {
  "id": "shahzada",
  "part": "hills",
  "year": "1696",
  "short": "The prince",
  "title": "Aurangzeb sends his son",
  "date": "1696",
  "at": "anandpur",
  "map": "near",
  "text": "Prince Muazzam, the later Bahadur Shah, comes to Punjab. Some Sikhs run to the hills in fear, and the emperor's men pull down their houses. Those who stay with the Guru are not touched.",
  "quote": [
   "The house of the Baba and the house of Babar, both of them, / the Supreme Lord himself made;",
   "bn-13",
   9
  ],
  "read": [
   "bn-13",
   "bn-14"
  ],
  "src": [
   "gks 55",
   "koer 143, 144"
  ],
  "gu": "ਬਾਬੇ ਕੇ ਬਾਬਰ ਕੇ ਦੋਊ ॥ / ਆਪ ਕਰੇ ਪਰਮੇਸਰ ਸੋਊ ॥"
 },
 {
  "id": "third-son",
  "part": "hills",
  "year": "1697",
  "short": "Third son",
  "title": "The third Sahibzada is born",
  "date": "About 1697",
  "at": "mahal",
  "map": "town",
  "text": "A son is born to Mata Jito in the month of Magh. In Suraj Prakash the Guru names him after the battle that never reached Anandpur.",
  "quote": [
   "it never came near, and died somewhere else; / and so he spoke the name \"Jujhar Singh.\"",
   "rut2-49",
   35
  ],
  "read": [
   "rut2-49"
  ],
  "src": [
   "gks 55"
  ],
  "differ": "Guru Kian Sakhian calls this son Zorawar Singh.",
  "gu": "ਨਿਕਟ ਨ ਆਇ ਅਪਰ ਹੀ ਮਾਰਯੋ। / ਇਮ ਜੁਝਾਰ ਸਿੰਘ ਨਾਮ ਉਚਾਰਯੋ ॥੩੫॥"
 },
 {
  "id": "brahmins",
  "part": "khalsa",
  "year": "Before 1699",
  "short": "The feast",
  "title": "The Guru tests the Brahmins",
  "date": "Before 1699",
  "at": "anandpur",
  "map": "town",
  "text": "The Guru calls Brahmins to a feast and offers gold to those who will eat meat. Most give up their rule for the gold. He sends them away, and honours the few who would not.",
  "quote": [
   "\"Well done! Well done! / You held to contentment and did not let go of dharam,",
   "rut3-1",
   22
  ],
  "read": [
   "rut3-1"
  ],
  "src": [
   "sukha 67"
  ],
  "gu": "ਸਾਧ ਸਾਧ / ਧਰਿ ਸੰਤੋਸ਼ ਧਰਮ ਨਹਿਂ ਛੋਰਯੋ"
 },
 {
  "id": "devi",
  "part": "khalsa",
  "year": "Before 1699",
  "short": "Naina Devi",
  "title": "The rite on the hill",
  "date": "Before 1699",
  "at": "anandpur",
  "map": "near",
  "text": "A Brahmin called Kesho says that he can make the Goddess appear, and leads a long fire rite on a mountain near Anandpur. At the end he is afraid, and leaves the Guru alone there.",
  "quote": [
   "Whatever the Creator has written, that alone do we receive. Misar Ji, put away your grief!",
   "rut3-12"
  ],
  "read": [
   "rut3-12"
  ],
  "src": [
   "sukha 70 to 81",
   "koer 77 to 92",
   "mahima 34 to 36"
  ],
  "differ": "In Suraj Prakash the Goddess comes, and Sukha Singh, Koer Singh and Mahima Prakash say so too.",
  "gu": "ਜੋ ਕਛੁ ਲੇਖ ਲਿਖਿਯੋ ਬਿਧਨਾ, ਸੋਊ ਪਾਈਯਤ ਮਿਸਰ ਜੂ! ਸੋਕ ਨਿਵਾਰੋ ॥"
 },
 {
  "id": "masands",
  "part": "khalsa",
  "year": "1698",
  "short": "The masands",
  "title": "The end of the masands",
  "date": "About 1698",
  "at": "damdama",
  "map": "town",
  "text": "The masands, who collect the offerings, cheat and beat the Sikhs. Cheto keeps a poor Sikh's bangle and lies about it. The Guru punishes him, and tells Sikhs to bring their gifts straight to him.",
  "quote": [
   "If the saṅgat stays in the power of the masaṅds,* / *sikhī will not last in the world.",
   "rut3-15",
   4
  ],
  "read": [
   "rut3-15",
   "rut3-16"
  ],
  "src": [
   "sukha 82 to 89",
   "koer 93 to 96",
   "mahima 21 to 25"
  ],
  "differ": "A letter from the Guru to the sangat of Machhiwara, dated 12 March 1699, says the same: \"have no faith in the masands\".",
  "gu": "ਬਸੀ ਮਸੰਦਨਿ ਸੰਗਤਿ ਰਹੀ। / ਤੌ ਸਿੱਖੀ ਨਿਬਹੈ ਜਗ ਨਹੀਂ ॥੪॥"
 },
 {
  "id": "fateh-singh",
  "part": "khalsa",
  "year": "1699",
  "short": "Fateh Singh",
  "title": "Sahibzada Fateh Singh is born",
  "date": "February 1699",
  "at": "mahal",
  "map": "town",
  "text": "The Guru's youngest son is born, a few weeks before the Khalsa.",
  "read": [],
  "src": []
 },
 {
  "id": "khalsa",
  "year": "1699",
  "short": "The Khalsa",
  "title": "The Khalsa is made",
  "date": "Vaisakhi, 1699",
  "at": "kesgarh",
  "map": "town",
  "text": "At Anandpur the Guru asks for a head, five times. He gives amrit to the five who stand up, and then asks them to give it to him.",
  "quote": [
   "\"The Khalsa is the Guru, and I now make the Khalsa my Guru, as Guru Nanak Ji did with Angad.\"",
   "rut3-20",
   6
  ],
  "read": [
   "rut3-17",
   "rut3-18",
   "rut3-19",
   "rut3-20"
  ],
  "differ": "Guru Kian Sakhian gives the year as Samvat 1755, which is 1698. Letters from the Guru in 1698 already tell Sikhs to come at Vaisakhi and take pahul.",
  "part": "khalsa",
  "src": [
   "gks 58 to 60",
   "sukha 90 to 94",
   "koer 97 to 99"
  ],
  "gu": "ਖਾਲਸਾ ਗੁਰੂ ਹੈ ਗੁਰੂ ਖਾਲਸਾ ਕਰੌਂ ਮੈਂ ਅਬਿ ਜੈਸੇ ਗੁਰੂ ਨਾਨਕ ਜੀ ਅੰਗਦ ਕੋ ਕੀਨਿਓ।"
 },
 {
  "id": "khalsa-grows",
  "part": "khalsa",
  "year": "1699",
  "short": "It grows",
  "title": "The Khalsa grows",
  "date": "After Vaisakhi, 1699",
  "at": "anandpur",
  "map": "town",
  "text": "Letters go out to every sangat. Many take amrit. Some will not, because they do not want to give up caste. The Guru dresses a donkey in a lion's skin to teach what the new dress asks of them.",
  "quote": [
   "Here, there and everywhere the news spread, / and the Khalsa became famous in the world.",
   "rut3-21",
   29
  ],
  "read": [
   "rut3-21",
   "rut3-22",
   "rut3-3"
  ],
  "src": [
   "gks 61 to 65",
   "sukha 94, 95"
  ],
  "gu": "ਜਹਿਂ ਕਹਿਂ ਬਿਸਤਰਿਯੋ ਸੁ ਬ੍ਰਿਤਾਂਤਾ। / ਭਯੋ ਖਾਲਸਾ ਜਗ ਬੱਖਯਾਤਾ ॥੨੯॥"
 },
 {
  "id": "nuh",
  "part": "wars",
  "year": "1699",
  "short": "Nuh",
  "title": "The village of Nuh",
  "date": "1699 or 1700",
  "at": "anandpur",
  "map": "near",
  "text": "The men of Nuh rob a sangat on its way to Anandpur. The Guru has already told his Sikhs to carry weapons. Now he rides out with the Khalsa and punishes the village.",
  "quote": [
   "When he wears both, the kesh and the weapons, / then he is a man in his full form.\"",
   "rut3-23",
   9
  ],
  "read": [
   "rut3-3",
   "rut3-23"
  ],
  "src": [
   "gks 65",
   "sukha 97, 98"
  ],
  "differ": "The spot of Nuh is not certain, so the map shows Anandpur.",
  "gu": "ਕੇਸ ਸ਼ਸਤ੍ਰ ਜਬਿ ਦੋਨਹੁਂ ਧਾਰੇ। / ਤਬਿ ਨਰੁ ਰੂਪ ਹੋਤਿ ਹੈ ਸਾਰੇ।"
 },
 {
  "id": "balia-chand",
  "part": "wars",
  "year": "1699",
  "short": "Balia Chand",
  "title": "The attack on the hunt",
  "date": "About 1699",
  "at": "anandpur",
  "map": "near",
  "text": "Balia Chand and Alam Chand attack the Guru while he is out hunting with a few Singhs. The Singhs lose heart when they cannot see him. He turns back, and they win.",
  "quote": [
   "\"A forest has no beauty without its lion. / Everywhere we have heard it said.\"",
   "rut4-4",
   10
  ],
  "read": [
   "rut4-1",
   "rut4-4"
  ],
  "src": [
   "gks 64"
  ],
  "gu": "ਸ਼ੋਭਤਿ ਬਿਨਾ ਸ਼ੇਰ ਨਹਿਂ ਕਾਨਨ। / ਜਿਤ ਕਿਤ ਸੁਨੀ ਬਾਤਿ ਇਹੁ ਕਾਨਨਿ।"
 },
 {
  "id": "painda-khan",
  "year": "1700",
  "short": "Painda Khan",
  "title": "Painda Khan challenges the Guru",
  "date": "About 1700",
  "at": "anandpur",
  "map": "near",
  "text": "Painda Khan comes with the army from Delhi and the hill rajas, and asks to fight the Guru alone. The Guru lets him shoot first, and then kills him.",
  "quote": [
   "When he was killed, the enemy lost heart. / The Khalsa saw the victory, and was full of joy.",
   "rut4-9",
   20
  ],
  "read": [
   "rut4-8",
   "rut4-9"
  ],
  "differ": "Suraj Prakash gives no year. Guru Kian Sakhian puts it in Samvat 1756 or 1757, which is 1699 or 1700.",
  "part": "wars",
  "src": [
   "gks 65"
  ],
  "gu": "ਜਬੈ ਮਾਰਿ ਲੀਨੋ ਭਏ ਸ਼ੱਤ੍ਰੂ ਦੀਨੰ। / ਫਤੇ ਖਾਲਸੇ ਦੇਖਿ ਆਨੰਦ ਕੀਨੰ।"
 },
 {
  "id": "three-days",
  "part": "wars",
  "year": "1700",
  "short": "Three days",
  "title": "Three days of battle",
  "date": "From 29 August 1700",
  "at": "fatehgarh",
  "map": "town",
  "text": "Raja Ajmer Chand and the other hill rajas attack one fort each day: Taragarh, then Fatehgarh, then Agamgarh. Ajit Singh, who is still a boy, leads part of the army. All three attacks fail.",
  "read": [],
  "src": [
   "gks 66"
  ],
  "differ": "Suraj Prakash tells of a longer siege (Rut 4.11 to 4.21). Those chapters are in last year's slides and are not translated yet."
 },
 {
  "id": "elephant",
  "year": "1700",
  "short": "The elephant",
  "title": "Bachittar Singh and the elephant",
  "date": "1700",
  "at": "lohgarh",
  "map": "town",
  "text": "The hill rajas send a drunken elephant in armour to break the gate of Lohgarh fort. Duni Chand runs away. Bachittar Singh drives a spear into its forehead, and Udai Singh kills Raja Kesri Chand.",
  "quote": [
   "\"It is for the servant to obey the command, and for you to bring it to its end.\"",
   "rut4-25",
   22
  ],
  "read": [
   "rut4-22",
   "rut4-23",
   "rut4-24",
   "rut4-25",
   "rut4-26",
   "rut4-27"
  ],
  "part": "wars",
  "src": [
   "gks 67, 68",
   "sukha 113 to 117",
   "koer 128 to 134"
  ],
  "gu": "ਦਾਸ ਉਚਿਤ ਆਇਸੁ ਕੋ ਮੰਨਨਿ ਤੁਮ ਪੂਰਨ ਨਿਰਬਾਹੋ।"
 },
 {
  "id": "nirmohgarh",
  "local": true,
  "year": "1700",
  "short": "Nirmohgarh",
  "title": "The oath on the cow",
  "date": "October 1700",
  "at": "nirmohgarh",
  "map": "near",
  "text": "The rajas swear by the cow that they will leave Anandpur alone if the Guru goes out just once. He goes to the hill of Nirmohgarh. They break the oath, and the army of Sirhind joins them.",
  "quote": [
   "\"You will see what secret lies in this oath; it will soon come out into the open.\"",
   "gks-69"
  ],
  "read": [
   "gks-69",
   "gks-70"
  ],
  "part": "wars",
  "src": [
   "sukha 135, 136"
  ],
  "differ": "Sainapat, the earliest writer, says the cow was a way to appeal to the Guru's honour. He says that Sahib Chand was martyred here.",
  "gu": "ਦੇਖ ਲੈਨਾ ਇਸ ਸੁਗੰਦ ਮੇਂ ਕਿਆ ਰਾਜ਼ ਹੈ ਜੋ ਛੇਤੀ ਸਾਹਵੇਂ ਆਇ ਜਾਇਗਾ"
 },
 {
  "id": "basali",
  "local": true,
  "year": "1700",
  "short": "Basali",
  "title": "Across the Satluj to Basali",
  "date": "Autumn 1700",
  "at": "basali",
  "map": "near",
  "text": "Raja Salahi Chand of Basali, who is a Sikh of the Guru, brings him over the river. He then makes peace with the raja of Kahlur, and the Guru goes home to Anandpur.",
  "quote": [
   "The Guru came into Basali, the town of Raja Salahi Chand, and the townspeople gave him a great welcome.",
   "gks-71"
  ],
  "read": [
   "gks-71",
   "gks-72"
  ],
  "part": "wars",
  "src": [
   "sukha 137 to 139"
  ],
  "differ": "Guru Kian Sakhian has the Guru home again before the end of 1700.",
  "gu": "ਗੁਰੂ ਜੀ ਰਾਜਾ ਸਲਾਹੀ ਚੰਦ ਕੇ ਨਗਰੀ ਬਸਾਲੀ ਨਗਰ ਮੇਂ ਆਇ ਗਏ, ਨਗਰ ਵਾਸੀਆਂ ਗੁਰੂ ਜੀ ਕੇ ਆਏ ਕਾ ਬੜਾ ਆਉ ਭਗਤ ਕੀਆ।"
 },
 {
  "id": "sahib-devan",
  "part": "wars",
  "year": "About 1700",
  "short": "Mother of the Khalsa",
  "title": "The mother of the Khalsa",
  "date": "About 1700",
  "at": "anandpur",
  "map": "town",
  "text": "Sahib Devan is now in the Guru's house. She has no child of her own, and the Guru gives her the whole Khalsa as her child.",
  "read": [],
  "src": [
   "gks 72, 112"
  ],
  "differ": "Guru Kian Sakhian has her at Anandpur by December 1700, but it is at Nanded, in 1708, that the Guru gives her the Khalsa."
 },
 {
  "id": "mata-jito",
  "part": "wars",
  "year": "1700",
  "short": "Mata Jito",
  "title": "Mata Jito dies",
  "date": "December 1700",
  "at": "jito",
  "map": "town",
  "text": "Mata Jito, the mother of the three younger Sahibzade, dies soon after the return from Basali. Her shrine stands on the west side of the town.",
  "read": [
   "gks-72"
  ],
  "src": []
 },
 {
  "id": "hola",
  "year": "1702",
  "short": "Hola Mahalla",
  "title": "Hola Mahalla",
  "date": "Spring 1702",
  "at": "holgarh",
  "map": "town",
  "text": "In a time of peace the Khalsa plays Holi near Holgarh fort. The next day it rides out in full arms, as an army.",
  "quote": [
   "At the Satguru's command the whole Khalsa mounted, each on his own Iraqi horse.",
   "gks-73"
  ],
  "read": [
   "gks-73"
  ],
  "part": "wars",
  "src": [],
  "gu": "ਸਤਿਗੁਰਾਂ ਕਾ ਹੁਕਮ ਪਾਇ ਸਰਬੱਤ ਖਾਲਸਾ ਆਪੋ ਆਪਨੇ ਅਰਾਕਿਆਂ ਤੇ ਸਵਾਰ ਹੋਇਆ।"
 },
 {
  "id": "dussehra",
  "part": "wars",
  "year": "About 1702",
  "short": "The weapons",
  "title": "The day of the weapons",
  "date": "A Dussehra, about 1702",
  "at": "anandpur",
  "map": "town",
  "text": "At Dussehra the Khalsa cleans its weapons and honours them. The Guru sees Sikhs with their feet on the weapons as they scour them. They say why, he laughs, and he forgives them.",
  "quote": [
   "\"Do the service of the weapons with love, and every comfort will be yours.\"",
   "rut4-32",
   15
  ],
  "read": [
   "rut4-32"
  ],
  "src": [
   "sukha 122, 123",
   "koer 141, 142"
  ],
  "differ": "The chapter gives no year.",
  "gu": "ਕਰਹੁ ਪ੍ਰੇਮ ਤੇ ਸੇਵਾ ਆਯੁਧ, ਤੌ ਸਭਿ ਸੁਖ ਹੁਇ ਪਾਸਾ ॥੧੫॥"
 },
 {
  "id": "kurukshetra",
  "part": "wars",
  "year": "1703",
  "short": "Kurukshetra",
  "title": "The fair at Kurukshetra",
  "date": "January 1703",
  "at": "kurukshetra",
  "map": "punjab",
  "text": "The Guru goes to the fair at the time of an eclipse. On the way back two Mughal generals, Saida Beg and Alif Khan, attack near Chamkaur. Bhai Udai Singh and the others drive them off.",
  "read": [],
  "src": [
   "gks 74"
  ],
  "differ": "Suraj Prakash tells of Saida Beg in Rut 5.32, which is not translated yet."
 },
 {
  "id": "devki-das",
  "part": "wars",
  "year": "1703",
  "short": "Bassi",
  "title": "A Brahmin asks for justice",
  "date": "March 1703",
  "at": "bassi",
  "map": "punjab",
  "branch": {
   "from": "anandpur",
   "via": []
  },
  "text": "Jabar Jang Khan of Bassi takes a Brahmin's wife. The Guru sends Ajit Singh with a hundred Singhs, and they bring her back.",
  "quote": [
   "\"Go to Bassi and get his wife back for him.\"",
   "gks-75"
  ],
  "read": [
   "gks-75"
  ],
  "src": [
   "sukha 148"
  ],
  "gu": "ਇਸ ਕੀ ਔਰਤ ਬੱਸੀ ਜਾਇ ਕੇ ਇਸੇ ਦਿਲਾਇ ਦੀਜੀਏ।"
 },
 {
  "id": "blue-flag",
  "part": "wars",
  "year": "1703",
  "short": "The blue flag",
  "title": "A flag from the Guru's turban",
  "date": "December 1703",
  "at": "kesgarh",
  "map": "town",
  "text": "The hill rajas attack Anandpur, and the Khalsa's flag is broken. The Guru takes a strip of blue cloth from under his turban and makes a new one. Fateh Singh puts one on too.",
  "quote": [
   "\"From now on this standard of the Khalsa will never be broken.\"",
   "gks-75"
  ],
  "read": [
   "gks-75"
  ],
  "src": [],
  "gu": "ਇਹ ਖਾਲਸਈ ਨਿਸ਼ਾਨ ਕਭੀ ਆਗੇ ਸੇ ਟੂਟੇਗਾ ਨਹੀਂ।"
 },
 {
  "id": "treasure",
  "part": "wars",
  "year": "About 1704",
  "short": "The treasure",
  "title": "The treasure goes into the Satluj",
  "date": "About 1704",
  "at": "satbank",
  "map": "town",
  "text": "The Guru burns fine cloth and throws jewels into the river. Wealth from offerings, he says, draws the good out of a person.",
  "quote": [
   "\"It draws off all his prayer and his discipline, / as water is drawn up through a hollow straw.",
   "rut5-22",
   30
  ],
  "read": [
   "rut5-22"
  ],
  "src": [
   "sukha 160",
   "koer 164, 165",
   "mahima 50"
  ],
  "differ": "The chapter gives no year. Sukha Singh, Koer Singh and Mahima Prakash put this just before the Guru left Anandpur.",
  "gu": "ਜਪੁ ਤਪੁ ਐਂਚਿ ਲੇਤਿ ਇਸ ਭਾਇ। / ਪੋਲ ਤੀਲ ਤੇ ਜਲ ਜਿਮ ਜਾਇ।"
 },
 {
  "id": "siege",
  "year": "1704",
  "short": "The siege",
  "title": "Anandpur is shut in",
  "date": "1704",
  "at": "anandpur",
  "map": "town",
  "text": "The Mughal and hill armies close every road, and the city begins to starve. Bhai Kanhaiya gives water to the wounded of both sides.",
  "quote": [
   "\"On this side it is you who are seated in the Singhs. / On that side it is you who shine in the Turks.\"",
   "rut6-18",
   36
  ],
  "read": [
   "rut6-3",
   "rut6-18",
   "rut6-25"
  ],
  "differ": "The siege and the leaving of Anandpur are most often put in 1704. Guru Kian Sakhian and the Bhatt Vahis say 1705. Suraj Prakash gives no year.",
  "part": "leaving",
  "src": [
   "gks 77",
   "sukha 149 to 158",
   "koer 145 to 163"
  ],
  "gu": "ਇਤ ਸਿੰਘਨ ਮਹਿਂ ਆਪ ਬਿਰਾਜੈਂ। / ਉਤ ਤੁਰਕਨ ਮਹਿਂ ਤੁਮ ਹੀ ਛਾਜੈਂ।"
 },
 {
  "id": "bedava",
  "year": "1704",
  "short": "The bedāvā",
  "title": "The bedāvā is written",
  "date": "December 1704",
  "at": "anandpur",
  "map": "town",
  "text": "Aurangzeb swears on the Quran that the road will be safe. The hungry Singhs write that they are no longer the Guru's Sikhs. Forty will not write it.",
  "quote": [
   "How could we leave such a Guru, and go?",
   "rut6-30",
   29
  ],
  "read": [
   "rut6-28",
   "rut6-29",
   "rut6-30"
  ],
  "differ": "Suraj Prakash has one bedāvā here and another, by the Sikhs of the Majha, near Khidrana. Guru Kian Sakhian has only the one near Khidrana.",
  "part": "leaving",
  "src": [
   "sukha 159"
  ],
  "gu": "ਅਸ ਗੁਰ ਕੋ ਕਯੋਂ ਕਰਿ ਤਜਿ ਜਾਈਂ।"
 },
 {
  "id": "leaving",
  "year": "1704",
  "short": "Leaving",
  "title": "The Guru leaves Anandpur",
  "date": "A night in December 1704",
  "at": "sisganj",
  "map": "town",
  "text": "The people go first, then the Guru's mother and his two younger sons. The Guru prays at the shrine of Guru Tegh Bahadur, and rides out last. The oath is broken in the dark.",
  "quote": [
   "What could be done now? They had left the fort, and come. / There was nothing for it but to turn, and fight.",
   "rut6-31",
   38
  ],
  "read": [
   "rut6-31"
  ],
  "part": "leaving",
  "src": [
   "gks 78",
   "sukha 161, 162"
  ],
  "gu": "ਅਬਿ ਕਯਾ ਹੋਇ ਛੋਰਿ ਗਢ ਧਾਏ। / ਲਰਿਬੇ ਸਨਮੁਖ ਹੀ ਬਨਿ ਆਏ ॥੩੮॥"
 },
 {
  "id": "sarsa",
  "year": "1704",
  "short": "Sarsa",
  "title": "The family is parted at the Sarsa",
  "date": "December 1704, before dawn",
  "at": "sarsa",
  "map": "near",
  "text": "Bhai Jiwan Singh holds the river bank until he and his men are martyred. Mata Gujri and the two younger Sahibzade are parted from the Guru. He goes on to Kotla Nihang with the two elder ones.",
  "quote": [
   "For a time Jiwan Singh's arrows turned everything black as night.",
   "gks-79"
  ],
  "read": [
   "gks-79"
  ],
  "part": "leaving",
  "src": [
   "sukha 162"
  ],
  "gu": "ਜੀਵਨ ਸਿੰਘ ਕੇ ਤੀਰਾਂ ਏਕ ਦਫ਼ਾ ਕਾਲੀ ਬੋਲੀ ਅੰਧੇਰੀ ਲਾਇ ਦਈ।"
 },
 {
  "id": "chamkaur",
  "year": "1704",
  "short": "Chamkaur",
  "title": "The battle of Chamkaur",
  "date": "December 1704",
  "at": "chamkaur",
  "via": [
   "kotla"
  ],
  "map": "near",
  "text": "The Guru and about forty Singhs fight a whole army from a small mud fort. The Singhs go out a few at a time. The two elder Sahibzade are martyred.",
  "quote": [
   "\"Win the high place, and be dear to my heart.\"",
   "rut6-39",
   9
  ],
  "read": [
   "rut6-34",
   "rut6-35",
   "rut6-37",
   "rut6-39"
  ],
  "differ": "Suraj Prakash calls the second son, who is martyred here, Zorawar Singh. Guru Kian Sakhian calls him Jujhar Singh, and gives the name Zorawar Singh to the elder of the two at Sirhind.",
  "part": "leaving",
  "src": [
   "sukha 164 to 168",
   "koer 172 to 178"
  ],
  "gu": "ਸ਼ੁਭ ਪਦ ਪਾਵਹੁ। / ਮਮ ਮਨ ਭਾਵਹੁ ॥੯॥"
 },
 {
  "id": "khalsa-guru",
  "year": "1704",
  "short": "The Five",
  "title": "The Khalsa is made Guru",
  "date": "The same night",
  "at": "chamkaur",
  "map": "near",
  "text": "Five Singhs are left. The Guru gives them the guruship and walks round them three times. They ask him to go, for the sake of the Panth, and he leaves in the dark.",
  "quote": [
   "\"I am present always in the Five. Where five come together, they are the pir of pirs.\"",
   "rut6-41",
   2
  ],
  "read": [
   "rut6-41",
   "gks-80"
  ],
  "part": "leaving",
  "src": [
   "sukha 169"
  ],
  "gu": "ਪੰਚਹੁਂ ਮਹਿਂ ਨਿਤ ਵਰਤਤਿ ਮੈਂ ਹੌਂ ਪੰਚ ਮਿਲਹਿਂ ਸੇ ਪੀਰਨ ਪੀਰ ॥੨॥"
 },
 {
  "id": "machhiwara",
  "year": "1704",
  "short": "Machhiwara",
  "title": "Machhiwara",
  "date": "December 1704",
  "at": "machhiwara",
  "map": "near",
  "text": "Two Pathan brothers, Ghani Khan and Nabi Khan, bring the Guru here before daylight, dressed in blue. Four Sikhs find him, and he comforts them.",
  "quote": [
   "\"Brother Sikhs! What is willed cannot be wiped away; it cannot be undone.\"",
   "gks-81"
  ],
  "read": [
   "gks-80",
   "gks-81",
   "shabad-hazare"
  ],
  "part": "leaving",
  "src": [
   "sukha 173 to 175",
   "mahima 59 to 62"
  ],
  "gu": "ਭਾਈ ਸਿਖੋ! ਭਾਣਾ ਅਮਿਟ ਹੈ, ਮਿਟ ਨਹੀਂ ਸਕਦਾ।"
 },
 {
  "id": "sirhind",
  "year": "1704",
  "short": "Sirhind",
  "title": "The younger Sahibzade at Sirhind",
  "date": "December 1704",
  "at": "sirhind",
  "branch": {
   "from": "sarsa",
   "via": [
    "kheri",
    "morinda"
   ]
  },
  "map": "near",
  "text": "Mata Gujri and the two boys are betrayed at Kheri and taken to Sirhind. The boys will not give up their dharam, and Wazir Khan has them martyred. Mata Gujri dies the same day.",
  "quote": [
   "\"'This is the way that has come down in our line: / we give the head, and the dharam does not go.'\"",
   "rut6-51",
   40
  ],
  "read": [
   "rut6-50",
   "rut6-51",
   "rut6-52"
  ],
  "differ": "Suraj Prakash says they were martyred with a sword. Guru Kian Sakhian, and the story most Sikhs know, says they were bricked up in a wall.",
  "part": "leaving",
  "src": [
   "sukha 171",
   "koer 182 to 184",
   "mahima 57"
  ],
  "gu": "ਹਮਰੇ ਬੰਸ ਰੀਤਿ ਇਮ ਆਈ। / ਸੀਸ ਦੇਤਿ ਪਰ ਧਰਮ ਨ ਜਾਈ।"
 },
 {
  "id": "rai-kalla",
  "year": "1704",
  "short": "The news",
  "title": "The news reaches the Guru",
  "date": "End of December 1704",
  "at": "jattpura",
  "map": "punjab",
  "text": "Rai Kalla, the Muslim chief of Raikot, takes the Guru in and sends his man Mahi to Sirhind. As Mahi tells him of the deaths, the Guru digs up a plant by the root.",
  "quote": [
   "\"As its root is cut and torn up, / so will the whole root of the Turks be destroyed.\"",
   "rut6-52",
   48
  ],
  "read": [
   "rut6-50",
   "rut6-51",
   "rut6-52",
   "gks-84"
  ],
  "part": "leaving",
  "src": [],
  "gu": "ਜਿਮ ਇਸ ਕੀ ਜੜ ਕਾਟਿ ਉਖਾਰੀ। / ਤਥਾ ਤੁਰਕ ਕੀ ਬਿਨਸਹਿ ਸਾਰੀ ॥੪੮॥"
 },
 {
  "id": "zafarnama",
  "year": "1705",
  "short": "Zafarnama",
  "title": "The Zafarnama is written",
  "date": "Early 1705",
  "at": "dina",
  "map": "punjab",
  "text": "From Dina, near Kangar, the Guru writes to Aurangzeb in Persian verse. He tells him that he broke his oath, and calls him to come and meet him.",
  "quote": [
   "What of it, that four children have been killed, / when the coiled snake is still left?",
   "zafarnama",
   78
  ],
  "read": [
   "zafarnama"
  ],
  "part": "malwa",
  "src": [
   "gks 85",
   "sukha 179",
   "koer 188"
  ],
  "differ": "Guru Kian Sakhian agrees that it was written at Dina. Sainapat says that the letter was sent after the battle at Khidrana.",
  "gu": "ਚਿਹਾ ਸ਼ੁਦ ਕਿ ਚੂੰ ਬੱਚਗਾਂ ਕੁਸ਼ਤਹ ਚਾਰ ॥ / ਕਿ ਬਾਕੀ ਬਿਮਾਂਦਸਤ ਪੇਚੀਦਾ ਮਾਰ ॥੭੮॥"
 },
 {
  "id": "kot-kapura",
  "year": "1705",
  "short": "Kot Kapura",
  "title": "Kapura will not give his fort",
  "date": "Early 1705",
  "at": "kotkapura",
  "map": "punjab",
  "text": "The army is coming, and the Guru asks Kapura for his fort, to make a stand. Kapura is afraid of the Turks and refuses.",
  "quote": [
   "\"Give me the fort, to make war on the Turks, / and you will see a terrible battle.\"",
   "ayan1-4",
   30
  ],
  "read": [
   "ayan1-4"
  ],
  "part": "malwa",
  "src": [
   "gks 88",
   "sukha 181",
   "koer 193"
  ],
  "gu": "ਤੁਰਕਨ ਸੰਗ ਜੰਗ ਕੇ ਕਾਰਨ। / ਦੇਹੁ ਦੁਰਗ ਦੇਖਹੁ ਦਲ ਦਾਰੁਨ ॥੩੦॥"
 },
 {
  "id": "muktsar",
  "year": "1705",
  "short": "Muktsar",
  "title": "The forty come back",
  "date": "Early 1705",
  "at": "muktsar",
  "map": "punjab",
  "text": "Sikhs of the Majha give the Guru up in writing, and then turn back. With Mai Bhago they fight Wazir Khan at the pool of Khidrana. Mahan Singh, dying, asks for one gift, and the Guru tears up the paper.",
  "quote": [
   "\"If you wish to give a gift to me, / then say, 'I have joined what was broken.'\"",
   "ayan1-12",
   31
  ],
  "read": [
   "ayan1-8",
   "ayan1-9",
   "ayan1-10",
   "ayan1-11",
   "ayan1-12"
  ],
  "differ": "The Bhatt Vahis give 29 December 1705. The local tradition gives a day in spring. The mela is held at Maghi, in the middle of January.",
  "part": "malwa",
  "src": [
   "gks 90 to 92",
   "sukha 182",
   "koer 194 to 197"
  ],
  "gu": "ਜੋ ਮੁਝ ਕੌ ਦੈਬੌ ਬਰ ਚਹੋ। / ਟੂਟੀ ਮੇਲ ਲੇਹੁਂ ਬਚ ਕਹੋ ॥੩੧॥"
 },
 {
  "id": "brars",
  "year": "1705",
  "short": "The Brars",
  "title": "The Brars ask for their pay",
  "date": "1705",
  "at": "chhatiana",
  "map": "punjab",
  "text": "The Brars stop the road until they are paid. The Guru offers them sikhī or money, and they take the money. Only Dan Singh asks for sikhī.",
  "quote": [
   "\"You have kept the seed of sikhī.\"",
   "ayan1-17",
   28
  ],
  "read": [
   "ayan1-16",
   "ayan1-17"
  ],
  "part": "malwa",
  "src": [
   "gks 95",
   "sukha 185"
  ],
  "gu": "ਸਿੱਖੀ ਕੋ ਬੀਰਜ ਤੈਂ ਰਾਖਯੋ ॥੨੮॥"
 },
 {
  "id": "talwandi",
  "year": "1705–06",
  "short": "Talwandi Sabo",
  "title": "Dalla and the new guns",
  "date": "1705 or 1706",
  "at": "talwandi",
  "map": "punjab",
  "text": "Dalla is proud of his fighters. The Guru asks for two of them, to try a new gun on, and none will come. Two of his own Sikhs run up and quarrel over who will stand in front of it.",
  "quote": [
   "\"Look, Dalla! It was heroes like these / that I had beside me, to make war.\"",
   "ayan1-19",
   57
  ],
  "read": [
   "ayan1-19"
  ],
  "part": "malwa",
  "src": [
   "gks 98",
   "sukha 186"
  ],
  "gu": "ਦੇਖਹੁ ਡੱਲਾ ਇਨ ਸਮ ਬੀਰ। / ਜੰਗ ਕਰਨ ਹਿਤ ਹਮਰੇ ਤੀਰ।"
 },
 {
  "id": "talwandi-stay",
  "part": "malwa",
  "year": "1706",
  "short": "Damdama",
  "title": "Nine months at Talwandi Sabo",
  "date": "1706",
  "at": "talwandi",
  "map": "punjab",
  "text": "Mata Sundari and Mata Sahib Devan come from Delhi, and ask where the four sons are. Bhai Mani Singh comes from Amritsar. Hundreds take amrit at Vaisakhi, Dalla among them. The place is now called Damdama.",
  "read": [],
  "src": [
   "gks 99 to 103",
   "sukha 186 to 191"
  ],
  "differ": "A letter from the Guru to Bhai Rupa, dated 21 October 1706, asks four Sikhs to send a bullock each for the journey south."
 },
 {
  "id": "naraina",
  "year": "1706–07",
  "short": "Naraina",
  "title": "At the shrine of Dadu",
  "date": "Winter of 1706–07",
  "at": "naraina",
  "via": [
   "nohar"
  ],
  "map": "india",
  "text": "On the road south the Guru salutes Dadu's shrine with his bow. The Khalsa says this broke the rahit, and he gladly pays the tankhāh they name.",
  "quote": [
   "Then the Treasure of Mercy was glad at heart. / The Khalsa has now become watchful.",
   "ayan1-36",
   48
  ],
  "read": [
   "ayan1-36"
  ],
  "differ": "Suraj Prakash puts this on the way south, before Aurangzeb's death. Guru Kian Sakhian puts it later in 1707, after the battle of Jajau.",
  "part": "south",
  "src": [
   "gks 105, 106",
   "sukha 193"
  ],
  "gu": "ਰਿਦੇ ਪ੍ਰਸੰਨ ਕ੍ਰਿਪਾ ਨਿਧਿ ਤਬੈ। / ਭਯੋ ਸੁਚੇਤ ਖਾਲਸਾ ਅਬੈ ॥੪੮॥"
 },
 {
  "id": "news",
  "part": "south",
  "year": "1707",
  "short": "Aurangzeb",
  "title": "News that Aurangzeb is dead",
  "date": "Early 1707",
  "at": "baghaur",
  "map": "india",
  "text": "Aurangzeb has read the Zafarnama and sent word that he will meet the Guru. The Guru is on his way when he hears that the emperor died on 20 February 1707.",
  "read": [],
  "src": [
   "gks 104",
   "sukha 196",
   "koer 211"
  ]
 },
 {
  "id": "jajau",
  "part": "south",
  "year": "1707",
  "short": "Jajau",
  "title": "The battle for the throne",
  "date": "June 1707",
  "at": "agra",
  "map": "india",
  "via": [
   "delhi"
  ],
  "text": "Aurangzeb's sons fight for his throne at Jajau, near Agra. Prince Muazzam asks the Guru for help, and wins. He is now called Bahadur Shah.",
  "read": [],
  "src": [
   "gks 104",
   "sukha 198 to 201",
   "koer 216 to 222"
  ]
 },
 {
  "id": "agra-meeting",
  "part": "south",
  "year": "1707",
  "short": "The court",
  "title": "The Guru at the emperor's court",
  "date": "July and August 1707",
  "at": "agra",
  "map": "india",
  "text": "The Guru goes to Bahadur Shah's court at Agra with his weapons on. The court record of 4 August 1707 says that he was given a robe and a jewelled medallion.",
  "read": [],
  "src": [
   "sukha 207",
   "koer 231 to 235"
  ],
  "differ": "In a letter of 2 October 1707 the Guru tells the sangat of Khara about this meeting, and says that he will soon come home to Kahlur."
 },
 {
  "id": "bahadur-shah",
  "year": "1707",
  "short": "Bahadur Shah",
  "title": "Bahadur Shah goes back on his word",
  "date": "1707",
  "at": "agra",
  "map": "india",
  "text": "Aurangzeb is dead, and the Guru has helped Bahadur Shah win the throne. He now asks for the men who martyred the Sahibzade. The Shah says to wait one year.",
  "quote": [
   "\"Now I shall make one Sikh, / and I shall give him power, and make it grow in the world.\"",
   "ayan1-51",
   34
  ],
  "read": [
   "ayan1-51"
  ],
  "differ": "The reading does not name the place. It is shown at Agra because it comes soon after the chapters where they meet there.",
  "part": "south",
  "src": [],
  "gu": "ਅਬਿ ਇਕ ਐਸੋ ਸਿੱਖ ਬਨਾਵੌਂ। / ਜਗ ਮਹਿਂ ਦੇ ਕਰਿ ਤੇਜ ਬਧਾਵੌਂ ॥੩੪॥"
 },
 {
  "id": "chittor",
  "part": "south",
  "year": "1708",
  "short": "Chittor",
  "title": "The fight at Chittor",
  "date": "Early 1708",
  "at": "chittor",
  "map": "india",
  "text": "The Guru travels with the emperor's camp. An adopted son of the Guru, also called Zorawar Singh, goes to see the fort of Chittor with about twenty Singhs. The guards stop them, and all are martyred.",
  "read": [],
  "src": [
   "gks 107",
   "sukha 216"
  ]
 },
 {
  "id": "burhanpur",
  "part": "south",
  "year": "1708",
  "short": "Burhanpur",
  "title": "Burhanpur",
  "date": "Summer 1708",
  "at": "burhanpur",
  "map": "india",
  "text": "The Guru stays in Burhanpur for some time. The emperor goes on to Hyderabad to fight his brother. The Guru no longer trusts his promises, and goes to Nanded.",
  "read": [],
  "src": [
   "gks 108",
   "sukha 218, 219"
  ]
 },
 {
  "id": "banda",
  "part": "south",
  "year": "1708",
  "short": "Banda Singh",
  "title": "Madho Das becomes Banda Singh",
  "date": "September 1708",
  "at": "nanded",
  "map": "india",
  "text": "At Nanded the Guru sits on the bed of a sadhu called Madho Das, who is known for his magic. The magic does nothing. Madho Das bows and takes amrit. As Banda Singh he goes to Punjab with five arrows, a flag and a few Singhs.",
  "read": [],
  "src": [
   "gks 110, 111",
   "mahima 66, 67"
  ]
 },
 {
  "id": "dagger",
  "year": "1708",
  "short": "The dagger",
  "title": "The dagger",
  "date": "September 1708",
  "at": "nanded",
  "map": "india",
  "text": "At Nanded a young Pathan, Gul Khan, sits with the Guru, who urges him to take revenge for his father. He strikes three times, and the Guru kills him.",
  "quote": [
   "\"The son who takes revenge for his father / has paid what he owes.\"",
   "ayan2-18",
   36
  ],
  "read": [
   "ayan2-18"
  ],
  "part": "south",
  "src": [
   "gks 111",
   "koer 249 to 252",
   "mahima 72"
  ],
  "differ": "The records of the Mughal court give the Pathan's name as Jamshed Khan.",
  "gu": "ਪਿਸਰ ਪਦਰ ਕੋ ਬਦਲਾ ਲੇਵੈ। / ਹੱਕ ਉਤਾਰ ਆਪਨੋ ਦੇਵੈ ॥੩੬॥"
 },
 {
  "id": "joti-jot",
  "year": "1708",
  "short": "Joti jot",
  "title": "The Guru's last teaching",
  "date": "7 October 1708",
  "at": "nanded",
  "map": "india",
  "text": "The Guru calls everyone to a great feast and tells them not to grieve. In the night he goes to the pyre himself.",
  "quote": [
   "\"Those in whose heart love and devotion spring up / have the Satguru with them, close as their own limbs.\"",
   "ayan2-21",
   41
  ],
  "read": [
   "ayan2-21",
   "ayan2-24"
  ],
  "part": "south",
  "src": [
   "gks 112",
   "koer 260 to 265",
   "mahima 74"
  ],
  "differ": "Guru Kian Sakhian says that the Guru placed five paise and a coconut before the Granth Sahib, and made it the Guru. Mahima Prakash also says that the Granth Sahib now has his place.",
  "gu": "ਉਪਜਹਿ ਪ੍ਰੇਮ ਭਾਉ ਮਨ ਜਾਂ ਕੇ। / ਅੰਗ ਸੰਗ ਸਤਿਗੁਰ ਹੈਂ ਤਾਂ ਕੇ।"
 }
];

const READINGS = {
 "ayan1-10": "The Battle of Muktsar",
 "ayan1-11": "Wazir Khan Turns Back Without Water",
 "ayan1-12": "Mahan Singh Asks for One Thing",
 "ayan1-16": "The Brars Stop the Road",
 "ayan1-17": "Dan Singh Chooses Sikhi",
 "ayan1-19": "Dalla and the New Guns",
 "ayan1-36": "At the Shrine of Dadu",
 "ayan1-4": "Kapura Is Offered a Kingdom",
 "ayan1-51": "The Shah Goes Back on His Word",
 "ayan1-8": "The Sikhs of the Majha Write the Bedāvā",
 "ayan1-9": "The Forty Turn Back",
 "ayan2-18": "The Dagger",
 "ayan2-21": "The Guru's Teaching before He Leaves",
 "ayan2-24": "The Guru Goes to Baikunth",
 "bn-10": "The Coming of the Khanzada",
 "bn-11": "The Battle with Husaini",
 "bn-12": "The Battle of Jujhar Singh",
 "bn-13": "The Coming of the Shahzada and the Ahdis",
 "bn-14": "The Prayer to Sarab Kal",
 "bn-7": "The Telling of the Poet's Birth",
 "bn-8": "The Battle of Bhangani",
 "bn-9": "The Battle of Nadaun",
 "gks-69": "The oath on the cow",
 "gks-70": "The battles of Nirmohgarh",
 "gks-71": "At Basali",
 "gks-72": "Back at Anandpur",
 "gks-73": "Hola Mahalla",
 "gks-75": "Devki Das the Brahmin, and the battle of Anandpur",
 "gks-79": "Bhai Bachittar Singh, and the battle of Chamkaur",
 "gks-80": "Bhai Sant Singh is given the plume",
 "gks-81": "Bhai Bachittar Singh at Kotla Nihang",
 "gks-84": "Rai Kalha and Alam Khan",
 "rut1-24": "Having the Ranjit Nagara made",
 "rut1-25": "The discussion at home; the Ranjit Nagara",
 "rut1-3": "The cremation of the head at Anandpur",
 "rut1-31": "Bhim Chand's Envoy Comes to Ask for the Elephant",
 "rut1-32": "The Envoy Goes Back",
 "rut1-39": "Kesri Chand and Pamma Come to Anandpur",
 "rut1-4": "The yagya performed",
 "rut1-40": "Kesari Chand and Pamma Disgraced",
 "rut1-41": "The Hill Rajas Gather and Take Counsel",
 "rut1-5": "The tying of the dastār",
 "rut2-48": "Sangatia Singh Comes to Make Peace Between Gopal and Husaini",
 "rut2-49": "Husaini Slain and Gupal's Victory; the Birth of Jujhar Singh",
 "rut3-1": "The Guru Tests the Brahmins",
 "rut3-12": "The Brahmin Who Was Not Called",
 "rut3-15": "The Deceit of Cheto the Masaṅd",
 "rut3-16": "Cheto the Masaṅd Is Found Out and Punished",
 "rut3-17": "The Guru Asks for a Head",
 "rut3-18": "The Five Beloved",
 "rut3-19": "The Amrit of the Khalsa",
 "rut3-2": "The Saṅgat Gathers for Hola",
 "rut3-20": "The Guru Takes Amrit from the Five",
 "rut3-21": "The Khalsa Grows",
 "rut3-22": "The Donkey in the Lion's Skin",
 "rut3-23": "The Punishing of the Village of Nuh",
 "rut3-27": "Bhai Nand Lal Ji and the Holi at Anandpur",
 "rut3-3": "The Guru Tells the Saṅgat to Bear Arms",
 "rut3-33": "What the Guru Said About Holi",
 "rut4-1": "The Khalsa Rides Out for Fodder",
 "rut4-22": "Duni Chand Loses Heart",
 "rut4-23": "Duni Chand Runs Away",
 "rut4-24": "The Death of Duni Chand",
 "rut4-25": "Two Singhs Are Chosen",
 "rut4-26": "Bachittar Singh and the Elephant",
 "rut4-27": "Udai Singh and Kesri Chand",
 "rut4-32": "The Dussehra Festival",
 "rut4-4": "The Lion Leaves the Forest",
 "rut4-8": "The Challenge of Painda Khan",
 "rut4-9": "One Arrow",
 "rut5-22": "The Treasure Given to the Satluj",
 "rut6-18": "Bhai Kanhaiya Gives Water",
 "rut6-25": "Mata Gujri Speaks for the Hungry",
 "rut6-28": "The Envoys and Mata Gujri",
 "rut6-29": "Seven Days More",
 "rut6-3": "Said Khan Lays Down His Arms",
 "rut6-30": "The Bedāvā Is Written",
 "rut6-31": "Leaving Anandpur",
 "rut6-34": "The Coming to Chamkaur",
 "rut6-35": "Chamkaur Surrounded",
 "rut6-37": "The Singhs Go Out from the Gaṛhī",
 "rut6-39": "The Battle of Ajit Singh",
 "rut6-41": "The Khalsa Is Made Guru, and the Guru Leaves Chamkaur",
 "rut6-50": "Mata Gujri and the Sahibzade Are Taken to Sirhind",
 "rut6-51": "The Words of the Sahibzade",
 "rut6-52": "The Shaheedi of the Younger Sahibzade",
 "shabad-hazare": "Shabad Hazare Patshahi 10",
 "zafarnama": "Zafarnama"
};
