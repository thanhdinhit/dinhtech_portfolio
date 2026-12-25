import Footer from "./Footer";
import Nav from "./Nav";

/** Khung của các trang ngoài trang chủ. `here`: mục được đánh dấu trên menu. */
export default function Frame({ here, children }: { here?: string; children: React.ReactNode }) {
  return <><Nav away here={here} /><main className="reading" id="noi-dung" tabIndex={-1}>{children}</main><Footer away /></>;
}
