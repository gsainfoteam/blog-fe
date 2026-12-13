import {
  getPermanentFileLink,
  getPublishedDate,
  getUser,
} from "@/utils/notion";
import {
  FilesPropertyItemObjectResponse,
  PageObjectResponse,
  RichTextItemResponse,
} from "@notionhq/client/build/src/api-endpoints";
import ArticleCard from "./article-card";

function isRichTextItemResponse(
  item: RichTextItemResponse[] | Record<string, never>,
): item is RichTextItemResponse[] {
  return (item as RichTextItemResponse[])[0]?.type === "text";
}

function getPlainText(item: RichTextItemResponse[] | Record<string, never>) {
  return isRichTextItemResponse(item) ? item[0].plain_text : undefined;
}

function getFileUrl(
  item: FilesPropertyItemObjectResponse["files"],
  id?: string,
) {
  if (item.length === 0) return undefined;
  const url = "file" in item[0] ? item[0].file.url : item[0].external.url;
  if (!id) return url;
  return getPermanentFileLink(url, id);
}

export const getTitle = (item: PageObjectResponse) => {
  const title =
    item.properties["Name"].type === "title"
      ? isRichTextItemResponse(item.properties["Name"].title)
        ? item.properties["Name"].title[0].plain_text
        : "Unknown title"
      : "Unknown title";

  return title;
};

// URL 경로용 슬러그. 괄호 등 호스팅 환경에서 정적 파일 매칭을 깨뜨리는 문자를 제거한다.
// 페이지는 id로 조회하므로 슬러그는 표시용일 뿐 식별에는 쓰이지 않는다.
export const getSlug = (item: PageObjectResponse) =>
  getTitle(item)
    .replace(/[()[\]{}?#%\\/]/g, "")
    .replace(/\s+/g, " ")
    .trim() || "article";

const getArticle = async (item: PageObjectResponse) => {
  const properties = item.properties;
  if (properties["Summary"].type !== "rich_text")
    throw new Error("Summary is not a rich text");
  const text = getPlainText(properties["Summary"].rich_text);
  if (properties["Featured Image"].type !== "files")
    throw new Error("Featured Image is not a files");
  const imageUrl = getFileUrl(properties["Featured Image"].files, item.id);

  if (properties["Written By"].type !== "people")
    throw new Error("Written By is not a people");
  const userNames = await Promise.all(
    properties["Written By"].people.map((user) =>
      getUser(user.id).then((user) => user.name ?? "Unknown User"),
    ),
  );
  if (properties["태그"].type !== "multi_select")
    throw new Error("태그 is not a multi_select");
  const tags = properties["태그"].multi_select.map((tag) => tag.name);

  return {
    id: item.id,
    title: getTitle(item),
    slug: getSlug(item),
    text,
    imageUrl,
    userNames,
    properties,
    createdTime: getPublishedDate(item),
    tags,
  };
};

export default async function ArticleItem({
  item,
}: {
  item: PageObjectResponse;
}) {
  const content = await getArticle(item);
  return (
    <ArticleCard
      key={content.id}
      title={content.title}
      slug={content.slug}
      content={content.text}
      date={content.createdTime}
      writer={content.userNames.join(", ")}
      pageId={content.id}
      imageUrl={content.imageUrl}
      tags={content.tags}
    />
  );
}
