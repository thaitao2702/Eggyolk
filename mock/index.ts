import { ProductListResponseType, ProductType, StoreType } from "@/interface";

export const mockProductDetail: ProductType = {
  id: 1,
  name: "Bình minh",
  price: 45000,
  originalPrice: 55000,
  quantity: 1,
  image: "https://i.imgur.com/oKBwwDW.png",
  description:
    "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
  note: "",
  sizes: [
    { id: 1, name: "Medium", price: 10000, isDefault: true },
    { id: 2, name: "Large", price: 15000 },
  ],
  variants: [
    {
      id: 1,
      name: "Bình minh",
      variantName: "1 trứng",
      price: 45000,
      originalPrice: 55000,
      description:
        "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
      image: "https://i.imgur.com/oKBwwDW.png",
    },
    {
      id: 2,
      name: "Bình minh",
      variantName: "2 trứng",
      price: 65000,
      originalPrice: 75000,
      description:
        "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
      image: "https://i.imgur.com/oKBwwDW.png",
    },
  ],
  toppings: [
    { id: 1, name: "thạch dừa", price: 10000, isDefault: true },
    { id: 2, name: "kem cheese", price: 10000 },
    { id: 3, name: "trân châu trắng", price: 10000 },
  ],
};

type ItemType = {
  id: number;
  name: string;
  price: number;
  image: string;
};

type SelectedItemType = ItemType & {
  quantity: number;
};

const generateRandomNumber = (min: number = 1, max: number = 10) => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

const randomNames = [
  "Bình minh",
  "Hoàng hôn",
  "Trưa hè",
  "Nắng xuân",
  "Blue jazz",
  "Blue Matcha",
];

let id = 0;
export const generateRandomProduct = (): ProductType => {
  const price = generateRandomNumber(10, 50) * 1000;
  const originalPrice = price + generateRandomNumber(5, 15) * 1000;
  const name = randomNames[generateRandomNumber(0, randomNames.length - 1)];
  const newId = id++;
  const optional =
    generateRandomNumber(0, 2) > 1
      ? {
          sizes: [
            { id: 1, name: "Medium", price: 10000, isDefault: true },
            { id: 2, name: "Large", price: 15000 },
          ],
          variants: [
            {
              id: newId,
              name,
              variantName: "1 trứng",
              price,
              originalPrice: price + 10000,
              description:
                "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
              image: "https://i.imgur.com/oKBwwDW.png",
            },
            {
              id: id++,
              name,
              variantName: "2 trứng",
              price: price + 10000,
              originalPrice: price + 20000,
              description:
                "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
              image: "https://i.imgur.com/oKBwwDW.png",
            },
          ],
          toppings: [
            { id: 1, name: "thạch dừa", price: 10000, isDefault: true },
            { id: 2, name: "kem cheese", price: 10000 },
            { id: 3, name: "trân châu trắng", price: 10000 },
          ],
        }
      : {};
  return {
    id: newId,
    name: randomNames[generateRandomNumber(0, randomNames.length - 1)],
    quantity: 1,
    price,
    originalPrice,
    image: "https://i.imgur.com/oKBwwDW.png",
    description:
      "Espresso, Whipping Cream, Condensed Milk, Non-dairy Creamer Cà phê, Kem tươi, Sữa đặc, Kem béo",
    note: "",
    ...optional,
  };
};

export const generateRandomProducts = () => {
  const numberOfItems = generateRandomNumber(3, 10);
  let items = [];
  for (let i = 0; i < numberOfItems; i++) {
    items.push(generateRandomProduct());
  }
  return items;
};


export const productListResponseMock: ProductListResponseType = {
  Combo: {
    title: "Combo",
    items: generateRandomProducts(),
  },
  Egg: {
    title: "Món trứng",
    items: generateRandomProducts(),
  },
  Coffee: {
    title: "Cà phê",
    items: generateRandomProducts(),
  },
  Espresso: {
    title: "Espresso",
    items: generateRandomProducts(),
  },
};

export const ShopListMock: StoreType[] = [
  {
    id: 1,
    name: "Cửa hàng 1",
    address: "214 P. Hoàng Văn Thái",
    distance: "1.2km",
    imageUrl: "https://i.imgur.com/45cNAyV.png",
    storeImage: "https://i.imgur.com/Ym6YhYe.jpeg",
    phone: "098836999",
  },
  {
    id: 2,
    name: "Cửa hàng 2",
    address: "21 P. Vĩnh Hồ, Thịnh Quang, Đống Đa, Hà Nội",
    distance: "1km",
    imageUrl: "https://i.imgur.com/45cNAyV.png",
    storeImage: "https://i.imgur.com/Ym6YhYe.jpeg",
    phone: "098836999",
  },
  {
    id: 3,
    name: "Cửa hàng 3",
    address: "319 P. Tây Sơn, Thịnh Quang, Đống Đa, Hà Nội",
    distance: "6.2km",
    imageUrl: "https://i.imgur.com/45cNAyV.png",
    storeImage: "https://i.imgur.com/Ym6YhYe.jpeg",
    phone: "098836999",
  },
  {
    id: 4,
    name: "Cửa hàng 4",
    address: "97 P. Vũ Tông Phan, Khương Trung, Thanh Xuân, Hà Nội",
    distance: "5km",
    imageUrl: "https://i.imgur.com/45cNAyV.png",
    storeImage: "https://i.imgur.com/Ym6YhYe.jpeg",
    phone: "098836999",
  },
  {
    id: 5,
    name: "Cửa hàng 5",
    address: "97 P. Vũ Tông Phan, Khương Trung, Thanh Xuân, Hà Nội",
    distance: "4km",
    imageUrl: "https://i.imgur.com/45cNAyV.png",
    storeImage: "https://i.imgur.com/Ym6YhYe.jpeg",
    phone: "098836999",
  },
];

export const genderData = ["Nam", "Nữ", "Không tiết lộ"];
