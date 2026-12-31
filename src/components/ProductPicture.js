import { useState } from "react";

// Only fixed asset paths leave the browser. Never send a search query with the shop's product name.
const catalog = [
  ["ice cream|icecream", "🍨", "ice-cream"],
  ["cat food", "🐈", "cat-food"],
  ["dog food", "🐕", "dog-food"],
  ["protein powder", "🥛", "protein-powder"],
  ["milk chocolate|chocolate|dairy milk", "🍫"],
  ["milk powder", "🥛"],
  ["milkshake", "🥤"],
  ["juice|frooti|maaza", "🧃", "juice"],
  ["soft drink|soda|coca cola|coke|pepsi|sprite|fanta", "🥤", "soft-drinks"],
  ["chips|crisps|lays|kurkure", "🍟"],
  ["cookies|cookie|biscuits|biscuit|oreo|parle g", "🍪"],
  ["peanut butter", "🥜"],
  ["butter", "🧈"],
  ["bread|bun", "🍞"],
  ["cake", "🍰"],
  ["paneer|cheese", "🧀"],
  ["curd|yogurt|dahi", "🥣"],
  ["tea|chai", "🍵"],
  ["coffee|nescafe", "☕", "nescafe-coffee"],
  ["milk|doodh", "🥛", "milk"],
  ["water|bisleri", "💧", "water"],
  ["noodles|maggi", "🍜"],
  ["cooking oil|sunflower oil|mustard oil|vegetable oil", "🫗", "cooking-oil"],
  ["rice|chawal|basmati", "🍚", "rice"],
  ["eggs|egg", "🥚", "eggs"],
  ["honey", "🍯", "honey-jar"],
  ["potatoes|potato|aloo", "🥔", "potatoes"],
  ["onion|onions|pyaz", "🧅", "red-onions"],
  ["chicken", "🍗", "chicken-meat"],
  ["fish", "🐟", "fish-steak"],
  ["beef steak", "🥩", "beef-steak"],
  ["cucumber", "🥒", "cucumber"],
  ["capsicum|green bell pepper", "🫑", "green-bell-pepper"],
  ["green chilli|green chili", "🌶️", "green-chili-pepper"],
  ["lemon|lemons", "🍋", "lemon"],
  ["strawberry|strawberries", "🍓", "strawberry"],
  ["kiwi", "🥝", "kiwi"],
  ["mulberry", "🫐", "mulberry"],
  ["phone|iphone|smartphone|mobile", "📱"],
  ["laptop|macbook", "💻"],
  ["apple|apples", "🍎", "apple"],
  ["banana|bananas", "🍌"],
  ["orange|oranges", "🍊"],
  ["mango", "🥭"],
  ["tomato|tomatoes", "🍅"],
  ["salt", "🧂"],
  ["flour|atta|wheat", "🌾"],
  ["dal|beans|lentils", "🫘"],
  ["soap", "🧼"],
  ["tissue|tissues", "🧻", "tissue-paper-box"],
  ["shampoo|lotion", "🧴"],
].map(([words, icon, slug]) => ({
  pattern: new RegExp("\\b(" + words + ")\\b"),
  icon,
  slug,
}));
export function matchPicture(name = "", category = "") {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]+/g, " ");
  return (
    catalog.find((entry) => entry.pattern.test(normalized)) || {
      icon:
        { Grocery: "🛒", Dairy: "🥛", Snacks: "🍿", Beverages: "🥤" }[
          category
        ] || "📦",
    }
  );
}
export default function ProductPicture({ product }) {
  const [failed, setFailed] = useState(null);
  const { icon, slug } = matchPicture(product.name, product.category);
  const automatic =
    slug &&
    "https://cdn.dummyjson.com/product-images/groceries/" +
      slug +
      "/thumbnail.webp";
  const src = product.image || automatic;
  return src && src !== failed ? (
    <img
      className="picture"
      src={src}
      alt={product.name}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(src)}
    />
  ) : (
    <span className="picture" aria-hidden="true">
      {icon}
    </span>
  );
}
