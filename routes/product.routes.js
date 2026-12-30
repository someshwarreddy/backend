
const express = require('express');
const router = express.Router();

const { verifyToken } = require('../middleware/verifyToken');
const { allowRoles } = require('../middleware/checkRole');
const productUpload = require('../middleware/productUpload');

const {
  getAllProducts,
  createProduct
} = require('../controllers/product.controller');

// Get products (Authenticated users)
router.get('/', verifyToken, getAllProducts);

// Create product (Admin only)
router.post(
  '/',
  verifyToken,
  allowRoles('admin'),
  productUpload.single('image'),
  createProduct
);

module.exports = router;
