require('dotenv').config();

const mongoose = require('mongoose');
const Product = require('./models/Product');

const products = [
  {
    slug: 'canvas-tote-bag',
    name: 'Canvas Tote Bag',
    category: 'Bags',
    price: 42,
    image:
      'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=800&q=80',
    description: 'A simple canvas bag for carrying everyday items.',
  },
  {
    slug: 'travel-backpack',
    name: 'Travel Backpack',
    category: 'Bags',
    price: 68,
    image:
      'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80',
    description: 'A backpack with room for your things when you travel.',
  },
  {
    slug: 'student-laptop',
    name: 'Student Laptop',
    category: 'Electronics',
    price: 699,
    image:
      'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=800&q=80',
    description: 'A laptop for school, work and everyday use.',
  },
  {
    slug: 'casual-pants',
    name: 'Casual Pants',
    category: 'Clothing',
    price: 55,
    image:
      'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?auto=format&fit=crop&w=800&q=80',
    description: 'Comfortable pants that are easy to wear every day.',
  },
  {
    slug: 'cotton-shirt',
    name: 'Cotton Shirt',
    category: 'Clothing',
    price: 39,
    image:
      'https://images.unsplash.com/photo-1596755094514-f87e34085b2c?auto=format&fit=crop&w=800&q=80',
    description: 'A basic cotton shirt that works for different occasions.',
  },
  {
    slug: 'table-lamp',
    name: 'Table Lamp',
    category: 'Home',
    price: 118,
    image:
      'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
    description: 'A small lamp for a bedroom or living room.',
  },
  {
    slug: 'headphones',
    name: 'Headphones',
    category: 'Electronics',
    price: 96,
    image:
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80',
    description: 'Comfortable headphones for listening to music.',
  },
  {
    slug: 'everyday-shoes',
    name: 'Everyday Shoes',
    category: 'Clothing',
    price: 112,
    image:
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
    description: 'Casual shoes for walking around every day.',
  },
];

async function seedProducts() {
  if (!process.env.MONGODB_URI) {
    throw new Error('MONGODB_URI is not set. Add it to backend/.env.');
  }

  await mongoose.connect(process.env.MONGODB_URI);

  try {
    const productCount = await Product.countDocuments();

    if (productCount === 0) {
      await Product.insertMany(products);
      console.log('Added sample products to MongoDB.');
    } else {
      console.log('Products already exist in MongoDB. No products were added.');
    }
  } finally {
    await mongoose.disconnect();
  }
}

seedProducts().catch((error) => {
  console.error('Could not add sample products:', error.message);
  process.exitCode = 1;
});
