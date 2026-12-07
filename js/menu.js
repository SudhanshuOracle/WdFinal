(function (global) {
  'use strict';

  var AlBaik = (global.AlBaik = global.AlBaik || {});

  AlBaik.BUSINESS_INFO = {
    name: 'Al-Baik World',
    tagline: 'Carved over charcoal.',
    addressShort: 'Station Road, Bhadohi · 221401',
    addressFull:
      'Near Janu Shaheed Mazar, Station Road / Chauri Road, Bhadohi, Uttar Pradesh 221401',
    hours: 'Open daily · 12:00 PM – 11:00 PM',
    mapsUrl: 'https://maps.app.goo.gl/U1jwfWd3gxrJu5we7',
  };

  AlBaik.IMAGES = {
    heroShawarma: './assets/images/shawarma_hero.jpg',
    showcaseSpit: './assets/images/shawarma_spit.jpg',
    showcaseBroasted: './assets/images/broasted_chicken.jpg',
    showcaseGlaze: './assets/images/shawarma_wrap_cut.jpg',
    showcaseKitchen: './assets/images/shawarma_platter.jpg',
    bentoZinger: './assets/images/zinger_burger.jpg',
  };

  AlBaik.SPICE_STYLES = {
    classic: {
      name: 'Classic Garlic',
      dot: '#E6D6BE',
      note: 'House whipped toum & toasted spice rub',
      priceDelta: 0,
    },
    fire: {
      name: 'Peri-Peri Fire',
      dot: '#A6341B',
      note: 'Smoky roasted chili glaze & crushed pepper',
      priceDelta: 15,
    },
    cheese: {
      name: 'Cheese Melt',
      dot: '#D99B38',
      note: 'Torched cheddar blend & creamy garlic fold',
      priceDelta: 25,
    },
  };

  AlBaik.SHOWCASE_STAGES = [
    {
      src: AlBaik.IMAGES.showcaseSpit,
      alt: 'Freshly carved chicken shawarma roasted on a vertical charcoal spit at Al-Baik World',
      title: 'Carved From the Spit',
      sub: '12-hour spice-marinated chicken shaved hot off glowing charcoal',
    },
    {
      src: AlBaik.IMAGES.showcaseBroasted,
      alt: 'Extra-crispy golden broasted chicken pieces served fresh and crunchy',
      title: 'Golden Broasted Crunch',
      sub: 'Pressure-sealed crisp shell with tender, seasoned meat inside',
    },
    {
      src: AlBaik.IMAGES.showcaseGlaze,
      alt: 'Freshly sliced chicken shawarma wrap showing layered roasted meat inside toasted flatbread',
      title: 'Layered With House Toum',
      sub: 'Toasted flatbread wrapped around pickles, garlic sauce, and ember glaze',
    },
    {
      src: AlBaik.IMAGES.showcaseKitchen,
      alt: 'Open chicken shawarma platter with garlic sauce, spice dips, pickled veggies, and warm bread',
      title: "Bhadohi's Evening Kitchen",
      sub: 'Fresh batches carved and fried to order until late night',
    },
  ];

  AlBaik.MENU_CATEGORIES = [
    { id: 'shawarma', label: 'Shawarma & Twisters' },
    { id: 'broasted', label: 'Broasted Chicken' },
    { id: 'burgers', label: 'Burgers & Sides' },
  ];

  AlBaik.MENU_DISHES = [
    {
      id: 'classic-shawarma',
      category: 'shawarma',
      name: 'Signature Chicken Shawarma',
      image: AlBaik.IMAGES.heroShawarma,
      imageAlt: 'Signature charcoal chicken shawarma wrapped in toasted flatbread',
      portions: [
        { label: 'Regular Wrap', price: 90, scale: 0.94 },
        { label: 'Jumbo Roll', price: 140, scale: 1.0 },
        { label: 'Meal Combo', price: 195, scale: 1.05 },
      ],
      specs: {
        marinade: '12-hour Levantine spice & citrus brine',
        preparation: 'Vertical charcoal spit, hand-carved to order',
        pairing: 'House whipped garlic toum & crisp pickled turnips',
      },
    },
    {
      id: 'popcorn-twister',
      category: 'shawarma',
      name: 'Popcorn Shawarma Twister',
      image: AlBaik.IMAGES.showcaseGlaze,
      imageAlt: 'Popcorn chicken shawarma twister rolled with crispy bites and sauces',
      portions: [
        { label: 'Regular Roll', price: 120, scale: 0.94 },
        { label: 'Loaded Twister', price: 165, scale: 1.0 },
        { label: 'Twin Combo', price: 250, scale: 1.05 },
      ],
      specs: {
        marinade: 'Spiced buttermilk crunch bites + carved spit meat',
        preparation: 'Crisped flatbread seared on cast iron griddle',
        pairing: 'Garlic toum, smoked chili glaze & crisp lettuce',
      },
    },
    {
      id: 'basket-shawarma',
      category: 'shawarma',
      name: 'Open Basket Shawarma',
      image: AlBaik.IMAGES.showcaseKitchen,
      imageAlt: 'Open basket shawarma platter served with dips and toasted flatbread',
      portions: [
        { label: 'Solo Platter', price: 160, scale: 0.94 },
        { label: 'Double Share', price: 270, scale: 1.0 },
        { label: 'Family Tray', price: 440, scale: 1.05 },
      ],
      specs: {
        marinade: 'Double-carved charcoal chicken ribbons',
        preparation: 'Served open over seasoned fries & warm bread',
        pairing: 'Triple dip flight: garlic toum, fire glaze & pickles',
      },
    },
    {
      id: 'crispy-broasted',
      category: 'broasted',
      name: 'Crispy Broasted Chicken',
      image: AlBaik.IMAGES.showcaseBroasted,
      imageAlt: 'Golden extra-crispy broasted chicken pieces with garlic dip',
      portions: [
        { label: '2 Pc + Dip', price: 180, scale: 0.94 },
        { label: '4 Pc + 2 Dips', price: 340, scale: 1.0 },
        { label: '8 Pc Bucket', price: 640, scale: 1.05 },
      ],
      specs: {
        marinade: '12-hour deep bone-in spice & herb infusion',
        preparation: 'Pressure-broasted at 185°C for locked-in juice',
        pairing: 'House garlic dip, warm bun & seasoned fries',
      },
    },
    {
      id: 'broasted-wings',
      category: 'broasted',
      name: 'Spiced Broasted Wings',
      image: AlBaik.IMAGES.showcaseBroasted,
      imageAlt: 'Crispy spiced broasted chicken wings served hot',
      portions: [
        { label: '4 Pieces', price: 150, scale: 0.94 },
        { label: '8 Pieces', price: 280, scale: 1.0 },
        { label: '12 Pc Share', price: 400, scale: 1.05 },
      ],
      specs: {
        marinade: 'Roasted red pepper & black garlic rub',
        preparation: 'Double-dredged golden crisp finish',
        pairing: 'Cooling whipped toum & charred lemon wedge',
      },
    },
    {
      id: 'zinger-burger',
      category: 'burgers',
      name: 'Crispy Zinger Burger',
      image: AlBaik.IMAGES.bentoZinger,
      imageAlt: 'Crispy chicken zinger burger on toasted brioche bun with garlic dressing',
      portions: [
        { label: 'Single Fillet', price: 120, scale: 0.94 },
        { label: 'Double Crunch', price: 180, scale: 1.0 },
        { label: 'Fries Combo', price: 220, scale: 1.05 },
      ],
      specs: {
        marinade: 'Whole spicy chicken thigh fillet, hand-breaded',
        preparation: 'Toasted sesame brioche bun with crisp lettuce',
        pairing: 'Garlic pepper mayo & pickled red onion',
      },
    },
    {
      id: 'chicken-popcorn',
      category: 'burgers',
      name: 'Crunchy Chicken Popcorn',
      image: AlBaik.IMAGES.bentoZinger,
      imageAlt: 'Crunchy golden spiced chicken popcorn bites',
      portions: [
        { label: 'Regular Bowl', price: 110, scale: 0.94 },
        { label: 'Large Tub', price: 180, scale: 1.0 },
        { label: 'Share Box', price: 260, scale: 1.05 },
      ],
      specs: {
        marinade: 'Bite-sized boneless fillets in signature spice crust',
        preparation: 'Flash-fried golden & tossed in warm masala dust',
        pairing: 'Served with house garlic & smoky chili dips',
      },
    },
  ];
})(window);
