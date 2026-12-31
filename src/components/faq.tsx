import { CircleHelp } from "lucide-react";

const questions = [
  [
    "Skill khác gì với tool?",
    "Skill là bộ hướng dẫn cho trợ lý AI thực hiện một quy trình. Tool là phần mềm bạn sử dụng trực tiếp.",
  ],
  [
    "Đặt mua có tự động trừ tiền không?",
    "Không. Nút đặt mua chỉ gửi yêu cầu cho Sakai. Bạn thanh toán riêng theo hướng dẫn trên trang đơn hàng.",
  ],
  [
    "Mình cần hỗ trợ về đơn hàng thì làm gì?",
    "Vào Tài khoản, mở đơn rồi chọn Hỏi Sakai về đơn này. Câu hỏi được gửi kèm mã đơn.",
  ],
];

// EN: Only the home page passes an id, because links in the header point there.
// VI: Chỉ trang chủ truyền id, vì liên kết ở đầu trang trỏ tới đó.
export function Faq({ id }: { id?: string }) {
  return (
    <section id={id} className="info">
      <h2>Hỏi đáp</h2>
      {questions.map(([question, answer]) => (
        <details key={question}>
          <summary>
            <CircleHelp size={18} />
            {question}
          </summary>
          <p>{answer}</p>
        </details>
      ))}
    </section>
  );
}
