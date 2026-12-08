import React, {useState, useEffect, useRef} from 'react'
import {Table, Button, Popconfirm, message, Input, Card, Row, Col, Space} from 'antd'
import {ArrowUpOutlined, ArrowDownOutlined, EditOutlined, DeleteOutlined, PlusOutlined} from '@ant-design/icons'

import handleAPI from '../apis/handleAPI'
import CategoryForm from './CategoryForm'
import Category from '../models/Category'

const fetchCategoryDatas = async () => {
  const api = '/api/categories'
  try {
    const res = await handleAPI(api, 'get')
    return res
  } catch (error) {
    console.error('Error fetching Categories:', error)
    return null
  }
}

const CategoryList: React.FC = () => {
  const [categories, setCategories] = useState<Category[]>([])
  const [modalVisible, setModalVisible] = useState(false)
  const [editingCategory, setEditingCategory] = useState<Category | null>(null)
  const [loading, setLoading] = useState<boolean>(false)
  const [moving, setMoving] = useState(false)
  const moveInProgress = useRef(false)

  const fetchData = async () => {
    setLoading(true)

    const res: any = await fetchCategoryDatas() // Call the function

    if (Array.isArray(res)) setCategories(res)

    setLoading(false)
  }

  // Fetch data from the backend
  useEffect(() => {
    fetchData()
  }, [])

  const neighbors = new Map<string, {up?: Category; down?: Category}>()
  function indexNeighbors(siblings: Category[]) {
    siblings.forEach((item, index) => {
      neighbors.set(item.id, {up: siblings[index - 1], down: siblings[index + 1]})
      if (item.children) indexNeighbors(item.children)
    })
  }
  indexNeighbors(categories)

  const moveCategory = async (category: Category, direction: 'up' | 'down') => {
    const neighbor = neighbors.get(category.id)?.[direction]
    if (!neighbor || moveInProgress.current) return

    moveInProgress.current = true
    setMoving(true)
    try {
      await handleAPI(`/api/categories/${category.id}/order`, 'patch', {
        direction,
        neighborId: Number(neighbor.id),
      })
      message.success('Đã lưu thứ tự menu.')
    } catch (error) {
      const detail = (error as {error?: string} | null)?.error
      message.error(detail || 'Không đổi được thứ tự menu.')
    } finally {
      await fetchData()
      moveInProgress.current = false
      setMoving(false)
    }
  }

  // Handle delete action
  const handleDelete = async (id: string) => {
    try {
      await handleAPI(`/api/categories/${id}`, 'delete')

      // Update UI by removing deleted item
      setCategories((prevCategories) => prevCategories.filter((category) => category.id !== id))

      message.success('Category deleted successfully!')
      fetchData()
    } catch (error) {
      message.error('Error deleting category')
    }
  }

  const handleAddSuccess = (newCategory: Category) => {
    setCategories((prev) =>
      editingCategory
        ? prev.map((c) => (c.id === newCategory.id ? newCategory : c))
        : [...prev, newCategory]
    )
    setEditingCategory(null)
    fetchData()
  }

  // Table columns
  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
      key: 'id',
    },
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: 'Thứ tự menu',
      dataIndex: 'sortOrder',
      key: 'sortOrder',
      render: (order: number | null | undefined, category: Category) => (
        <Space size={4}>
          <Button
            size='small'
            icon={<ArrowUpOutlined />}
            aria-label={`Đưa ${category.name} lên`}
            title='Đưa lên'
            disabled={loading || moving || !neighbors.get(category.id)?.up}
            onClick={() => moveCategory(category, 'up')}
          />
          <Button
            size='small'
            icon={<ArrowDownOutlined />}
            aria-label={`Đưa ${category.name} xuống`}
            title='Đưa xuống'
            disabled={loading || moving || !neighbors.get(category.id)?.down}
            onClick={() => moveCategory(category, 'down')}
          />
          {order ?? 'Tự động'}
        </Space>
      ),
    },
    {
      title: 'Slug',
      dataIndex: 'slug',
      key: 'slug',
    },
    // {
    //   title: 'Image',
    //   dataIndex: 'image',
    //   key: 'image',
    //   render: (image: string) => (
    //     <img src={image || ''} alt='product' style={{width: '50px', height: '50px'}} />
    //   ),
    // },
    {
      title: 'Action',
      key: 'action',
      render: (_: any, record: Category) => (
        <span>
          <Button
            type='link'
            icon={<EditOutlined />}
            onClick={() => {
              setEditingCategory(record)
              setModalVisible(true)
            }}
          >
            Edit
          </Button>
          <Popconfirm
            title='Are you sure you want to delete this category?'
            onConfirm={() => handleDelete(record.id)}
            okText='Yes'
            cancelText='No'
          >
            <Button type='link' danger icon={<DeleteOutlined />}>
              Delete
            </Button>
          </Popconfirm>
        </span>
      ),
    },
  ]

  // const buildTree = (list: Category[]) => {
  //   const map: {[key: number]: any} = {}
  //   const roots: Category[] = []

  //   list.forEach((item: any) => (map[item.id] = {...item, children: []}))

  //   list.forEach((item: any) => {
  //     if (item.parentId) {
  //       map[item.parentId]?.children.push(map[item.id])
  //     } else {
  //       roots.push(map[item.id])
  //     }
  //   })

  //   return roots
  // }

  return (
    <Card
      title='Manage Gas Category'
      extra={
        <Button
          type='primary'
          icon={<PlusOutlined />}
          onClick={() => {
            setEditingCategory(null)
            setModalVisible(true)
          }}
        >
          Add New Product
        </Button>
      }
      style={{margin: '20px'}}
    >
      <Row gutter={[16, 16]}>
        <Col span={24}>
          <Input.Search
            placeholder='Search category...'
            style={{marginBottom: '20px', width: '300px'}}
          />
        </Col>
        <Col span={24}>
          <Table<Category>
            columns={columns}
            dataSource={categories}
            loading={loading}
            rowKey='id'
            pagination={{pageSize: 5}}
            expandable={{defaultExpandAllRows: true}}
          />
        </Col>
      </Row>

      <CategoryForm
        visible={modalVisible}
        onClose={() => {
          setModalVisible(false)
          setEditingCategory(null)
        }}
        onSuccess={handleAddSuccess}
        category={editingCategory}
        parentId={editingCategory?.parentId ? Number(editingCategory.parentId) : null}
      />
    </Card>
  )
}

export default CategoryList
