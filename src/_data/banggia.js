/* Boc bang gia (goc/banggia.json - sua qua /admin). Con "nhap" + build PROD -> an gia. */
import fs from "node:fs";

export default function () {
  const d = JSON.parse(fs.readFileSync(new URL("./goc/banggia.json", import.meta.url), "utf8"));
  const prod = process.env.CONTEXT === "production";
  if (!(d.nhap && prod)) return { ...d, anSo: false };
  return {
    ...d,
    anSo: true,
    ghiChu: "Thợ kiểm tra và báo giá từng hạng mục trước khi sửa — anh/chị đồng ý mới làm.",
    hangMuc: d.hangMuc.map((m) => ({ ...m, gia: "" })),
  };
}
