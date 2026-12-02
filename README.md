# Chụp! Photobooth

Ứng dụng ghép ảnh chạy trực tiếp trong trình duyệt. Mở `dist/index.html` để sử dụng hoặc phục vụ thư mục `dist` trên một máy chủ tĩnh. Không cần cài thư viện hay cấu hình máy chủ xử lý ảnh.

Nếu muốn dùng địa chỉ localhost, chạy lệnh sau trong thư mục dự án rồi mở `http://127.0.0.1:8080`.

```powershell
python -m http.server 8080 --bind 127.0.0.1 --directory dist
```

- Chọn lưới 2×2, 3×3 hoặc dải ảnh dọc 1×3, 1×4.
- Chọn hoặc kéo thả ảnh JPG, PNG, WebP, AVIF hay GIF, tối đa 20 MB mỗi ảnh. Ảnh động được ghép thành ảnh tĩnh. Chọn ảnh thu nhỏ để đổi thứ tự hoặc xóa ảnh. Ảnh thừa sẽ xuất hiện lại khi chuyển sang bố cục lớn hơn.
- Chọn **Chụp bằng camera** để thêm ảnh trực tiếp vào các ô trống. Khi trình duyệt hỏi, hãy cho phép dùng camera. Trên thiết bị có nhiều camera, nút **Đổi camera** sẽ hiện trong cửa sổ chụp. Dùng HTTPS hoặc localhost nếu trình duyệt giới hạn camera khi mở tệp trực tiếp.
- Chọn 1 trong 9 kiểu khung và 8 bảng màu. Có thể đổi lời nhắn trên khung.
- Thử 8 bộ lọc nâng cao và 12 tùy chọn cơ bản. Sau khi chọn bộ lọc, dùng thanh **Cường độ** để chỉnh hiệu ứng từ 0% đến 100%. Hình thu nhỏ của bộ lọc dùng ảnh đầu tiên trong bố cục, hoặc ảnh mẫu nếu chưa thêm ảnh.
- Mục **Mẫu dải ảnh 1 × 4** có 6 thiết kế với hình ô ảnh và họa tiết riêng. Chọn một mẫu sẽ áp dụng dải 4 ảnh, màu gốc và lời nhắn gợi ý. Có thể đổi lại màu, sửa lời nhắn và xuất PNG 900 × 2700 px.
- Kéo từng ảnh trong bản xem trước để căn ảnh trong ô. Chọn một ảnh để chuyển giữa **Lấp đầy ô** và **Vừa toàn ảnh**, chỉnh mức phóng to hoặc đặt lại. Có thể dùng phím mũi tên khi ảnh đang được chọn.
- Khung có thể xuất PNG ngay cả khi còn ô trống. Ảnh và thiết lập nằm trong phiên làm việc hiện tại.

Thư mục `dist` chứa HTML, CSS, JavaScript và ảnh mẫu tạo bằng ImageGen. Các kiểu khung lấy cảm hứng từ những nhóm phong cách trên [thư viện Penci](https://penci.vn/mau-thiet-ke-bo-anh-photobooth.html).
