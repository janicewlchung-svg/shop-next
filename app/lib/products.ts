export type Product = {
  id: string;
  name: string;
  price: string;
  image?: string;
  imageAlt?: string;
  description?: string;
  introduction?: string;
};

export const products: Product[] = [
  {
    id: "1",
    name: "Espresso",
    price: "HK$168",
    image: "/products/espresso-photo.jpg",
    imageAlt: "Moon Cafe porcelain cup of Espresso",
    description:
      "濃郁短萃，香氣鮮明。以溫潤瓷杯盛載，短而厚實的一口帶出可可與焦糖氣息。",
    introduction:
      "Moon Cafe 的夜色短萃。高壓萃取、口感濃密，適合在店裡慢慢啜飲，也適合外帶回家當一天的開始。",
  },
  {
    id: "2",
    name: "Cold Brew",
    price: "HK$88",
    image: "/products/cold-brew-photo.jpg",
    imageAlt: "Moon Cafe glass of iced Cold Brew",
    description:
      "低溫慢泡，清爽順口。透明玻璃杯加冰，緩慢萃取的咖啡在冰塊之間更顯乾淨。",
    introduction:
      "以低溫長時間浸泡，減少苦澀、留下甜感。加冰後香氣更開，是 Moon Cafe 夜晚最清爽的一杯。",
  },
];

export function getProduct(id: string): Product | undefined {
  return products.find((product) => product.id === id);
}
