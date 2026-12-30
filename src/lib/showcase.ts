// EN: Sample content for the product page, written from the existing descriptions. The backend
// has no fields for these yet. Once it does, delete this file and read them from the API.
// VI: Nội dung mẫu cho trang sản phẩm, soạn từ mô tả đang có. Backend chưa có trường để lưu.
// Khi có, xóa tệp này và đọc từ API.
export type Media =
  | { kind: "image"; title: string; src: string }
  | { kind: "video"; title: string; note: string; src: string; poster: string };

export type Showcase = { features: string[]; needs: string[]; media: Media[] };

export const clips = [
  {
    id: "ocr",
    name: "Đọc chữ từ video",
    note: "Khoanh vùng dòng chữ và nhận diện từng ký tự.",
  },
  {
    id: "sub",
    name: "Dịch phụ đề",
    note: "Đổi lời thoại tiếng Trung sang tiếng Việt và nhấn từng từ.",
  },
  {
    id: "audio",
    name: "Tách âm thanh",
    note: "Tách giọng nói và nhạc nền thành hai đường âm thanh.",
  },
];

const showcases: Record<string, Showcase> = {
  "sakai-studio": {
    features: [
      "Đọc chữ trên hình hoặc chuyển giọng nói thành tệp SRT",
      "Dịch từng câu và sửa trực tiếp trong bảng",
      "Xóa chữ cũ, phục hồi nền và chèn bản dịch",
      "Phân vai và tạo giọng cho từng nhân vật",
    ],
    needs: [
      "Máy tính Windows 10 hoặc Windows 11, bản 64 bit",
      "Video hoặc âm thanh bạn được phép sử dụng",
    ],
    media: [
      {
        kind: "image",
        title: "Màn hình Xóa phụ đề",
        src: "/xoa-phu-de.webp",
      },
      ...clips.map((clip) => ({
        kind: "video" as const,
        title: clip.name,
        note: clip.note,
        src: `/review/${clip.id}.mp4`,
        poster: `/review/${clip.id}.jpg`,
      })),
    ],
  },
  "shorts-director": {
    features: [
      "Lập danh sách cảnh quay từ một chủ đề",
      "Viết lời thoại theo thời lượng bạn chọn",
      "Gợi ý góc máy cho từng cảnh",
      "Chia nhịp cắt hợp với người xem",
    ],
    needs: [
      "Trợ lý AI có hỗ trợ skill",
      "Chủ đề, thời lượng và đối tượng xem của video",
    ],
    media: [],
  },
  "animation-kit": {
    features: [
      "Lên storyboard từ kịch bản có sẵn",
      "Chia mỗi cảnh thành các nhịp hành động",
      "Lập bảng kiểm bố cục và ánh sáng",
      "Theo dõi chuyển động của từng cảnh",
    ],
    needs: ["Trợ lý AI có hỗ trợ skill", "Kịch bản phim hoạt hình của bạn"],
    media: [],
  },
};

export function showcaseOf(slug: string): Showcase | undefined {
  return Object.hasOwn(showcases, slug) ? showcases[slug] : undefined;
}
