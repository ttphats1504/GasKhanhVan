import {Request, Response} from 'express'
import Category from '../models/CategoryModel'
import sequelize from '../config/db'
import cloudinary from '../config/cloudinary'
import streamifier from 'streamifier'

function parseSortOrder(value: unknown): number | null | undefined {
  if (value === '' || value === null) return null
  if (typeof value !== 'number' && (typeof value !== 'string' || !/^\d+$/.test(value))) {
    return undefined
  }
  const order = Number(value)
  return Number.isInteger(order) && order >= 0 && order <= 2147483647 ? order : undefined
}

function sortCategoryTree(categories: Category[]): Category[] {
  categories.sort((left, right) =>
    (left.sortOrder ?? Number.MAX_SAFE_INTEGER) - (right.sortOrder ?? Number.MAX_SAFE_INTEGER) ||
    left.id - right.id
  )
  for (const category of categories) {
    if (category.children) sortCategoryTree(category.children)
  }
  return categories
}

// Create
export const addCategory = async (req: Request, res: Response) => {
  try {
    const {name, slug, parentId} = req.body
    const sortOrder = parseSortOrder(req.body.sortOrder ?? null)
    if (sortOrder === undefined) {
      res.status(400).json({error: 'Thứ tự menu phải là số nguyên từ 0 đến 2147483647.'})
      return
    }
    const file = req.file
    let imageUrl = ''

    if (file) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'categories',
            use_filename: true,
          },
          (error, result) => {
            if (error) return reject(error)
            resolve(result)
          }
        )

        streamifier.createReadStream(file.buffer).pipe(uploadStream)
      })

      imageUrl = (result as any).secure_url
    }

    const newCategory = await Category.create({
      name,
      image: imageUrl,
      slug,
      parentId: parentId || null,
      sortOrder,
    })

    res.status(201).json(newCategory)
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}

// Read All
export const getAllCategories = async (_req: Request, res: Response) => {
  try {
    const categories = await Category.findAll({
      where: {parentId: null}, // only root
      include: [
        {
          model: Category,
          as: 'children',
          include: [
            {model: Category, as: 'children'}, // 👈 allows 2-level nesting
          ],
        },
      ],
    })

    res.status(200).json(sortCategoryTree(categories))
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}

// Read One
export const getCategoryById = async (req: Request, res: Response) => {
  try {
    const {id} = req.params
    const category = await Category.findByPk(id, {
      include: [
        {
          model: Category,
          as: 'children',
          include: [
            {
              model: Category,
              as: 'children', // nested children (grandchildren)
            },
          ],
        },
      ],
    })
    if (!category) {
      res.status(404).json({message: 'Category not found'})
      return
    }
    if (category.children) sortCategoryTree(category.children)
    res.status(200).json(category)
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}

// Update
export const updateCategory = async (req: Request, res: Response) => {
  try {
    const {id} = req.params
    const {sortOrder: submittedOrder, ...changes} = req.body
    const sortOrder = parseSortOrder(submittedOrder)
    if (submittedOrder !== undefined && sortOrder === undefined) {
      res.status(400).json({error: 'Thứ tự menu phải là số nguyên từ 0 đến 2147483647.'})
      return
    }
    const file = req.file
    const existing = await Category.findByPk(id)
    if (!existing) {
      res.status(404).json({message: 'Category not found'})
      return
    }

    let imageUrl = existing.image
    if (file) {
      const result = await new Promise((resolve, reject) => {
        const uploadStream = cloudinary.uploader.upload_stream(
          {
            folder: 'categories',
            use_filename: true,
          },
          (error, result) => {
            if (error) return reject(error)
            resolve(result)
          }
        )

        streamifier.createReadStream(file.buffer).pipe(uploadStream)
      })

      imageUrl = (result as any).secure_url
    }

    await existing.update({
      ...changes,
      ...(sortOrder === undefined ? {} : {sortOrder}),
      image: imageUrl,
    })
    res.status(200).json(existing)
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}

export const moveCategory = async (req: Request, res: Response) => {
  const id = Number(req.params.id)
  const {direction, neighborId} = req.body ?? {}
  if (!Number.isSafeInteger(id) || id <= 0 || !Number.isSafeInteger(neighborId) ||
      (direction !== 'up' && direction !== 'down')) {
    res.status(400).json({error: 'Yêu cầu đổi thứ tự không hợp lệ.'})
    return
  }

  try {
    const category = await Category.findByPk(id)
    if (!category) {
      res.status(404).json({error: 'Không tìm thấy danh mục.'})
      return
    }

    const moved = await sequelize.transaction(async (transaction) => {
      const siblings = sortCategoryTree(await Category.findAll({
        where: {parentId: category.parentId},
        order: [['id', 'ASC']],
        lock: transaction.LOCK.UPDATE,
        transaction,
      }))
      const index = siblings.findIndex((item) => item.id === id)
      const target = index + (direction === 'up' ? -1 : 1)
      if (index < 0 || siblings[target]?.id !== neighborId) return false

      const neighbor = siblings[target]
      siblings[target] = siblings[index]
      siblings[index] = neighbor
      for (const [position, item] of siblings.entries()) {
        if (item.sortOrder !== position + 1) {
          await item.update({sortOrder: position + 1}, {transaction})
        }
      }
      return true
    })

    if (!moved) {
      res.status(409).json({error: 'Thứ tự đã thay đổi. Vui lòng thử lại.'})
      return
    }
    res.status(200).json({success: true})
  } catch {
    res.status(500).json({error: 'Không lưu được thứ tự menu.'})
  }
}

// Delete
export const deleteCategory = async (req: Request, res: Response) => {
  try {
    const {id} = req.params
    await Category.destroy({where: {id}})
    res.status(200).json({message: 'Category deleted successfully'})
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}

// Read by Slug
export const getCategoryBySlug = async (req: Request, res: Response) => {
  try {
    let {slug} = req.params

    // Handle cases where slug is nested: "parent/child"
    const slugParts = slug.split('/')

    let category
    if (slugParts.length === 1) {
      // simple slug
      category = await Category.findOne({
        where: {slug: slugParts[0]},
        include: [
          {
            model: Category,
            as: 'children',
            include: [{model: Category, as: 'children'}],
          },
        ],
      })
    } else {
      // nested slug: resolve last slug only
      const lastSlug = slugParts[slugParts.length - 1]
      category = await Category.findOne({
        where: {slug: lastSlug},
        include: [
          {
            model: Category,
            as: 'children',
            include: [{model: Category, as: 'children'}],
          },
        ],
      })
    }

    // if (!category) {
    //   res.status(404).json({message: 'Category not found'})
    // }

    if (category?.children) sortCategoryTree(category.children)
    res.status(200).json(category)
  } catch (err) {
    res.status(500).json({error: (err as Error).message})
  }
}
