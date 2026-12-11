// All page photos (Unsplash). Swap any link here, or use files from public/.
const u = (id) => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=1200&q=80`;
export const img = {
  hero: u('1512621776951-a57141f2eefd'), box: u('1593113630400-ea4288922497'),
  donate: u('1542838132-92c53300491e'), sandwich: u('1528735602780-2552fd46c7af'),
  rice: u('1512058564366-18510be2db19'), fruit: u('1619566636858-adf3ef46400b'),
  bread: u('1509440159596-0249088772ff'), donor: u('1556910103-1c02745aae4d'),
  receiver: u('1488521787991-ed7bbaae773c'), volunteer: u('1593113598332-cd59a93f7f70'),
};
export const fallback = (e) => { e.currentTarget.onerror = null; e.currentTarget.src = img.rice; };

export const extra = {
  salad: u('1540420773420-3366772f4999'), bowl: u('1546069901-ba9599a7e63c'), curry: u('1585937421612-70a008356fbe'),
  pasta: u('1563379926898-05f4575a45d8'), pizza: u('1565299624946-b28f40a0ae38'), croissant: u('1555507036-ab1f4038808a'),
  milk: u('1550583724-b2692b85b150'), samosa: u('1601050690597-df0568f70950'),
};
export const byCategory = { 'Cooked Food': img.rice, Fruits: img.fruit, Vegetables: extra.salad, Bakery: img.bread, Dairy: extra.milk, Snacks: img.sandwich };
