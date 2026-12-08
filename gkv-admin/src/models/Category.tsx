interface Category {
  id: string
  name: string
  image: string
  slug: string
  parentId: number
  sortOrder?: number | null
  children?: Category[]
}

export default Category
