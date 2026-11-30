/* ====== THONG TIN CO DINH CUA WEBSITE ======
   Lien he (so dien thoai, Zalo, ban do) o lienhe.json; cam ket/phi kiem tra o kinhdoanh.json
   -> nguoi van hanh tu sua trong trang /admin. */
export default {
  name: "Sửa Chữa Thiết Bị Bếp Quang Nga",
  brand: "QUANG NGA",
  tagline: "Sửa bếp từ & thiết bị bếp tại nhà Hà Nội",
  url: "https://suabeptuquangnga.com",
  email: "",
  googleVerify: "LW01kF7VGaP288o8JtfWZGAlJiOAFRMDfZ07BOEsJSY",
  // Nut Zalo/Goi tren Deploy Preview chi la xem thu; build production chan neu con so lieu nhap
  context: process.env.CONTEXT || "local",
};
