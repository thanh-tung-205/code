import Footer from "@/components/footer/footer"
import Header from "@/components/header/Header";

export default function ExchangePolicyPage() {
  return (
    <>
    <Header />
    <div className="bg-gray-50 py-12 px-6 lg:px-12 pb-[100px]">
      <div className="max-w-4xl mx-auto space-y-10">
        
        {/* Tiêu đề */}
        <h1 className="text-3xl font-bold text-gray-900 text-center">
          Quy Định Đổi Trả Hàng
        </h1>
        <p className="text-center text-gray-600">
          Chính sách đổi trả được áp dụng nhằm đảm bảo quyền lợi tốt nhất cho khách hàng khi mua sắm.
        </p>

        {/* Điều kiện đổi hàng */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">1. Điều kiện đổi hàng</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Sản phẩm còn nguyên tem mác, chưa qua sử dụng, chưa giặt tẩy.</li>
            <li>Yêu cầu đổi hàng được gửi trong vòng <strong>3 ngày</strong> kể từ ngày nhận hàng.</li>
            <li>Sản phẩm lỗi do nhà sản xuất hoặc giao nhầm size/mẫu.</li>
          </ul>
        </div>

        {/* Trường hợp không áp dụng */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">2. Trường hợp không áp dụng đổi hàng</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Sản phẩm trong chương trình khuyến mãi đặc biệt (Clearance Sale, Flash Sale...).</li>
            <li>Sản phẩm đã qua sử dụng, bị dơ bẩn, hư hỏng do khách hàng.</li>
            <li>Không có đầy đủ phụ kiện/hộp (nếu có) đi kèm.</li>
          </ul>
        </div>

        {/* Quy trình đổi hàng */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">3. Quy trình đổi hàng</h2>
          <ol className="list-decimal list-inside text-gray-700 space-y-2">
            <li>Liên hệ CSKH qua Hotline: <strong>1900 123 456</strong> hoặc Zalo/Email để thông báo đổi hàng.</li>
            <li>Gửi sản phẩm cần đổi về địa chỉ: <strong>123 Đường ABC, Quận 1, TP.HCM</strong>.</li>
            <li>Sau khi nhận và kiểm tra sản phẩm, shop sẽ gửi lại sản phẩm mới cho khách hàng.</li>
          </ol>
        </div>

        {/* Chi phí đổi hàng */}
        <div className="bg-white rounded-xl shadow-md p-6 space-y-4">
          <h2 className="text-2xl font-semibold text-gray-800">4. Chi phí đổi hàng</h2>
          <ul className="list-disc list-inside text-gray-700 space-y-2">
            <li>Nếu lỗi từ nhà sản xuất hoặc shop: Miễn phí 100% phí vận chuyển.</li>
            <li>Nếu khách muốn đổi size/mẫu: Khách hàng chịu phí vận chuyển 2 chiều.</li>
          </ul>
        </div>

        {/* Lưu ý */}
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-6">
          <h2 className="text-xl font-semibold text-yellow-700">Lưu ý</h2>
          <p className="text-yellow-800">
            Shop chỉ hỗ trợ <strong>đổi hàng</strong>, không áp dụng <strong>hoàn tiền</strong> trong mọi trường hợp (trừ khi hàng lỗi không còn sản phẩm thay thế).
          </p>
        </div>

      </div>
    </div>
    <Footer/>
  </>
  );
}
