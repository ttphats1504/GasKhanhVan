import express from 'express'
import {
  addCategory,
  getAllCategories,
  getCategoryById,
  getCategoryBySlug,
  updateCategory,
  moveCategory,
  deleteCategory,
} from '../controllers/categoriesController'
import upload from '../utils/multer'

const router = express.Router()

router.post('/', upload.single('image'), addCategory)
router.get('/', getAllCategories)
router.get('/:id', getCategoryById)
router.get('/slug/:slug', getCategoryBySlug)
router.put('/:id', upload.single('image'), updateCategory)
router.patch('/:id/order', moveCategory)
router.delete('/:id', deleteCategory)

export default router
