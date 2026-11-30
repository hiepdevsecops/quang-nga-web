/* Boc du lieu kinh doanh (goc/kinhdoanh.json - sua qua /admin).
   Khi con "nhap": true va dang build PROD (suabeptuquangnga.com) -> KHONG cong bo
   so chua duoc chu xac nhan, thay bang cau chung. Ban xem truoc / may local van thay so nhap. */
import fs from "node:fs";

export default function () {
  const d = JSON.parse(fs.readFileSync(new URL("./goc/kinhdoanh.json", import.meta.url), "utf8"));
  const prod = process.env.CONTEXT === "production";
  if (!(d.nhap && prod)) return { ...d, anSo: false };
  return {
    ...d,
    anSo: true,
    phiKiemTra: "Phí kiểm tra (nếu có) được báo rõ trước khi thợ đến",
    phiKiemTraNgan: "báo phí rõ trước khi đến",
    thoiGianCoMat: "",
    baoHanh: "có thời hạn rõ ràng",
    khuVuc: "Hà Nội",
    gioLamViec: "Hỗ trợ 24/7 qua điện thoại, Zalo – thợ đến theo lịch hẹn",
    gioMo: "",
    gioDong: "",
  };
}
