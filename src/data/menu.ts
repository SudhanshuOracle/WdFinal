import heroShawarmaImg from '../assets/images/shawarma_hero.jpg';
import showcaseSpitImg from '../assets/images/shawarma_spit.jpg';
import showcaseBroastedImg from '../assets/images/broasted_chicken.jpg';
import showcaseGlazeImg from '../assets/images/shawarma_wrap_cut.jpg';
import showcaseKitchenImg from '../assets/images/shawarma_platter.jpg';
import bentoZingerImg from '../assets/images/zinger_burger.jpg';

export type SpiceStyleId = 'classic' | 'fire' | 'cheese';
export type MenuCategoryId = 'shawarma' | 'broasted' | 'burgers';

export interface BusinessInfo {
  name: string;
  tagline: string;
  addressShort: string;
  addressFull: string;
  hours: string;
  mapsUrl: string;
}

export const BUSINESS_INFO: BusinessInfo = {
  name: 'Al-Baik World',
  tagline: 'Carved over charcoal.',
  addressShort: 'Station Road, Bhadohi · 221401',
  addressFull:
    'Near Janu Shaheed Mazar, Station Road / Chauri Road, Bhadohi, Uttar Pradesh 221401',
  hours: 'Open daily · 12:00 PM – 11:00 PM',
  mapsUrl: 'https://maps.app.goo.gl/U1jwfWd3gxrJu5we7',
};

export const IMAGES = {
  heroShawarma: heroShawarmaImg,
  showcaseSpit: showcaseSpitImg,
  showcaseBroasted: showcaseBroastedImg,
  showcaseGlaze: showcaseGlazeImg,
  showcaseKitchen: showcaseKitchenImg,
  bentoZinger: bentoZingerImg,
};

export const SPICE_STYLES: Record<
  SpiceStyleId,
  { name: string; dot: string; note: string; priceDelta: number }
> = {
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

export const SHOWCASE_STAGES = [
  {
    src: showcaseSpitImg,
    alt: 'Towering vertical chicken shawarma spit roasting beside glowing charcoal embers at Al-Baik World',
    title: 'Carved From the Spit',
    sub: '12-hour spice-marinated chicken shaved hot off glowing charcoal',
  },
  {
    src: showcaseBroastedImg,
    alt: 'Extra-crispy golden broasted chicken pieces served beside whipped garlic toum on dark slate',
    title: 'Golden Broasted Crunch',
    sub: 'Pressure-sealed crisp shell with tender, seasoned meat inside',
  },
  {
    src: showcaseGlazeImg,
    alt: 'Freshly sliced chicken shawarma wrap showing layered roasted meat, creamy garlic toum, and red spice glaze',
    title: 'Layered With House Toum',
    sub: 'Toasted flatbread wrapped around pickles, garlic sauce, and ember glaze',
  },
  {
    src: showcaseKitchenImg,
    alt: 'Evening kitchen counter serving plated chicken shawarma wraps, crispy broasted chicken, and garlic dips',
    title: "Bhadohi's Evening Kitchen",
    sub: 'Fresh batches carved and fried to order until late night',
  },
];

export interface PortionOption {
  label: string;
  price: number;
  scale: number;
}

export interface MenuDish {
  id: string;
  category: MenuCategoryId;
  name: string;
  image: string;
  imageAlt: string;
  portions: PortionOption[];
  specs: {
    marinade: string;
    preparation: string;
    pairing: string;
  };
}

export const MENU_CATEGORIES: { id: MenuCategoryId; label: string }[] = [
  { id: 'shawarma', label: 'Shawarma & Twisters' },
  { id: 'broasted', label: 'Broasted Chicken' },
  { id: 'burgers', label: 'Burgers & Sides' },
];

export const MENU_DISHES: MenuDish[] = [
  {
    id: 'classic-shawarma',
    category: 'shawarma',
    name: 'Signature Chicken Shawarma',
    image: heroShawarmaImg,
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
    image: showcaseGlazeImg,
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
    image: showcaseKitchenImg,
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
    image: showcaseBroastedImg,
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
    image: showcaseBroastedImg,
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
    image: bentoZingerImg,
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
    image: bentoZingerImg,
    imageAlt: 'Bowl of crunchy golden spiced chicken popcorn bites',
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
