"use client";

import Footer from "@/components/footer/footer";
import Header from "@/components/header/Header";
import MaxWidthWrapper from "@/components/maxWidthWrapper";
import { Truck } from "lucide-react";

export default function ShippingPolicyPage() {
  return (
    <>
    <Header/>
    <MaxWidthWrapper>
    <div className="bg-gradient-to-b from-gray-50 to-white py-12 px-6 lg:px-12 pb-[100px]">
      <div className="max-w-4xl mx-auto">
        {/* Tiêu đề */}
        <div className="text-center mb-12">
          <Truck className="w-12 h-12 mx-auto text-[#B3123D]" />
          <h1 className="text-4xl font-bold mt-4 text-gray-900">
            Chính sách vận chuyển
          </h1>
          <p className="text-gray-600 mt-2">
            Thông tin chi tiết về phương thức và quy định giao hàng
          </p>
        </div>

        {/* Nội dung chính sách */}
        <div className="space-y-8 text-gray-700 leading-relaxed">
          <section>
            <h2 className="text-xl font-semibold text-[#B3123D] mb-2">
              1. Phạm vi giao hàng
            </h2>
            <p>
              Chúng tôi hỗ trợ giao hàng trên toàn quốc thông qua các đối tác
              vận chuyển uy tín. Một số khu vực vùng sâu, vùng xa có thể mất
              thêm thời gian giao hàng.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#B3123D] mb-2">
              2. Thời gian xử lý và giao hàng
            </h2>
            <ul className="list-disc list-inside space-y-1">
              <li>Đơn hàng sẽ được xử lý trong vòng <b>24 giờ</b> sau khi xác nhận.</li>
              <li>
                Thời gian giao hàng từ <b>2 - 5 ngày</b> tại khu vực trung tâm.
              </li>
              <li>
                Đối với khu vực ngoại tỉnh hoặc vùng xa: <b>5 - 7 ngày</b>.
              </li>
            </ul>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#B3123D] mb-2">
              3. Phí vận chuyển
            </h2>
            <p>
              Phí vận chuyển sẽ được tính dựa trên địa chỉ nhận hàng và trọng
              lượng sản phẩm. Chúng tôi có chương trình <b>miễn phí vận
              chuyển</b> cho đơn hàng từ <b>500.000đ</b> trở lên.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#B3123D] mb-2">
              4. Kiểm tra và nhận hàng
            </h2>
            <p>
              Quý khách vui lòng kiểm tra tình trạng sản phẩm trước khi ký nhận.
              Nếu phát hiện hư hỏng hoặc sai sót, xin vui lòng liên hệ ngay với
              bộ phận chăm sóc khách hàng để được hỗ trợ.
            </p>
          </section>

          <section>
            <h2 className="text-xl font-semibold text-[#B3123D] mb-2">
              5. Liên hệ hỗ trợ
            </h2>
            <p>
              Nếu có bất kỳ thắc mắc nào về chính sách vận chuyển, vui lòng liên
              hệ với chúng tôi qua email{" "}
              <a
                href="mailto:support@example.com"
                className="text-[#B3123D] underline"
              >
                aurashop.cloud1@gmail.com
              </a>{" "}
              hoặc hotline <b>+84 866 817 644</b>.
            </p>
          </section>
        </div>
      </div>
    </div>
            </MaxWidthWrapper>
    <Footer />
    </>
  );
}
