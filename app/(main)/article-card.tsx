import Image from "next/image";
import DefaultImage from "@/assets/default.svg";
import TrackedLink from "@/components/tracked-link";

type WritingProps = {
  title: string;
  slug: string;
  content?: string;
  date: string;
  writer: string;
  pageId: string;
  imageUrl?: string;
  tags: string[];
};

export default function ArticleCard({
  title,
  slug,
  content,
  date,
  writer,
  pageId,
  imageUrl,
  tags,
}: WritingProps) {
  return (
    <TrackedLink
      className="my-1 block min-h-45 py-6"
      href={`/article/${pageId}/${slug}`}
      event="Article Card Clicked"
      eventProps={{
        article_id: pageId.replace(/-/g, ""),
        article_title: title,
        tags,
      }}
    >
      <div className="flex justify-between gap-9">
        <div className="flex flex-1 flex-col justify-between">
          <strong>{title}</strong>
          <p>{content}</p>
          <p>
            {date} {writer}
          </p>
          <div className="mt-2 flex flex-wrap gap-2">
            {tags.map((tag) => (
              <div
                key={tag}
                className="flex gap-2 rounded-full bg-[#FF4500] px-2 py-1 text-sm text-white"
              >
                #{tag}
              </div>
            ))}
          </div>
        </div>
        <div className="relative h-22.5 w-32.5">
          <Image
            src={imageUrl ?? DefaultImage}
            sizes="130px"
            alt="Content Image"
            className="rounded-lg object-contain"
            fill
          />
        </div>
      </div>
    </TrackedLink>
  );
}
