// The client-facing list. A number never changes or gets used again; edit a note in place.
// Numbers match the second tab of the client's Google Doc; later rounds carry on from the last number.
// A change that shows on several pages has "spots", one per page, all under the same number.
// page: "*" shows on every page. at: first visible match is marked.
const ROUND = "Cập nhật 27/12/2026"
// Only the newest round is listed (the user's wish, 27 Dec). Earlier entries: changes-1-13.txt and changes-14-17.txt beside this file.
const CHANGES = [
  { n: 18, title: "Thanh menu to thêm lần nữa", page: "*", at: ["header nav a[href=\"#about\"]", "header a[aria-label] img"], corner: "under-right", note: "Thanh cao hơn, logo, tên công ty và chữ menu đều to thêm, menu vẫn nằm trên một dòng. Màn hình càng rộng, chữ càng to. Khi cuộn xuống, thanh gọn lại." },
  { n: 19, title: "Mở trang là thấy ảnh lớn, ảnh lướt ngang", page: "/", at: ["#home [role=\"group\"] button:last-child"], corner: "right", note: "Màn hình đầu chỉ có thanh menu và ảnh tràn hai bên. Ảnh tự lướt ngang, trên điện thoại vuốt được. Cuộn xuống mới đến phần Khám phá Việt Nam." },
]
// Every place a number appears, in viewing order. key is "1" or "8-0".
const STOPS = CHANGES.flatMap((c) => (c.spots ? c.spots.map((s, i) => ({ ...c, ...s, key: `${c.n}-${i}` })) : [{ ...c, key: String(c.n) }]))
// One line under the top bar, on the pages that need it.
const NOTES = {
  "/car-rental": "Giá xe ở trang này đang là giá mẫu.",
  "/services": "Đây là bản xem thử, form chưa gửi đi đâu cả.",
  "/tour": "Trong bản xem thử, chỉ tour “Pleiku – Kon Tum – Măng Đen (3 ngày 2 đêm)” có đủ lịch trình.",
}
