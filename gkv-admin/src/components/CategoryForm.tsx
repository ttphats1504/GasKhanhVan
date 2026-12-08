import React, { useState, useEffect } from "react";
import { Form, Input, InputNumber, Button, Modal, message, Flex, Select } from "antd";
import { RedoOutlined } from "@ant-design/icons";
import handleAPI from "../apis/handleAPI";
import { UploadFile } from "antd/es/upload/interface";
import Category from "../models/Category";

interface CategoryFormProps {
  visible: boolean;
  onClose: () => void;
  onSuccess: (newCategory: Category) => void;
  category?: Category | null; // If provided, form will be in edit mode
  parentId: number | null;
}

interface CategoryOption {
  id: number;
  name: string;
}

const CategoryForm: React.FC<CategoryFormProps> = ({
  visible,
  onClose,
  onSuccess,
  category,
}) => {
  const [form] = Form.useForm();
  const [file, setFile] = useState<UploadFile | null>(null);
  const isEditing = !!category;
  const [categories, setCategories] = useState<CategoryOption[]>([]);

  useEffect(() => {
    // Fetch all categories for parent select
    handleAPI("/api/categories", "get").then((res: any) => {
      setCategories(res);
    });
  }, []);

  useEffect(() => {
    if (category) {
      form.setFieldsValue({ ...category, sortOrder: category.sortOrder ?? null });
    } else {
      form.resetFields();
    }
  }, [category, form]);

  // Handle file change
  // const handleFileChange = ({file}: any) => {
  //   setFile(file)
  // }

  // Handle form submission
  const handleSubmit = async (values: Omit<Category, "id">) => {
    // if (!file && !isEditing) {
    //   message.error('Please upload an image!')
    //   return
    // }

    const formData = new FormData();
    formData.append("name", values.name);
    formData.append("slug", values.slug);
    formData.append("sortOrder", values.sortOrder?.toString() ?? "");
    if (values.parentId) {
      formData.append("parentId", values.parentId.toString());
    }
    // Cast file to Blob safely
    const fileBlob = file as unknown as Blob;
    // Append file as Blob
    formData.append("image", fileBlob);

    console.log(
      "📝 FormData before sending:",
      Object.fromEntries(formData.entries()),
    );

    try {
      const response: any = isEditing
        ? await handleAPI(`/api/categories/${category?.id}`, "put", formData, {
            "Content-Type": "multipart/form-data",
          })
        : await handleAPI("/api/categories", "post", formData, {
            "Content-Type": "multipart/form-data",
          });

      if (response) {
        message.success(
          `Cylinder ${isEditing ? "updated" : "added"} successfully!`,
        );
        onSuccess(response); // Update the table
        onClose();
        form.resetFields();
        setFile(null);
      }
    } catch (error) {
      message.error(`Error ${isEditing ? "updating" : "adding"} cylinder`);
    }
  };

  return (
    <Modal
      title={isEditing ? "Edit Category" : "Add Category"}
      open={visible}
      onCancel={onClose}
      footer={null}
    >
      <Form form={form} onFinish={handleSubmit} layout="vertical">
        <Form.Item
          label="Name"
          name="name"
          rules={[
            { required: true, message: "Please enter the category name!" },
          ]}
        >
          <Input placeholder="Enter category name" />
        </Form.Item>
        <Form.Item
          label="Thứ tự menu"
          name="sortOrder"
          extra="Số nhỏ hiện trước trong cùng cấp. Để trống để xếp sau các mục đã đặt thứ tự."
          rules={[{ type: "integer", min: 0, max: 2147483647, message: "Nhập số nguyên từ 0 đến 2147483647." }]}
        >
          <InputNumber min={0} max={2147483647} precision={0} placeholder="Tự động" />
        </Form.Item>
        <Form.Item
          label="Slug"
          name="slug"
          rules={[{ required: true, message: "Please enter the slug!" }]}
        >
          <Input placeholder="Enter slug" />
        </Form.Item>
        {/* <Form.Item label='Upload Image' name='image'>
          <Upload.Dragger
            name='image'
            beforeUpload={(file) => {
              handleFileChange({file})
              return false // Prevent automatic upload
            }}
            maxCount={1}
            onRemove={() => setFile(null)}
          >
            <p className='ant-upload-drag-icon'>
              <UploadOutlined />
            </p>
            <p>Click or drag file to upload</p>
          </Upload.Dragger>
        </Form.Item> */}
        <Form.Item label="Parent Category" name="parentId">
          <Select placeholder="Select parent category" allowClear>
            {categories
              .filter((c: any) => !category || c.id !== category.id) // avoid setting itself as parent
              .map((c) => (
                <Select.Option key={c.id} value={c.id}>
                  {c.name}
                </Select.Option>
              ))}
          </Select>
        </Form.Item>
        <Form.Item>
          {isEditing ? (
            <Button type="primary" htmlType="submit">
              Update Category
            </Button>
          ) : (
            <Flex gap={8}>
              <Button type="primary" htmlType="submit">
                Add Category
              </Button>
              <Button
                type="dashed"
                icon={<RedoOutlined />}
                onClick={() => form.resetFields()}
              >
                Clear
              </Button>
            </Flex>
          )}
        </Form.Item>
      </Form>
    </Modal>
  );
};

export default CategoryForm;
