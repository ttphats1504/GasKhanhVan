import { OrderContactButton } from "@/components/common/OrderContact";
import { useMobileCart } from "@/components/common/CartFeedback";
import Link from "next/link";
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
  message,
} from "antd";
import { useRouter } from "next/router";
import { useEffect, useRef, useState } from "react";
import { submitOrder, type CheckoutForm } from "@/apis/submitOrder";
import formatCurrency from "@/utils/formatCurrency";

const { Text } = Typography;

export default function CheckoutPage() {
  const openCart = useMobileCart();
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
      <div className="mx-auto max-w-5xl py-3">
        <h1 className="text-2xl font-extrabold">Đặt giao hàng</h1>
        <p className="mb-5 mt-2 text-sm leading-relaxed text-slate-600">
          Cửa hàng sẽ gọi xác nhận đơn và thời gian giao. Bạn không cần thanh toán trực tuyến.
        </p>
        <Row gutter={[16, 16]}>
          <Col xs={24} lg={10}>
            <Card title="Sản phẩm giao" extra={<Link href="/gio-hang" onClick={openCart}>Chỉnh sửa</Link>}>
              <ul className="divide-y divide-slate-100">
                {items.map(item => (
                  <li key={item.product_id} className="flex flex-wrap justify-between gap-2 py-3 text-sm">
                    <span className="min-w-0 [overflow-wrap:anywhere]">{item.quantity} × {item.name}</span>
                    <strong>{formatCurrency(item.price * item.quantity)}</strong>
                  </li>
                ))}
              </ul>
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2 border-t pt-4">
                <span>Tạm tính</span>
                <strong className="text-lg text-brand-700">{formatCurrency(totalAmount)}</strong>
              </div>
              <OrderContactButton className="mt-4 w-full" />
            </Card>
          </Col>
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
                  {loading ? "Đang gửi…" : "Gửi yêu cầu giao hàng"}
                </Button>
              </Form>
            </Card>
          </Col>


        </Row>
      </div>
    </MainLayout>
  );
}
