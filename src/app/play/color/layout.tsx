import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "みえかためがね — SpecBridge",
  description: "めがねをかけかえて、色の見え方のちがいを体験するゲーム。親子で色あてクイズをして、色だけに頼らない伝え方をためす",
};

export default function ColorGameLayout({ children }: { children: React.ReactNode }) {
  return children;
}
