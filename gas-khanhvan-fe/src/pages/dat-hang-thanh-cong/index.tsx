import { useRouter } from "next/router";
import MainLayout from "@/layouts/MainLayout";
import { Button, Result } from "antd";
import Link from "next/link";
import { CheckCircleOutlined } from "@ant-design/icons";

export default function OrderSuccessPage() {
  const { id, contact } = useRouter().query;
  return (
    <MainLayout>
      <div style={{ padding: "60px 20px", textAlign: "center" }}>
        <Result
          icon={<CheckCircleOutlined style={{ color: "#52c41a", fontSize: 80 }} />}
          title={typeof id === "string" && /^\d+$/.test(id) ? "Đã nhận đơn hàng #" + id : "Đặt hàng thành công!"}
          subTitle={contact === "1" ? (
            <span>
              Đơn đã được lưu nhưng cửa hàng chưa nhận được thông báo.
              Vui lòng gọi <a href="tel:02837731612">028 3773 1612</a> và đọc mã đơn để xác nhận.
              Bạn không cần đặt lại.
            </span>
          ) : "Cửa hàng sẽ gọi cho bạn để xác nhận đơn hàng và thời gian giao."}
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

