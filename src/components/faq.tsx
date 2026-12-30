import { CircleHelp } from "lucide-react";

const questions = [
  [
    "Skill khác gì với tool?",
    "Skill là bộ hướng dẫn cho trợ lý AI thực hiện một quy trình. Tool là phần mềm bạn sử dụng trực tiếp.",
  ],
  [
    "Đặt mua có tự động trừ tiền không?",
    "Không. Nút đặt mua chỉ gửi yêu cầu cho Sakai. Bạn thanh toán riêng sau khi nhận hướng dẫn qua email.",
  ],
  [
    "Mình cần hỗ trợ về đơn hàng thì làm gì?",
    "Vào Tài khoản, gửi góp ý kèm mã đơn và vấn đề bạn gặp phải để Sakai kiểm tra.",
  ],
];

export function Faq() {
  return (
    <section id="faq" className="info">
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
