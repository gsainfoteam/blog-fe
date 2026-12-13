import Link from "next/link";
import TrackedLink from "./tracked-link";

export default function Navbar() {
  return (
    <div className="sticky top-0 z-10 flex h-[55px] w-dvw items-center justify-between bg-white px-6">
      <Link href="/">
        <strong className="text-[#FF4500]">Infoteam Blog</strong>
      </Link>
      <div className="flex gap-4">
        <Link
          href="https://introduce.gistory.me/"
          target="_blank"
          rel="noopener"
          className="px-3 py-2"
        >
          소개
        </Link>
        <TrackedLink
          event="Application Link Clicked"
          eventProps={{ location: "navbar" }}
          href="https://infoteam-rulrudino.notion.site/13c365ea27df80f28cc8e46e3d8ec84e"
          target="_blank"
          rel="noopener"
          className="rounded-[5px] border-2 border-[#FF4500] px-3 py-2 text-sm text-[#FF4500]"
        >
          지원 바로가기
        </TrackedLink>
      </div>
    </div>
  );
}
