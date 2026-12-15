import glass from "@/styles/common/OrderGlass.module.scss";
import { useState } from "react";
import { Modal } from "antd";
import { useAppDispatch } from "@/redux/hooks";
import { clearCart } from "@/redux/slices/cartSlice";

export default function ClearCartButton() {
  const dispatch = useAppDispatch();
  const [confirming, setConfirming] = useState(false);

  return (
    <>
      <button
        type="button"
        className="min-h-11 whitespace-nowrap px-1 text-sm font-medium text-red-600 hover:text-red-800"
        onClick={() => setConfirming(true)}
      >
        Xóa tất cả
      </button>
      <Modal
        centered
        className={glass.dialog}
        classNames={{ mask: glass.mask }}
        zIndex={1400}
        open={confirming}
        title="Xóa tất cả sản phẩm khỏi giỏ hàng?"
        okText="Xóa hết"
        cancelText="Hủy"
        okButtonProps={{ danger: true, size: "large" }}
        cancelButtonProps={{ size: "large" }}
        onCancel={() => setConfirming(false)}
        onOk={() => {
          setConfirming(false);
          dispatch(clearCart());
        }}
      />
    </>
  );
}
