export interface BrandConfig {
  name: string;
  city: string;
  phone: string;
}

export interface Dish {
  id: string;
  name: string;
  category: string;
  price: number;
  isVeg: boolean;
  spiceLevel: 'Mild' | 'Medium' | 'Fiery';
  isBestseller?: boolean;
  signatureIndex?: string;
  shortDesc: string;
  ingredients: string[];
  image: string;
}

export interface CartItem {
  dish: Dish;
  quantity: number;
}

export interface ReservationInput {
  fullName: string;
  mobile: string;
  date: string;
  timeSlot: string;
  guests: string;
  specialRequest: string;
}

export function parseBrandParams(searchString: string): BrandConfig {
  const params = new URLSearchParams(searchString);
  const rawName = params.get('name')?.trim();
  const rawCity = params.get('city')?.trim();
  const rawPhone = params.get('phone')?.replace(/\D/g, '').trim();

  return {
    name: rawName && rawName.length > 0 ? rawName : 'THE CAFE',
    city: rawCity && rawCity.length > 0 ? rawCity : 'Patia · Bhubaneswar',
    phone: rawPhone && rawPhone.length >= 10 ? rawPhone.slice(-10) : '9876543210',
  };
}

export function calculateCartTotalItems(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.quantity, 0);
}

export function calculateCartSubtotal(cart: CartItem[]): number {
  return cart.reduce((sum, item) => sum + item.dish.price * item.quantity, 0);
}

export function formatWhatsAppCartUrl(cart: CartItem[], brand: BrandConfig): string {
  const subtotal = calculateCartSubtotal(cart);
  const lines = [
    `Hello *${brand.name}* (${brand.city}), I would like to place an order:`,
    '',
    ...cart.map(
      (item, idx) =>
        `${idx + 1}. *${item.dish.name}* × ${item.quantity} — ₹${item.dish.price * item.quantity}`
    ),
    '',
    `*Subtotal:* ₹${subtotal}`,
    '',
    'Please confirm preparation time. Thank you!',
  ];
  return `https://wa.me/91${brand.phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function validateReservationInput(input: ReservationInput): string | null {
  if (!input.fullName.trim()) {
    return 'Please enter your full name.';
  }
  const cleanedPhone = input.mobile.replace(/\D/g, '');
  if (cleanedPhone.length !== 10) {
    return 'Please enter a valid 10-digit mobile number.';
  }
  if (!input.date) {
    return 'Please select a reservation date.';
  }
  return null;
}

export function formatWhatsAppReservationUrl(
  input: ReservationInput,
  brand: BrandConfig
): string {
  const cleanedPhone = input.mobile.replace(/\D/g, '').slice(-10);
  const lines = [
    `*TABLE RESERVATION REQUEST — ${brand.name}*`,
    `Location: ${brand.city}`,
    '',
    `*Guest Name:* ${input.fullName.trim()}`,
    `*Mobile:* +91 ${cleanedPhone}`,
    `*Date:* ${input.date}`,
    `*Time Slot:* ${input.timeSlot} (IST)`,
    `*Party Size:* ${input.guests}`,
    `*Special Request:* ${input.specialRequest.trim() || 'None'}`,
    '',
    'Looking forward to dining with you!',
  ];
  return `https://wa.me/91${brand.phone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function filterDishesByCategory(dishes: Dish[], category: string): Dish[] {
  if (category === 'All favourites') return dishes;
  return dishes.filter((d) => d.category === category);
}
