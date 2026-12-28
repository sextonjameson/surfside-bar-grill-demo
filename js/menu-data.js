/* Surfside Bar & Grill — menu data (real items & prices from surfsidebarandgrill.com)
   Shared by menu.html, order.html and index.html. */
(function () {
  'use strict';

  var SIDE_CHOICES = [
    { label: 'Surfside chips', price: 0 },
    { label: 'Cottage cheese', price: 0 },
    { label: 'Coleslaw', price: 0 },
    { label: 'Sub fries', price: 1 },
    { label: 'Sub onion rings', price: 2 },
    { label: 'Sub house salad', price: 3 }
  ];
  var CHEESES = ['American', 'Swiss', 'Cheddar', 'Bleu cheese crumbles', 'Habanero jack'];

  function side() { return { id: 'side', label: 'Choose your side', type: 'single', required: true, choices: SIDE_CHOICES }; }
  function gfBun() { return { id: 'bun', label: 'Bun', type: 'multi', choices: [{ label: 'Gluten free bun', price: 2 }] }; }
  function single(id, label, list, required) {
    return {
      id: id, label: label, type: 'single', required: required !== false,
      choices: list.map(function (c) { return typeof c === 'string' ? { label: c, price: 0 } : c; })
    };
  }
  function addOn(id, label, list) {
    return { id: id, label: label, type: 'multi', choices: list };
  }
  var ENTREE_SALAD = single('sidesalad', 'Add a side salad', [{ label: 'No thanks', price: 0 }, { label: 'Side Caesar salad', price: 4 }, { label: 'Side house salad', price: 4 }]);
  var TEMPS = single('temp', 'Temperature', ['Rare', 'Medium rare', 'Medium', 'Medium well', 'Well done']);

  var food = [
    {
      id: 'appetizers', name: 'Appetizers', short: 'Apps',
      items: [
        { id: 'potato-skins', name: 'Loaded Potato Skins', price: 12, desc: 'Fresh potato skins, cheddar cheese, bacon, green onion and sour cream drizzle' },
        { id: 'nachos', name: 'Surfside Nachos', price: 13, desc: 'Corn tortilla chips, cheese, tomatoes, onion and jalapeños served with salsa and sour cream', note: 'Add chicken or ground beef 2',
          opts: [single('protein', 'Add protein', [{ label: 'No protein', price: 0 }, { label: 'Add chicken', price: 2 }, { label: 'Add ground beef', price: 2 }])] },
        { id: 'buffalo-dip', name: 'Buffalo Chicken Dip', price: 13, desc: 'Oven baked buffalo chicken dip served warm with soft baked pretzels and tortilla chips' },
        { id: 'cheese-curds', name: 'Cheese Curds', price: 11, desc: 'Lightly breaded white cheddar cheese curds served with marinara' },
        { id: 'pickle-chips', name: 'Pickle Chips', price: 10, desc: 'Hand breaded and served with ranch dressing' },
        { id: 'quesadilla', name: 'Quesadilla', price: 13, desc: 'Choice of seasoned chicken or steak, bell peppers, onion and colby jack cheese served with salsa and sour cream',
          opts: [single('protein', 'Choose your protein', ['Seasoned chicken', 'Steak'])] },
        { id: 'lettuce-wraps', name: 'Chicken Lettuce Wraps', price: 13, desc: 'Diced grilled chicken breast, water chestnuts, carrots, green onion, crispy noodles and romaine lettuce served with peanut sauce' },
        { id: 'steak-bites', name: 'Steak Bites', price: 16, desc: 'Cooked to medium and served with creamy horseradish sauce', raw: true },
        { id: 'surfside-shrimp', name: 'Surfside Shrimp', price: 12, desc: 'Jumbo shrimp lightly breaded and fried tossed in your choice of garlic parmesan, sweet chili or buffalo sauce',
          opts: [single('sauce', 'Choose your sauce', ['Garlic parmesan', 'Sweet chili', 'Buffalo'])] },
        { id: 'bang-bang-app', name: 'Bang Bang Shrimp', price: 12, desc: 'Sautéed jumbo shrimp served with bang bang sauce' },
        { id: 'pretzels', name: 'Pretzels', price: 11, desc: 'Soft baked pretzels served warm with choice of beer cheese sauce or honey mustard',
          opts: [single('dip', 'Choose your dip', ['Beer cheese sauce', 'Honey mustard'])] },
        { id: 'green-beans', name: 'Szechuan Green Beans', price: 11, desc: 'Flash-fried green beans tossed in a spicy Szechuan sauce and topped with sesame seeds' },
        { id: 'basket', name: 'Basket', price: 7, priceLabel: 'Chips 7 · Fries 8 · Onion Rings 9', orderPrice: 'from $7', desc: 'A basket of Surfside chips, fries or onion rings',
          opts: [single('basket', 'Choose your basket', [{ label: 'Chips', price: 0 }, { label: 'Fries', price: 1 }, { label: 'Onion rings', price: 2 }])] }
      ]
    },
    {
      id: 'wings', name: 'Wings', short: 'Wings',
      intro: 'Traditional or boneless, tossed in sauce or dry rubbed.',
      items: [
        { id: 'wings', name: 'Traditional or Boneless Wings', price: 16,
          desc: 'Sauce: Garlic Parmesan, Sweet Chili, Buffalo, Texas BBQ, Garlic Habanero, Korean BBQ, Mango Habanero. Dry Rubbed: Whiskey Smoked, Cajun, Lemon Pepper, Jamaican Jerk',
          opts: [
            single('style', 'Wing style', ['Traditional', 'Boneless']),
            { id: 'flavor', label: 'Sauce or dry rub', type: 'single', required: true, groups: [
              { label: 'Sauce', choices: ['Garlic Parmesan', 'Sweet Chili', 'Buffalo', 'Texas BBQ', 'Garlic Habanero', 'Korean BBQ', 'Mango Habanero'] },
              { label: 'Dry rubbed', choices: ['Whiskey Smoked', 'Cajun', 'Lemon Pepper', 'Jamaican Jerk'] }
            ] }
          ] }
      ],
      sauces: ['Garlic Parmesan', 'Sweet Chili', 'Buffalo', 'Texas BBQ', 'Garlic Habanero', 'Korean BBQ', 'Mango Habanero'],
      rubs: ['Whiskey Smoked', 'Cajun', 'Lemon Pepper', 'Jamaican Jerk']
    },
    {
      id: 'flatbreds', name: 'Flatbreds', short: 'Flatbreds',
      items: [
        { id: 'fb-pepperoni', name: 'Pepperoni', price: 16, desc: 'Pepperoni, mozzarella and marinara', note: 'Add sausage 2',
          opts: [addOn('extra', 'Add-ons', [{ label: 'Add sausage', price: 2 }])] },
        { id: 'fb-bbq', name: 'BBQ Chicken', price: 16, desc: 'Chicken, bacon, red onion, mozzarella, BBQ sauce, ranch drizzle, green onion' },
        { id: 'fb-popper', name: 'Jalapeño Popper', price: 16, desc: 'Cream cheese, mozzarella, fresh jalapeños, bacon, sweet chili sauce', note: 'Add sausage 2',
          opts: [addOn('extra', 'Add-ons', [{ label: 'Add sausage', price: 2 }])] },
        { id: 'fb-margherita', name: 'Margherita', price: 16, desc: 'Fresh mozzarella, fresh tomatoes, garlic, basil and balsamic drizzle' }
      ]
    },
    {
      id: 'salads', name: 'Salads', short: 'Salads',
      intro: 'Add chicken 6 · shrimp 7 · tuna 10 · salmon 9 · steak 9',
      items: [
        { id: 'house-salad', name: 'House Salad', price: 8, desc: 'Romaine, tomatoes, carrots, shredded cheese and croutons' },
        { id: 'caesar', name: 'Classic Caesar', price: 11, desc: 'Romaine, parmesan cheese and croutons tossed with creamy Caesar dressing' },
        { id: 'hm-chicken-salad', name: 'Honey Mustard Chicken Salad', price: 17, desc: 'Crispy chicken, romaine, bacon, avocado, red onion, tomato and cheddar jack cheese tossed with honey mustard dressing' },
        { id: 'beet-salad', name: 'Beet Salad', price: 14, desc: 'Mixed greens, roasted beets, oranges, feta cheese, red onion and pistachios tossed with orange vinaigrette' },
        { id: 'chopped-salad', name: 'Chopped Chicken Salad', price: 17, desc: 'Grilled chicken, romaine, avocado, bacon, carrots and blue cheese crumbles tossed with mustard vinaigrette' },
        { id: 'sw-salad', name: 'Southwest Chicken Salad', price: 17, desc: 'Grilled chicken, romaine, cheddar jack cheese, avocado, corn salsa and tortilla strips tossed with Santa Fe ranch' }
      ],
      itemOpts: [addOn('protein', 'Add protein', [
        { label: 'Add chicken', price: 6 }, { label: 'Add shrimp', price: 7 }, { label: 'Add tuna', price: 10 },
        { label: 'Add salmon', price: 9 }, { label: 'Add steak', price: 9 }])]
    },
    {
      id: 'burgers', name: 'Burgers', short: 'Burgers',
      intro: '½ pound fresh steak burger. Served with choice of Surfside chips, cottage cheese or coleslaw.',
      note: 'Substitute fries 1 · onion rings 2 · house salad 3 · gluten free bun 2',
      raw: true,
      items: [
        { id: 'cheeseburger', name: 'Cheeseburger', price: 15, desc: 'Choice of American, Swiss, cheddar, bleu cheese crumbles, or habanero jack with lettuce, tomato and onion',
          opts: [single('cheese', 'Choose your cheese', CHEESES)] },
        { id: 'patty-melt', name: 'Patty Melt', price: 15, desc: 'Swiss and American cheese, sautéed onion on marble rye' },
        { id: 'texas-bbq', name: 'Texas BBQ Burger', price: 16, desc: 'Pecanwood smoked bacon, BBQ sauce, cheddar cheese and crispy fried onion' },
        { id: 'hangover', name: 'Hangover Burger', price: 17, desc: 'American cheese, hash browns, Pecanwood smoked bacon and a fried egg' },
        { id: 'pretzel-burger', name: 'Pretzel Burger', price: 15, desc: 'American cheese, beer cheese dipping sauce, lettuce, tomato, onion on a pretzel bun' },
        { id: 'popper-burger', name: 'Jalapeño Popper Burger', price: 15, desc: 'Pecanwood smoked bacon, sweet chili cream cheese, sweet chili sauce and fresh jalapeños' }
      ],
      itemOpts: [side(), gfBun()]
    },
    {
      id: 'handhelds', name: 'Handhelds', short: 'Handhelds',
      intro: 'Served with choice of Surfside chips, cottage cheese or coleslaw.',
      note: 'Substitute fries 1 · onion rings 2 · house salad 3',
      items: [
        { id: 'cuban', name: 'Cuban', price: 16, desc: 'Pulled pork, ham, habanero jack cheese, honey mustard and pickles on a hoagie roll' },
        { id: 'thai-wrap', name: 'Thai Chicken Wrap', price: 16, desc: 'Crispy chicken, carrots, cabbage, green onion and Thai peanut sauce wrapped in a flour tortilla' },
        { id: 'caesar-wrap', name: 'Caesar Wrap', price: 16, desc: 'Crispy chicken, romaine, croutons, parmesan cheese and creamy Caesar wrapped in a flour tortilla' },
        { id: 'walleye-sandwich', name: 'Walleye Sandwich', price: 18, desc: 'Lightly breaded and deep fried walleye filet, lettuce, tomato and tartar on a hoagie roll' },
        { id: 'pulled-pork', name: 'BBQ Pulled Pork', price: 15, desc: 'Slow roasted pork, topped with BBQ sauce and crispy fried onions on a brioche bun' },
        { id: 'reuben', name: 'Reuben or Rachel', price: 16, desc: 'Corned beef or turkey, sauerkraut, Swiss, 1000 island dressing on marble rye',
          opts: [single('style', 'Reuben or Rachel', ['Reuben (corned beef)', 'Rachel (turkey)'])] },
        { id: 'clubhouse', name: 'Clubhouse', price: 16, desc: 'Oven roasted turkey, Pecanwood smoked bacon, ham, lettuce, tomato and mayo on toasted sourdough' },
        { id: 'crispy-chicken', name: 'Crispy Chicken Sandwich', price: 16, desc: 'Breaded and fried chicken breast, choice of cheese, lettuce, tomato, chipotle mayo on a brioche bun (grilled option available)',
          opts: [single('prep', 'Crispy or grilled', ['Crispy', 'Grilled']), single('cheese', 'Choose your cheese', CHEESES)] },
        { id: 'blt', name: 'Ultimate BLT', price: 14, desc: 'Pecanwood smoked bacon, tomato, lettuce, mayo on grilled sourdough' },
        { id: 'french-dip', name: 'Prime Rib French Dip', price: 18, desc: 'Sliced prime rib, Swiss cheese on a hoagie roll served with au jus', note: 'Add peppers and onions 1',
          opts: [addOn('extra', 'Add-ons', [{ label: 'Add peppers and onions', price: 1 }])] }
      ],
      itemOptsFirst: [side()]
    },
    {
      id: 'entrees', name: 'Entrées', short: 'Entrées',
      intro: 'Add side caesar or house salad 4',
      items: [
        { id: 'alfredo', name: 'Linguine Alfredo', price: 18, desc: 'Choice of grilled chicken, shrimp or mixed veggies with linguine noodles in an Alfredo sauce',
          opts: [single('protein', 'Choose one', ['Grilled chicken', 'Shrimp', 'Mixed veggies'])] },
        { id: 'chicken-romano', name: 'Chicken Romano', price: 18, desc: 'Crispy chicken and linguine pasta topped with a red cream sauce and romano cheese' },
        { id: 'mac', name: 'Mac and Cheese', price: 17, desc: 'Cavatappi pasta with four cheese sauce topped with crispy buffalo chicken OR BBQ pulled pork',
          opts: [single('topping', 'Choose your topping', ['Crispy buffalo chicken', 'BBQ pulled pork'])] },
        { id: 'sausage-penne', name: 'Sausage Penne Pasta', price: 18, desc: 'Italian sausage, penne pasta, mushrooms, tomatoes, spinach and parmesan cheese in a red cream sauce' },
        { id: 'tenderloin', name: 'Tenderloin', price: 39, desc: '8 ounce choice center cut tenderloin served with vegetables and choice of potato', raw: true,
          opts: [TEMPS], hint: 'Let us know your potato preference in the notes.' },
        { id: 'shrimp-skewers', name: 'Jumbo Shrimp Skewers', price: 19, desc: 'Grilled and seasoned jumbo shrimp served with a blend of quinoa brown rice and a home made corn cake' },
        { id: 'salmon', name: 'Salmon', price: 20, desc: 'Sautéed salmon with a lemon butter caper sauce served with quinoa and slaw mix' },
        { id: 'sirloin', name: 'Sirloin Steak', price: 22, desc: '10 ounce choice angus top sirloin, served with vegetables and choice of potato', note: 'Add shrimp skewer 7', raw: true,
          opts: [TEMPS, addOn('extra', 'Add-ons', [{ label: 'Add shrimp skewer', price: 7 }])], hint: 'Let us know your potato preference in the notes.' },
        { id: 'walleye-fc', name: 'Walleye Fish & Chips', price: 20, desc: 'Fried walleye, fries, coleslaw, homemade corn cake and tartar sauce' },
        { id: 'lemon-chicken', name: 'Lemon Chicken', price: 18, desc: 'Lightly dusted pan fried chicken, capers and linguine pasta tossed in a lemon butter sauce' }
      ],
      itemOpts: [ENTREE_SALAD]
    },
    {
      id: 'stirfry', name: 'Stir Fry Bowls', short: 'Stir Fry',
      intro: 'All bowls served over white rice or quinoa',
      items: [
        { id: 'sf-chili-chicken', name: 'Sweet Chili Chicken', price: 18, desc: 'Sautéed chicken with stir fry vegetables in sweet chili sauce' },
        { id: 'sf-korean-steak', name: 'Korean Steak', price: 19, desc: 'Grilled steak with stir fry vegetables in Korean BBQ sauce' },
        { id: 'sf-mango-salmon', name: 'Mango Habanero Salmon', price: 20, desc: 'Grilled salmon with stir fry vegetables in mango habanero sauce' },
        { id: 'sf-bang-bang', name: 'Bang Bang Shrimp', price: 19, desc: 'Sautéed jumbo shrimp with stir fry vegetables in bang bang sauce' },
        { id: 'sf-ahi', name: 'Ahi Tuna', price: 20, desc: 'Seared ahi tuna with stir fry vegetables in sweet soy sauce', raw: true },
        { id: 'sf-katsu', name: 'Katsu', price: 18, desc: 'Crispy chicken, green onion, edamame, avocado, sesame seeds, topped with katsu sauce' }
      ],
      itemOptsFirst: [single('base', 'Served over', ['White rice', 'Quinoa'])]
    }
  ];

  // Merge category-level options into each item.
  food.forEach(function (cat) {
    cat.items.forEach(function (it) {
      var own = it.opts || [];
      it.opts = (cat.itemOptsFirst || []).concat(own, cat.itemOpts || []);
      it.cat = cat.id;
    });
  });

  var burgerMonday = {
    id: 'burger-monday', name: 'Burger Monday', short: 'Burger Monday', mondayOnly: true,
    intro: 'Specialty burgers only on Monday — $10 each.',
    items: [
      { id: 'bm-steakhouse', name: 'Steakhouse Burger', price: 10, desc: '1/2 Pound Burger, Horseradish Cream, Crispy Onions, Swiss', opts: [], mondayOnly: true, cat: 'burger-monday' },
      { id: 'bm-smash', name: 'Smash Burger', price: 10, desc: 'Two Smashed Patties, American Cheese, Onions', opts: [], mondayOnly: true, cat: 'burger-monday' },
      { id: 'bm-curd', name: 'Cheese Curd Burger', price: 10, desc: '1/2 Pound Burger, Cheese Curds, Pepper Jack Cheese', opts: [], mondayOnly: true, cat: 'burger-monday' }
    ]
  };

  var cocktails = [
    { name: 'Surfside Old Fashion', price: 12, desc: 'bulleit bourbon, bitters, simple syrup, cherry & orange slice garnish' },
    { name: 'Mojito', price: 11, desc: 'bacardi, mint, fresh lime juice, simple syrup & soda water' },
    { name: 'Blueberry Spritz', price: 11, desc: 'prosecco, blueberry simple syrup, soda water & blueberry garnish' },
    { name: 'Painkiller', price: 11, desc: 'bacardi, coconut cream, orange & pineapple juice with cherry & orange garnish' },
    { name: 'Surfside Margarita', price: 11, desc: 'campo bravo tequila, simple syrup, fresh lime juice, salted rim with lime garnish (make it spicy!)' },
    { name: 'Strawberry Lemonade', price: 11, desc: "tito's vodka, lemonade & strawberry puree" },
    { name: 'Orange Creamsicle', price: 11, desc: 'vanilla vodka, cointreau, orange juice, cream & orange garnish' },
    { name: 'Surfside Punch', price: 11, desc: 'malibu, bacardi, midori, and peach schnapps mixed with cranberry, pineapple & orange juice' },
    { name: 'Mango Mule', price: 11, desc: "tito's vodka, ginger beer, fresh lime juice & mango puree" }
  ];

  var beer = {
    taps: ['Kona Big Wave', 'Stella Artois', 'Surly Furious', 'Lift Bridge Mango Blonde', 'Fulton Lonely Blonde', 'Castle Danger Cream Ale', 'Surly Mosh Pit', 'Coors Light', 'Sierra Nevada', 'Blue Moon', 'Modelo'],
    seasonal: ["Leinenkugel's", 'Surly', 'Lift Bridge', 'Indeed', 'Downeast'],
    seltzers: ['High Noon (Peach & Pineapple)', 'Sun Cruiser (Pink Lemonade)', 'White Claw (Black Cherry & Grapefruit)', 'Surfside (Strawberry Lemonade & Iced Tea Lemonade)', 'Carbliss (Lemon Lime & Black Raspberry)'],
    bottles: ['Grain Belt Premium', 'Bud Light', 'Mich Golden Light', 'MGD', 'Mich Ultra', 'Heineken', 'Budweiser', 'Coors Edge', 'Corona', 'Corona Light', 'Coors Light', 'Miller High Life', 'Busch Light', 'Miller Lite', 'Mich Ultra Zero', 'Heineken Zero']
  };

  var wine = {
    white: [
      { tag: 'House', name: 'Alias Chardonnay', origin: 'California', glass: 7, bottle: 26 },
      { tag: 'Lighter', name: 'Vigneti del Sole Pinot Grigio', origin: 'Italy', glass: 9, bottle: 34 },
      { name: 'Rileys Lookout Sauvignon Blanc', origin: 'New Zealand', glass: 10, bottle: 38 },
      { tag: 'Fuller', name: 'Hess Select Chardonnay', origin: 'California', glass: 9, bottle: 34 },
      { tag: 'Rosé', name: 'Two Birds One Stone', origin: 'France', glass: 8, bottle: 30 },
      { tag: 'Sweet', name: "Bricco Riella Moscato d'Asti", origin: 'Italy', glass: 7, bottle: 26 },
      { name: 'Starling Castle Riesling', origin: 'Germany', glass: 7, bottle: 26 },
      { name: 'Acinum Prosecco', origin: 'Italy', glass: 8, bottle: 30 }
    ],
    red: [
      { tag: 'House', name: 'Alias Merlot', origin: 'California', glass: 7, bottle: 26 },
      { name: 'Tassajara Pinot Noir', origin: 'California', glass: 10, bottle: 38 },
      { name: 'Black Cabra Malbec Mendoza', origin: 'Mendoza, Argentina', glass: 8, bottle: 30 },
      { name: 'Bonanza Cabernet', origin: 'California', glass: 10, bottle: 38 },
      { name: 'Klinker Brick Cabernet', origin: 'California', glass: 12, bottle: 46 }
    ]
  };

  var happyHour = {
    when: 'Monday – Friday · 3:00–5:30 PM',
    food: [
      { price: 7, items: [
        { name: 'Pepperoni Cheese Bread', desc: 'Baguette brushed with garlic butter, topped with mozzarella cheese & pepperoni.' },
        { name: 'Bruschetta', desc: 'Baguette topped with sun dried tomatoes, fresh mozzarella, basil & balsamic.' },
        { name: 'Southwest Egg Rolls', desc: 'Spicy chicken egg rolls served with ranch dressing.' },
        { name: 'Bavarian Pretzels', desc: 'Two soft pretzels served with beer cheese or honey mustard.' }
      ] },
      { price: 8, items: [
        { name: 'Hamburger Sliders', desc: 'Two mini hamburgers topped with lettuce & raw onion, served with chips.' },
        { name: 'Pork Sliders', desc: 'Two slow roasted pork sliders topped with BBQ sauce & served with house chips.' },
        { name: 'Potstickers', desc: 'Four pan fried pork potstickers served with sriracha aioli and sweet soy.' }
      ] },
      { price: 9, items: [
        { name: 'Hurricane Tots', desc: 'Tots topped with pulled pork, sesame seeds & green onions. Drizzled with sweet soy and sriracha sauce' },
        { name: 'Buffalo Shrimp', desc: 'Sautéed shrimp tossed in buffalo sauce, served with bleu cheese dressing.' },
        { name: 'Coconut Shrimp', desc: 'Fried coconut shrimp served with a sweet chili sauce.' },
        { name: 'Street Tacos', desc: 'Two corn tortillas filled with steak or shrimp, topped with cabbage, cheese, & sriracha aioli.' }
      ] },
      { price: 11, items: [
        { name: 'Walleye Fingers', desc: 'Hand breaded walleye served with tartar sauce.' }
      ] }
    ],
    drinks: [
      { price: 4, items: ['House Wine', 'Domestic Taps', "Call Drinks (Tanqueray, Jack Daniels, Tito's, Bacardi & Captain Morgan)"] },
      { price: 5, items: ['Craft Beer'] }
    ]
  };

  window.SURFSIDE_MENU = {
    food: food,
    burgerMonday: burgerMonday,
    cocktails: cocktails,
    beer: beer,
    wine: wine,
    happyHour: happyHour,
    rawNote: '*Consuming raw or undercooked eggs, meat or fish may increase your risk of foodborne illness.'
  };
})();
