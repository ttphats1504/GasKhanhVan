import MainLayout from "@/layouts/MainLayout";
import { useAppDispatch, useAppSelector } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";
import {
  Button,
  Form,
  Input,
  Typography,
  Card,
  Row,
  Col,
  Divider,
  message,
  List,
  Image,
} from "antd";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { submitOrder, type CheckoutForm } from "@/apis/submitOrder";
import formatCurrency from "@/utils/formatCurrency";

const { Title, Text } = Typography;

export default function CheckoutPage() {
  const [form] = Form.useForm();
  const dispatch = useAppDispatch();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const submitted = useRef(false);
  const [mounted, setMounted] = useState(false);

  const { items, totalAmount } = useAppSelector((state) => state.cart);

  // Avoid router.push during SSR/prerender (empty cart on server)
  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted || submitted.current) return;
    if (items.length === 0) {
      router.replace("/gio-hang");
    }
  }, [mounted, items.length, router]);

  const handleSubmit = async (values: CheckoutForm) => {
    if (items.length === 0) {
      message.error("Giỏ hàng trống!");
      return;
    }

    if (submitted.current) return;
    submitted.current = true;
    setLoading(true);
    try {
      const { id, needsCall } = await submitOrder(values, items);
      dispatch(clearCart());
      const url = "/dat-hang-thanh-cong?id=" + id + (needsCall ? "&contact=1" : "");
      void router.replace(url).catch(() => window.location.replace(url));
    } catch (error) {
      submitted.current = false;
      message.error(error instanceof Error && !(error instanceof TypeError)
        ? error.message
        : "Không kết nối được cửa hàng. Vui lòng kiểm tra kết nối.");
      setLoading(false);
    }
  };

  if (!mounted || items.length === 0) {
    return (
      <MainLayout>
        <div style={{ padding: 40, textAlign: "center" }}>
          <Text type="secondary">Đang chuyển hướng…</Text>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div style={{ padding: "20px" }}>
        <Title level={2}>Thanh toán</Title>

        <Row gutter={[24, 24]}>
          <Col xs={24} lg={14}>
            <Card title="Thông tin giao hàng">
              <Form
                form={form}
                disabled={loading}
                layout="vertical"
                onFinish={handleSubmit}
                size="large"
              >
                <Form.Item
                  name="customer_name"
                  label="Họ và tên người nhận"
                  rules={[{ required: true, whitespace: true, message: "Vui lòng nhập họ tên!" }]}
                >
                  <Input autoComplete="name" maxLength={255} placeholder="Nhập họ và tên" />
                </Form.Item>

                <Form.Item
                  name="phone"
                  label="Số điện thoại"
                  rules={[
                    { required: true, message: "Vui lòng nhập số điện thoại!" },
                    {
                      pattern: /^[0-9]{10,11}$/,
                      message: "Số điện thoại không hợp lệ!",
                    },
                  ]}
                >
                  <Input type="tel" autoComplete="tel" placeholder="Nhập số điện thoại" />
                </Form.Item>

                <Form.Item
                  name="address"
                  label="Địa chỉ giao hàng"
                  rules={[
                    { required: true, whitespace: true, message: "Vui lòng nhập địa chỉ!" },
                  ]}
                >
                  <Input.TextArea
                    autoComplete="street-address"
                    maxLength={500}
                    rows={3}
                    placeholder="Nhập địa chỉ giao hàng"
                  />
                </Form.Item>

                <Button
                  type="primary"
                  htmlType="submit"
                  loading={loading}
                  block
                  style={{ height: 48 }}
                >
                  {loading ? "Đang gửi đơn…" : "Xác nhận đặt hàng"}
                </Button>
              </Form>
            </Card>
          </Col>

          <Col xs={24} lg={10}>
            <Card title="Đơn hàng của bạn">
              <List
                dataSource={items}
                renderItem={(item) => (
                  <List.Item>
                    <List.Item.Meta
                      avatar={
                        <Image
                          src={item.image || "/placeholder.png"}
                          alt={item.name}
                          width={50}
                          height={50}
                          style={{ objectFit: "cover", borderRadius: 4 }}
                          preview={false}
                        />
                      }
                      title={item.name}
                      description={`SL: ${item.quantity} x ${formatCurrency(item.price)}`}
                    />
                    <Text strong style={{ color: "#F14A00" }}>
                      {formatCurrency(item.price * item.quantity)}
                    </Text>
                  </List.Item>
                )}
              />
              <Divider />
              <Row justify="space-between">
                <Title level={4}>Tổng cộng:</Title>
                <Title level={3} style={{ color: "#F14A00", margin: 0 }}>
                  {formatCurrency(totalAmount)}
                </Title>
              </Row>
            </Card>
          </Col>
        </Row>
      </div>
    </MainLayout>
  );
}
