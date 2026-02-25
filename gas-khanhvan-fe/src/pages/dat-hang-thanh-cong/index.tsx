import MainLayout from "@/layouts/MainLayout";
import { Button, Result } from "antd";
import Link from "next/link";
import { CheckCircleOutlined } from "@ant-design/icons";

export default function OrderSuccessPage() {
  return (
    <MainLayout>
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <Result
          icon={<CheckCircleOutlined style={{ color: "#52c41a", fontSize: 80 }} />}
          title="Đặt hàng thành công!"
          subTitle="Cảm ơn bạn đã đặt hàng. Chúng tôi sẽ liên hệ với bạn trong thời gian sớm nhất để xác nhận đơn hàng."
          extra={[
            <Link href="/" key="home">
              <Button type="primary" size="large">
                Về trang chủ
              </Button>
            </Link>,
            <Link href="/san-pham" key="products">
              <Button size="large">Tiếp tục mua sắm</Button>
            </Link>,
          ]}
        />
      </div>
    </MainLayout>
  );
}

