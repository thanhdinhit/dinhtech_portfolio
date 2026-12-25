import Frame from "@/components/Frame";
import { at } from "@/lib/paths";

export default function NotFound() {
  return (
    <Frame>
      <section className="post lost"><h1>Không tìm thấy trang này</h1><p>Địa chỉ có thể đã đổi hoặc bài viết đã được gỡ.</p><p className="acts"><a className="btn glow" href={at("top", true)}>Về trang chủ</a><a className="btn line" href={at("du-an", true)}>Xem dự án</a></p></section>
    </Frame>
  );
}
