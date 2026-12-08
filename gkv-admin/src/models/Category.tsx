interface Category {
  id: string
  name: string
  image: string
  slug: string
  parentId: number
  sortOrder?: number | null
}

export default Category
