export const womenData = {
  banners: [
    "/banners/women-1.jpg",
    "/banners/women-2.jpg",
    "/banners/women-3.jpg",
  ],

  // Main products list (Aligned with MongoDB Schema)
  products: [
    {
      _id: "w101", // MongoDB string format
      id: 101,
      name: "Relaxed Crop Top",
      category: "Tops",
      gender: "Women",
      price: 1299,
      color: "White",
      rating: 4.7,
      inventory: [
        { size: "XS", stock: 5 },
        { size: "S", stock: 10 },
        { size: "M", stock: 0 }, // Out of stock example
        { size: "L", stock: 4 },
      ],
      images: ["/products/women-top.jpg"],
      details: [
        "Soft cotton fabric",
        "Relaxed cropped fit",
        "Breathable and lightweight",
      ],
      description: "Relaxed Crop Top is perfect for casual styling with high-rise bottoms.",
      isNew: true,
      categorySlug: "tops",
      slug: "relaxed-crop-top",
    },
    {
      _id: "w102",
      id: 102,
      name: "High Waist Jeans",
      category: "Jeans",
      gender: "Women",
      price: 1999,
      color: "Blue",
      rating: 4.9,
      inventory: [
        { size: "26", stock: 2 },
        { size: "28", stock: 8 },
        { size: "30", stock: 12 },
        { size: "32", stock: 0 },
      ],
      images: ["/products/women-jeans.jpg"],
      details: [
        "High-rise waist",
        "Stretchable denim",
        "Slim fit silhouette",
      ],
      description: "High Waist Jeans offer a flattering fit with everyday comfort.",
      isNew: true,
      categorySlug: "jeans",
      slug: "high-waist-jeans",
    },
    {
      _id: "w103",
      id: 103,
      name: "Classic Joggers",
      category: "Joggers",
      gender: "Women",
      price: 1699,
      color: "Beige",
      rating: 4.3,
      inventory: [
        { size: "S", stock: 15 },
        { size: "M", stock: 20 },
        { size: "L", stock: 2 },
      ],
      images: ["/products/women-joggers.jpg"],
      details: [
        "Soft cotton blend",
        "Elastic waistband",
        "Relaxed fit",
      ],
      description: "Classic Joggers are ideal for lounging and casual wear.",
      isNew: true,
      categorySlug: "joggers",
      slug: "classic-joggers",
    },
    {
      _id: "w104",
      id: 104,
      name: "Everyday Tote",
      category: "Accessories",
      gender: "Women",
      price: 999,
      color: "Black",
      rating: 4.5,
      inventory: [
        { size: "OS", stock: 50 }, // One Size
      ],
      images: ["/products/women-bag.jpg"],
      details: [
        "Durable canvas material",
        "Spacious main compartment",
        "Minimal everyday design",
      ],
      description: "Everyday Tote is a versatile carry-all bag for daily use.",
      isNew: true,
      categorySlug: "accessories",
      slug: "everyday-tote",
    },
  ],

  newArrivals: [] as any[],

  // Using 'name' and 'slug' to match CategoryCard requirements
  categories: [
    { name: "T-Shirts", image: "/categories/women-tshirts.jpg", slug: "t-shirts" },
    { name: "Shirts", image: "/categories/women-shirts.jpg", slug: "shirts" },
    { name: "Tops", image: "/categories/women-tops.jpg", slug: "tops" },
    { name: "Jeans", image: "/categories/women-jeans.jpg", slug: "jeans" },
    { name: "Joggers", image: "/categories/women-joggers.jpg", slug: "joggers" },
    { name: "Accessories", image: "/categories/women-accessories.jpg", slug: "accessories" },
  ],
};

womenData.newArrivals = womenData.products.filter(p => p.isNew);