import express from 'express'
import {
  addProduct,
  getAllProducts,
  getProductById,
  getProductByName,
  getProductBySlug,
  setFeatured,
  updateProduct,
  deleteProduct,
  askGemini,
} from '../controllers/productsController'
import {uploadProduct} from '../utils/multer'

const router = express.Router()

router.post('/', uploadProduct.single('image'), addProduct)
router.get('/', getAllProducts)
router.get('/:id', getProductById)
router.get('/:name', getProductByName)
router.get('/slug/:slug', getProductBySlug)
router.patch('/:id/featured', setFeatured)
router.put('/:id', uploadProduct.single('image'), updateProduct)
router.delete('/:id', deleteProduct)
router.post('/ask-ai', askGemini)

export default router
