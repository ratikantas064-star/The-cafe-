import test from 'node:test';
import assert from 'node:assert/strict';
import {
  parseBrandParams,
  calculateCartTotalItems,
  calculateCartSubtotal,
  formatWhatsAppCartUrl,
  validateReservationInput,
  formatWhatsAppReservationUrl,
  filterDishesByCategory,
  type Dish,
} from './cafeLogic';

const sampleDishes: Dish[] = [
  {
    id: 'dragon-fire-noodles',
    name: 'Dragon Fire Noodles',
    category: 'Chinese & Asian',
    price: 425,
    isVeg: true,
    spiceLevel: 'Fiery',
    shortDesc: 'Wok-fired noodles',
    ingredients: ['Noodles', 'Chilli oil'],
    image: '/test.jpg',
  },
  {
    id: 'truffle-alfredo-pasta',
    name: 'Truffle Alfredo Pasta',
    category: 'Italian',
    price: 595,
    isVeg: true,
    spiceLevel: 'Mild',
    shortDesc: 'Truffle pasta',
    ingredients: ['Pasta', 'Truffle'],
    image: '/test2.jpg',
  },
];

test('parseBrandParams returns defaults when query string is empty', () => {
  const brand = parseBrandParams('');
  assert.equal(brand.name, 'THE CAFE');
  assert.equal(brand.city, 'Patia · Bhubaneswar');
  assert.equal(brand.phone, '9876543210');
});

test('parseBrandParams extracts custom name, city, and 10-digit phone', () => {
  const brand = parseBrandParams('?name=VELVET%20ROAST&city=Indiranagar%20%C2%B7%20Bengaluru&phone=9123456789');
  assert.equal(brand.name, 'VELVET ROAST');
  assert.equal(brand.city, 'Indiranagar · Bengaluru');
  assert.equal(brand.phone, '9123456789');
});

test('cart calculations and WhatsApp cart URL builder work accurately', () => {
  const cart = [
    { dish: sampleDishes[0], quantity: 2 },
    { dish: sampleDishes[1], quantity: 1 },
  ];
  assert.equal(calculateCartTotalItems(cart), 3);
  assert.equal(calculateCartSubtotal(cart), 425 * 2 + 595);

  const brand = parseBrandParams('?name=ATELIER%20CAFE&phone=9988776655');
  const url = formatWhatsAppCartUrl(cart, brand);
  assert.ok(url.startsWith('https://wa.me/919988776655?text='));
  assert.ok(decodeURIComponent(url).includes('Dragon Fire Noodles'));
  assert.ok(decodeURIComponent(url).includes('₹1445'));
});

test('validateReservationInput and formatWhatsAppReservationUrl work accurately', () => {
  const invalid = validateReservationInput({
    fullName: 'Aarav',
    mobile: '12345',
    date: '2026-12-01',
    timeSlot: '07:30 PM',
    guests: '4 Guests',
    specialRequest: 'Occasion: Birthday',
  });
  assert.equal(invalid, 'Please enter a valid 10-digit mobile number.');

  const validInput = {
    fullName: 'Aarav Mehta',
    mobile: '9876501234',
    date: '2026-12-01',
    timeSlot: '07:30 PM',
    guests: '4 Guests',
    specialRequest: 'Occasion: Birthday',
  };
  assert.equal(validateReservationInput(validInput), null);

  const brand = parseBrandParams('');
  const waUrl = formatWhatsAppReservationUrl(validInput, brand);
  assert.ok(waUrl.startsWith('https://wa.me/919876543210?text='));
  assert.ok(decodeURIComponent(waUrl).includes('Aarav Mehta'));
  assert.ok(decodeURIComponent(waUrl).includes('07:30 PM (IST)'));
});

test('filterDishesByCategory filters correctly', () => {
  assert.equal(filterDishesByCategory(sampleDishes, 'All favourites').length, 2);
  assert.equal(filterDishesByCategory(sampleDishes, 'Italian').length, 1);
  assert.equal(filterDishesByCategory(sampleDishes, 'Italian')[0].id, 'truffle-alfredo-pasta');
});
