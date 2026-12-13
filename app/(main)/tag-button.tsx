import TrackedLink from "@/components/tracked-link";

export default function TagButton({
  tag,
  currentCategory,
}: {
  tag: string;
  currentCategory: string;
}) {
  return (
    <TrackedLink
      event="Tag Selected"
      eventProps={{ tag, category: currentCategory }}
      className="flex h-[33px] items-center rounded-[10px] bg-[#F1F1F1] px-2 py-[14px]"
      href={`/main/${currentCategory}/${tag}`}
    >
      {tag}
    </TrackedLink>
  );
}
