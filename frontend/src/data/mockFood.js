import { img, extra } from './images';

export const fallbackFoodImage = img.rice;

// [name, quantity, unit, donor, place, category, photo]
const rows = [
  ['Sandwiches', 25, 'servings', 'Green Leaf Cafe', 'Sector 17, Chandigarh', 'Snacks', img.sandwich],
  ['Cooked Rice', 50, 'servings', 'Sunrise Restaurant', 'Mohali', 'Cooked Food', img.rice],
  ['Fresh Fruits', 30, 'servings', 'Healthy Bites Store', 'Chandigarh', 'Fruits', img.fruit],
  ['Bread Buns', 40, 'servings', 'City Bakery', 'Panchkula', 'Bakery', img.bread],
  ['Garden Salad', 18, 'boxes', 'Fresh Fork Kitchen', 'Sector 35, Chandigarh', 'Vegetables', extra.salad],
  ['Paneer Curry', 35, 'servings', 'Spice Route', 'Zirakpur', 'Cooked Food', extra.curry],
  ['Veg Meal Bowls', 22, 'boxes', 'College Hostel Mess', 'Sonipat', 'Cooked Food', extra.bowl],
  ['Pasta Trays', 15, 'trays', 'Event House Caterers', 'Delhi', 'Cooked Food', extra.pasta],
  ['Veg Pizzas', 12, 'boxes', 'Slice Corner', 'Mohali', 'Snacks', extra.pizza],
  ['Croissants', 28, 'pieces', 'Morning Crumb', 'Panchkula', 'Bakery', extra.croissant],
  ['Milk Packets', 45, 'packets', 'Daily Dairy', 'Sonipat', 'Dairy', extra.milk],
  ['Samosas', 60, 'pieces', 'Wedding Hall Kitchen', 'Chandigarh', 'Snacks', extra.samosa],
];

export const mockFoodListings = rows.map(([name, n, unit, donorName, pickupLocation, category, image], i) => ({
  id: `demo-${i + 1}`, name, foodName: name, donorName, pickupLocation, category, image, unit,
  description: `${name} packed and ready for pickup.`,
  quantity: `${n} ${unit}`, quantityValue: n, km: (i % 6) + 2,
  preparationDateTime: 'Today', storage: 'Keep covered and consume the same day',
  collectionDeadline: new Date(Date.now() + (i + 3) * 3600000).toISOString(),
  createdAt: new Date(Date.now() - (i + 24) * 3600000).toISOString(),
  status: 'Available', isDemo: true,
}));

export const findMockFoodById = (id) => mockFoodListings.find((item) => item.id === id) || null;
