import MainLayout from "@/layouts/MainLayout";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import {
  removeFromCart,
  increaseQuantity,
  decreaseQuantity,
  clearCart,
} from "@/redux/slices/cartSlice";
import {
  Button,
  Table,
  InputNumber,
  Space,
  Typography,
  Empty,
  Card,
  Row,
  Col,
  Image,
} from "antd";
import { DeleteOutlined, ShoppingCartOutlined } from "@ant-design/icons";
import Link from "next/link";
import formatCurrency from "@/utils/formatCurrency";

const { Title, Text } = Typography;

export default function CartPage() {
  const dispatch = useAppDispatch();
  const { items, totalAmount, totalQuantity } = useAppSelector(
    (state) => state.cart
  );

  const columns = [
    {
      title: "Sản phẩm",
      dataIndex: "name",
      key: "name",
      render: (_: any, record: any) => (
        <Space>
          <Image
            src={record.image || "/placeholder.png"}
            alt={record.name}
            width={60}
            height={60}
            style={{ objectFit: "cover", borderRadius: 8 }}
            preview={false}
          />
          <Text strong>{record.name}</Text>
        </Space>
      ),
    },
    {
      title: "Đơn giá",
      dataIndex: "price",
      key: "price",
      render: (price: number) => (
        <Text style={{ color: "#F14A00" }}>{formatCurrency(price)}</Text>
      ),
    },
    {
      title: "Số lượng",
      dataIndex: "quantity",
      key: "quantity",
      render: (_: any, record: any) => (
        <Space>
          <Button
            size="small"
            onClick={() => dispatch(decreaseQuantity(record.product_id))}
            disabled={record.quantity <= 1}
          >
            -
          </Button>
          <InputNumber value={record.quantity} readOnly style={{ width: 50 }} />
          <Button
            size="small"
            disabled={record.quantity >= record.stock}
            onClick={() => dispatch(increaseQuantity(record.product_id))}
          >
            +
          </Button>
        </Space>
      ),
    },
    {
      title: "Thành tiền",
      key: "total",
      render: (_: any, record: any) => (
        <Text strong style={{ color: "#F14A00" }}>
          {formatCurrency(record.price * record.quantity)}
        </Text>
      ),
    },
    {
      title: "",
      key: "action",
      render: (_: any, record: any) => (
        <Button
          type="text"
          danger
          aria-label={"Xóa " + record.name}
          icon={<DeleteOutlined />}
          onClick={() => dispatch(removeFromCart(record.product_id))}
        />
      ),
    },
  ];

  if (items.length === 0) {
    return (
      <MainLayout>
        <div style={{ padding: "40px 20px", textAlign: "center" }}>
          <Empty
            image={<ShoppingCartOutlined style={{ fontSize: 80, color: "#ccc" }} />}
            description="Giỏ hàng trống"
          >
            <Link href="/">
              <Button type="primary" size="large">
                Tiếp tục mua sắm
              </Button>
            </Link>
          </Empty>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ padding: "20px" }}>
        <Title level={2}>
          <ShoppingCartOutlined /> Giỏ hàng ({totalQuantity} sản phẩm)
        </Title>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={16}>
            <Table
              columns={columns}
              dataSource={items}
              rowKey="product_id"
              scroll={{ x: 650 }}
              pagination={false}
            />
            <Button
              danger
              onClick={() => dispatch(clearCart())}
              style={{ marginTop: 16 }}
            >
              Xóa tất cả
            </Button>
          </Col>
          <Col xs={24} lg={8}>
            <Card>
              <Title level={4}>Tổng đơn hàng</Title>
              <div style={{ marginBottom: 16 }}>
                <Row justify="space-between">
                  <Text>Số lượng:</Text>
                  <Text strong>{totalQuantity} sản phẩm</Text>
                </Row>
                <Row justify="space-between" style={{ marginTop: 8 }}>
                  <Text>Tổng tiền:</Text>
                  <Title level={3} style={{ color: "#F14A00", margin: 0 }}>
                    {formatCurrency(totalAmount)}
                  </Title>
                </Row>
              </div>
              <Link href="/checkout">
                <Button type="primary" size="large" block>
                  Tiến hành đặt hàng
                </Button>
              </Link>
            </Card>
          </Col>
        </Row>
      </div>
    </MainLayout>
  );
}

