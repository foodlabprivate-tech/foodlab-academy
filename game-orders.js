// Игра «Собери заказ»: полка ингредиентов и 10 заказов.
// Состав блюд взят из тех.карт Академии. Зоны: main — в блюдо/бокс, side — отдельно (соусник, контейнер),
// drink — напитки и добавки к заказу.
window.FL_GAME_SHELF = [
  { tab: 'Яйца и завтрак', tabId: 'Telur & sarapan', tabEn: 'Eggs & breakfast', items: [
    ['fried-egg', '🍳', 'Яичница (1 яйцо)', 'Telur ceplok (1 butir)', 'Fried egg (1 egg)'], ['poached-egg', '🥚', 'Яйцо пашот', 'Telur poached', 'Poached egg'], ['yolk', '🟡', 'Яичный желток', 'Kuning telur', 'Egg yolk'],
    ['bacon', '🥓', 'Бекон (ломтик)', 'Bacon (1 lembar)', 'Bacon (1 slice)'], ['hashbrown', '🥔', 'Хашбраун', 'Hash brown', 'Hash brown'], ['pancake', '🥞', 'Панкейк', 'Pancake', 'Pancake'],
    ['toast', '🍞', 'Тост', 'Roti panggang', 'Toast'], ['sourdough', '🥖', 'Хлеб на закваске', 'Roti sourdough', 'Sourdough bread'], ['cream-cheese', '🧈', 'Сливочный сыр', 'Cream cheese', 'Cream cheese'],
    ['avocado-mash', '🥑', 'Пюре из авокадо', 'Alpukat tumbuk', 'Avocado mash'], ['parsley', '🌿', 'Петрушка', 'Peterseli', 'Parsley']
  ]},
  { tab: 'Мясо и рыба', tabId: 'Daging & ikan', tabEn: 'Meat & fish', items: [
    ['chicken-thigh', '🍗', 'Куриные бёдра гриль', 'Paha ayam panggang', 'Grilled chicken thigh'], ['chicken-breast', '🍗', 'Куриная грудка гриль', 'Dada ayam panggang', 'Grilled chicken breast'], ['chicken-boiled', '🍖', 'Курица отварная', 'Ayam rebus', 'Boiled chicken'],
    ['strips', '🍤', 'Стрипсы (8 шт)', 'Chicken strips (8 pcs)', 'Chicken strips (8 pcs)'], ['salmon-steamed', '🐟', 'Лосось на пару', 'Salmon kukus', 'Steamed salmon'], ['salmon-smoked', '🍣', 'Копчёный лосось', 'Salmon asap', 'Smoked salmon']
  ]},
  { tab: 'Овощи и гарнир', tabId: 'Sayur & lauk', tabEn: 'Veg & sides', items: [
    ['shawarma-salad', '🥬', 'Салат для шаурмы', 'Salad untuk shawarma', 'Shawarma salad'], ['cucumber', '🥒', 'Огурец', 'Mentimun', 'Cucumber'], ['baby-cucumber', '🥒', 'Мини-огурцы', 'Mentimun mini', 'Baby cucumber'],
    ['tomato', '🍅', 'Помидор', 'Tomat', 'Tomato'], ['cherry', '🍒', 'Помидоры черри', 'Tomat ceri', 'Cherry tomatoes'], ['lettuce', '🥬', 'Листовой салат', 'Selada', 'Lettuce'],
    ['iceberg', '🥗', 'Салат айсберг', 'Selada iceberg', 'Iceberg lettuce'], ['romano', '🥗', 'Салат романо', 'Selada romaine', 'Romaine lettuce'], ['rucola', '🌱', 'Руккола', 'Arugula', 'Arugula'],
    ['avocado', '🥑', 'Авокадо', 'Alpukat', 'Avocado'], ['edamame', '🫛', 'Эдамаме', 'Edamame', 'Edamame'], ['corn', '🌽', 'Сладкая кукуруза', 'Jagung manis', 'Sweet corn'],
    ['broccoli', '🥦', 'Брокколи', 'Brokoli', 'Broccoli'], ['mushroom', '🍄', 'Жареные грибы', 'Jamur tumis', 'Sautéed mushrooms'], ['baby-potato', '🥔', 'Молодой картофель', 'Kentang baby', 'Baby potatoes'],
    ['onion', '🧅', 'Лук', 'Bawang bombay', 'Onion'], ['fried-onion', '🧅', 'Жареный лук', 'Bawang goreng', 'Fried onion'], ['rice', '🍚', 'Отварной рис', 'Nasi putih', 'Steamed rice']
  ]},
  { tab: 'Тесто, паста, сыр', tabId: 'Adonan, pasta, keju', tabEn: 'Dough, pasta, cheese', items: [
    ['lavash', '🫓', 'Лаваш', 'Lavash', 'Lavash'], ['dough', '⚪', 'Тесто для пиццы', 'Adonan pizza', 'Pizza dough'], ['spaghetti', '🍝', 'Спагетти', 'Spaghetti', 'Spaghetti'],
    ['mozzarella', '🧀', 'Моцарелла (порция)', 'Mozzarella (1 porsi)', 'Mozzarella (1 portion)'], ['parmesan', '🧀', 'Пармезан', 'Parmesan', 'Parmesan'], ['cream', '🥛', 'Сливки', 'Krim', 'Cream'],
    ['croutons', '🍞', 'Сухари', 'Crouton', 'Croutons'], ['oregano', '🌿', 'Орегано', 'Oregano', 'Oregano'], ['basil', '🌱', 'Базилик', 'Basil', 'Basil']
  ]},
  { tab: 'Соусы', tabId: 'Saus', tabEn: 'Sauces', items: [
    ['white-sauce', '🥣', 'Белый соус (шаурма)', 'Saus putih (shawarma)', 'White sauce (shawarma)'], ['pizza-sauce', '🥫', 'Томатный соус для пиццы', 'Saus tomat pizza', 'Pizza tomato sauce'], ['caesar', '🥣', 'Заправка «Цезарь»', 'Dressing Caesar', 'Caesar dressing'],
    ['teriyaki', '🍯', 'Соус терияки', 'Saus teriyaki', 'Teriyaki sauce'], ['honey-mustard', '🍯', 'Медово-горчичный соус', 'Saus honey mustard', 'Honey mustard sauce'], ['soy', '🫙', 'Соевый соус', 'Kecap asin', 'Soy sauce'],
    ['olive-oil', '🫒', 'Оливковое масло', 'Minyak zaitun', 'Olive oil'], ['sesame', '⚫', 'Кунжут', 'Wijen', 'Sesame'], ['chili', '🌶️', 'Острый соус', 'Saus pedas', 'Hot sauce']
  ]},
  { tab: 'Напитки', tabId: 'Minuman', tabEn: 'Drinks', items: [
    ['cappuccino', '☕', 'Капучино', 'Cappuccino', 'Cappuccino'], ['latte', '☕', 'Латте', 'Latte', 'Latte'], ['americano', '☕', 'Американо', 'Americano', 'Americano'],
    ['orange-juice', '🧃', 'Апельсиновый сок', 'Jus jeruk', 'Orange juice'], ['cola', '🥤', 'Coca-Cola', 'Coca-Cola', 'Coca-Cola'], ['sprite', '🥤', 'Sprite', 'Sprite', 'Sprite'],
    ['sugar', '🍬', 'Сахар (пакетик)', 'Gula (1 sachet)', 'Sugar (1 sachet)']
  ]}
];

// need: { зона: { id: количество } }; no: что нельзя класть; tip: разбор после проверки
window.FL_GAME_ORDERS = [
  { brand: 'only-eggs', brandName: 'Only Eggs', app: 'GrabFood', id: 'GF-1042', noteEn: 'Cappuccino without sugar please 🙏', tipId: "American Breakfast menurut resep: 2 telur, 2 lembar bacon, hash brown, 2 pancake, roti panggang dan peterseli. Tamu minta cappuccino tanpa gula — sachet gula jangan dimasukkan.", tipEn: "American Breakfast per the recipe: 2 eggs, 2 bacon slices, hash brown, 2 pancakes, toast and parsley. The guest asked for cappuccino without sugar — no sugar sachet.",
    lines: ['1× American Breakfast', '1× Cappuccino'], note: 'Cappuccino tanpa gula ya kak 🙏', noteRu: 'Капучино без сахара',
    need: { main: { 'fried-egg': 2, bacon: 2, hashbrown: 1, pancake: 2, toast: 1, parsley: 1 }, drink: { cappuccino: 1 } },
    no: ['sugar'],
    tip: 'American Breakfast по тех.карте: 2 яйца, 2 ломтика бекона, хашбраун, 2 панкейка, тост и петрушка. Гость попросил капучино без сахара — пакетик сахара не кладём.' },
  { brand: 'only-kebab', brandName: 'Only Kebab', app: 'GoFood', id: 'GO-2210', noteEn: 'No tomato', tipId: "Classic Shawarma: lavash, paha ayam panggang, saus putih, salad shawarma, mentimun dan tomat. Sesuai permintaan tamu, tomat tidak dipakai — sisanya sesuai resep.", tipEn: "Classic Shawarma: lavash, grilled chicken thigh, white sauce, shawarma salad, cucumber and tomato. The guest asked for no tomato — everything else as per the recipe.",
    lines: ['1× Classic Shawarma', '1× Coca-Cola'], note: 'Tanpa tomat', noteRu: 'Без помидора',
    need: { main: { lavash: 1, 'chicken-thigh': 1, 'white-sauce': 1, 'shawarma-salad': 1, cucumber: 1 }, drink: { cola: 1 } },
    no: ['tomato'],
    tip: 'Classic Shawarma: лаваш, куриные бёдра гриль, белый соус, салат для шаурмы, огурец и помидор. По просьбе гостя помидор убираем — остальное как в тех.карте.' },
  { brand: 'hey-pizza', brandName: 'Hey, Pizza!', app: 'GrabFood', id: 'GF-1077', noteEn: 'Extra mozzarella', tipId: "Margherita: adonan, saus tomat, mozzarella, oregano, basil, parmesan, minyak zaitun. «Extra keju» — mozzarella dobel: 2 porsi, bukan 1.", tipEn: "Margherita: dough, tomato sauce, mozzarella, oregano, basil, parmesan, olive oil. «Extra mozzarella» means a double portion: 2 instead of 1.",
    lines: ['1× Pizza Margherita'], note: 'Extra keju mozzarella', noteRu: 'Дополнительная моцарелла',
    need: { main: { dough: 1, 'pizza-sauce': 1, mozzarella: 2, oregano: 1, basil: 1, parmesan: 1, 'olive-oil': 1 } },
    no: [],
    tip: 'Margherita: тесто, томатный соус, моцарелла, орегано, базилик, пармезан, оливковое масло. «Extra keju» — двойная порция моцареллы: 2 порции вместо одной.' },
  { brand: 'hey-pasta', brandName: 'Hey, Pasta!', app: 'GoFood', id: 'GO-2234', noteEn: 'Parmesan on the side', tipId: "Carbonara: spaghetti, bacon, bawang bombay, krim, kuning telur, bawang goreng dan parmesan. «Dipisah» artinya terpisah: parmesan di wadah saus sendiri, bukan di atas pasta.", tipEn: "Carbonara: spaghetti, bacon, onion, cream, egg yolk, fried onion and parmesan. «On the side» means separately: parmesan goes in its own sauce cup, not on the pasta.",
    lines: ['1× Pasta Carbonara', '1× Orange Juice'], note: 'Parmesan dipisah', noteRu: 'Пармезан отдельно',
    need: { main: { spaghetti: 1, bacon: 1, onion: 1, cream: 1, yolk: 1, 'fried-onion': 1 }, side: { parmesan: 1 }, drink: { 'orange-juice': 1 } },
    no: [],
    tip: 'Carbonara: спагетти, бекон, лук, сливки, желток, жареный лук и пармезан. «Dipisah» — значит отдельно: пармезан кладём в отдельный соусник, а не на пасту.' },
  { brand: 'healthy-fit', brandName: 'Healthy Fit', app: 'GrabFood', id: 'GF-1103', noteEn: 'Sauce on the side please', tipId: "Chicken Poke Bowl: nasi, dada ayam panggang, selada, tomat ceri, mentimun mini, alpukat, edamame, jagung, wijen dan saus teriyaki. Sesuai permintaan, saus di wadah terpisah.", tipEn: "Chicken Poke Bowl: rice, grilled chicken breast, lettuce, cherry tomatoes, baby cucumber, avocado, edamame, corn, sesame and teriyaki sauce. As requested, the sauce goes in a separate cup.",
    lines: ['1× Chicken Poke Bowl'], note: 'Saus dipisah ya', noteRu: 'Соус отдельно',
    need: { main: { rice: 1, 'chicken-breast': 1, lettuce: 1, cherry: 1, 'baby-cucumber': 1, avocado: 1, edamame: 1, corn: 1, sesame: 1 }, side: { teriyaki: 1 } },
    no: [],
    tip: 'Chicken Poke Bowl: рис, куриная грудка гриль, листовой салат, черри, мини-огурцы, авокадо, эдамаме, кукуруза, кунжут и соус терияки. Соус по просьбе — в отдельный соусник.' },
  { brand: 'nutria', brandName: 'Nutria', app: 'GoFood', id: 'GO-2258', noteEn: "Chicken separately, I'll heat it up myself", tipId: "Nutria itu kembaran Healthy Fit, menunya sama. Caesar Chicken: iceberg, romaine, tomat ceri, dressing Caesar, parmesan, crouton dan dada ayam panggang. Ayam sesuai permintaan — di wadah terpisah.", tipEn: "Nutria is a twin brand of Healthy Fit, same dishes. Caesar Chicken: iceberg, romaine, cherry tomatoes, Caesar dressing, parmesan, croutons and grilled chicken breast. As requested, the chicken goes in a separate container.",
    lines: ['1× Caesar Chicken'], note: 'Ayam dipisah, mau dipanaskan sendiri', noteRu: 'Курицу отдельно — гость сам разогреет',
    need: { main: { iceberg: 1, romano: 1, cherry: 1, caesar: 1, parmesan: 1, croutons: 1 }, side: { 'chicken-breast': 1 } },
    no: [],
    tip: 'Nutria — тот же бренд-близнец Healthy Fit, блюда одинаковые. Caesar Chicken: айсберг, романо, помидоры черри, заправка «Цезарь», пармезан, сухари и куриная грудка гриль. Курицу по просьбе — в отдельный контейнер.' },
  { brand: 'fitbox', brandName: 'FitBox', app: 'GrabFood', id: 'GF-1131', noteEn: 'No potatoes, double broccoli', tipId: "Power Chicken Lunch: selada, arugula, dada ayam, kentang baby, brokoli, jamur, edamame dan saus honey mustard. Kentang tidak dipakai, brokoli — 2 porsi.", tipEn: "Power Chicken Lunch: lettuce, arugula, chicken breast, baby potatoes, broccoli, mushrooms, edamame and honey mustard sauce. No potatoes, broccoli — 2 portions.",
    lines: ['1× Power Chicken Lunch'], note: 'Tanpa kentang, brokoli double', noteRu: 'Без картофеля, двойная брокколи',
    need: { main: { lettuce: 1, rucola: 1, 'chicken-breast': 1, broccoli: 2, mushroom: 1, edamame: 1, 'honey-mustard': 1 } },
    no: ['baby-potato'],
    tip: 'Power Chicken Lunch: салат, руккола, куриная грудка, молодой картофель, брокколи, грибы, эдамаме и медово-горчичный соус. Картофель убираем, брокколи — две порции.' },
  { brand: 'pick-eat', brandName: 'Pick & Eat', app: 'GoFood', id: 'GO-2290', noteEn: 'Soy sauce on the side', tipId: "Di Pick & Eat tamu menyusun piringnya sendiri: masukkan persis yang ada di struk, dengan porsi dari konstruktor Pick & Eat. Kecap asin — terpisah di wadah saus.", tipEn: "At Pick & Eat the guest builds the plate: put exactly what is on the ticket, in the Pick & Eat portions. Soy sauce goes on the side in a sauce cup.",
    lines: ['Boiled rice 150 g', 'Steamed salmon 60 g', 'Avocado 100 g', 'Edamame 30 g', 'Sweet corn 50 g', 'Soy sauce 50 g'], note: 'Soy sauce dipisah', noteRu: 'Соевый соус отдельно',
    need: { main: { rice: 1, 'salmon-steamed': 1, avocado: 1, edamame: 1, corn: 1 }, side: { soy: 1 } },
    no: [],
    tip: 'В Pick & Eat гость собирает тарелку сам: кладём ровно то, что в чеке, и в порции из конструктора Pick & Eat. Соевый соус — отдельно в соусник.' },
  { brand: 'only-kebab', brandName: 'Only Kebab', app: 'GrabFood', id: 'GF-1164', noteEn: 'Spicy please, white sauce on the side', tipId: "Royal Size — shawarma yang sama, porsinya lebih besar. «Pedas» — tambah saus pedas, «saus putih dipisah» — saus putih di wadah terpisah. Jangan lupa chicken strips dan Sprite.", tipEn: "Royal Size is the same shawarma, just a bigger portion. «Spicy» — add hot sauce; «white sauce on the side» — in a separate cup. Don't forget the chicken strips and the Sprite.",
    lines: ['1× Royal Size Shawarma', '1× Chicken Strips', '1× Sprite'], note: 'Pedas ya, saus putih dipisah', noteRu: 'Острое, белый соус отдельно',
    need: { main: { lavash: 1, 'chicken-thigh': 1, 'shawarma-salad': 1, cucumber: 1, tomato: 1, chili: 1, strips: 1 }, side: { 'white-sauce': 1 }, drink: { sprite: 1 } },
    no: [],
    tip: 'Royal Size — та же шаурма, только больше порция. «Pedas» — добавить острый соус, «saus putih dipisah» — белый соус в отдельный соусник. Стрипсы и Sprite не забываем.' },
  { brand: 'egg-spot', brandName: 'The Egg Spot', app: 'GoFood', id: 'GO-2311', noteEn: 'Add 1 poached egg, 2 sugar sachets', tipId: "The Egg Spot adalah kembaran Only Eggs. Avocado Toast Salmon: roti sourdough, cream cheese, alpukat tumbuk, salmon asap dan telur poached. Tamu minta +1 telur — total 2. Untuk latte 2 sachet gula.", tipEn: "The Egg Spot is a twin brand of Only Eggs. Avocado Toast Salmon: sourdough, cream cheese, avocado mash, smoked salmon and poached egg. The guest asked for +1 egg — 2 in total. 2 sugar sachets with the latte.",
    lines: ['1× Avocado Toast Salmon', '1× Latte'], note: 'Tambah 1 telur poached, gula 2 sachet', noteRu: 'Добавить 1 яйцо пашот, 2 пакетика сахара',
    need: { main: { sourdough: 1, 'cream-cheese': 1, 'avocado-mash': 1, 'salmon-smoked': 1, 'poached-egg': 2 }, drink: { latte: 1, sugar: 2 } },
    no: [],
    tip: 'The Egg Spot — бренд-близнец Only Eggs. Avocado Toast Salmon: хлеб на закваске, сливочный сыр, пюре авокадо, копчёный лосось и яйцо пашот. Гость попросил +1 яйцо — всего 2. К латте 2 пакетика сахара.' }
];
