export type Media =
  | { kind: "image"; title: string; src: string }
  | {
      kind: "video";
      title: string;
      note: string;
      src: string;
      poster: string;
      simulated: boolean;
    };

export type Showcase = {
  features: string[];
  needs: string[];
  media: Media[];
  guide: string;
};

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
