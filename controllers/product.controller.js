
const Product = require('../models/product.model');
const Counter = require('../models/counter.model');
const getAllProducts = async (req, res) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(req.query.limit) || 10));
    const skip = (page - 1) * limit;

    const search = req.query.search?.trim() || '';
    const sort = req.query.sort || 'newest';

    const filter = {};

    if (search) {
      filter.title = {
        $regex: search,
        $options: 'i'
      };
    }

    const sortOptions = {
      'price-asc': { price: 1 },
      'price-desc': { price: -1 },
      newest: { createdAt: -1 }
    };

    const sortBy = sortOptions[sort] || sortOptions.newest;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .sort(sortBy)
        .skip(skip)
        .limit(limit)
        .select('id title price image -_id'),

      Product.countDocuments(filter)
    ]);

    res.status(200).json({
      products,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit)
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to fetch products',
      error: error.message
    });
  }
};

const createProduct = async (req, res) => {
  try {
    const { title, price } = req.body;

    // Validate input
    if (!title?.trim() || price === undefined || price === '') {
      return res.status(400).json({
        message: 'Title and price are required'
      });
    }

    const parsedPrice = Number(price);

    if (!Number.isFinite(parsedPrice) || parsedPrice < 0) {
      return res.status(400).json({
        message: 'Price must be a valid non-negative number'
      });
    }
    const existingProduct = await Product.findOne({
      title: {
        $regex: `^${title.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`,
        $options: 'i'
      }
    });

    if (existingProduct) {
      return res.status(409).json({
        message: 'Product already exists'
      });
    }
    // Validate image
    if (!req.file) {
      return res.status(400).json({
        message: 'Product image is required'
      });
    }

    // Generate sequential numeric ID atomically
    const counter = await Counter.findByIdAndUpdate(
      'productId',
      { $inc: { sequence_value: 1 } },
      { new: true, upsert: true, setDefaultsOnInsert: true }
    );

   const product = await Product.create({
  id: counter.sequence_value,
  title: title.trim(),
  normalizedTitle: title.trim().toLowerCase(),
  price: parsedPrice,
  image: `/uploads/products/${req.file.filename}`
});

    res.status(201).json({
      message: 'Product created successfully',
      product
    });
  } catch (error) {
    res.status(500).json({
      message: 'Failed to create product',
      error: error.message
    });
  }
};

module.exports = {
  getAllProducts,
  createProduct
};
