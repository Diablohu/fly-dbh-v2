import { type EmbededVideoType } from "@/types";
import { markdownTypeEmbededVideo, urlPrefixSanityImageCdn } from "@/global";
import { fetch } from "@/services/sanity";
import { imageBuilder } from "./sanity-image";

// ============================================================================

async function replaceAsync(
    str: string,
    regex: RegExp,
    asyncFn: (substring: string, ...args: any[]) => Promise<string>,
): Promise<string> {
    const promises: Promise<string>[] = [];

    str.replace(regex, (match, ...args) => {
        promises.push(asyncFn(match, ...args));
        return match;
    });

    const data = await Promise.all(promises);

    // Use '!' because the second .replace() runs the exact same number of matches
    return str.replace(regex, () => data.shift()!);
}

// ============================================================================

export const transformImagePath = (pathname: string) =>
    `${urlPrefixSanityImageCdn}${pathname.replace(
        `images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}`,
        "",
    )}`;

/**
 * 将 string 中匹配到的所有 Sanity asset URL 转换为本地图片路径
 *  - 可匹配完整 URL，如 `https://cdn.sanity.io/images/PROJECT_ID/DATASET/filename.jpg`
 *  - 可匹配相对路径，如 `images/PROJECT_ID/DATASET/filename.jpg`
 */
export const stringReplaceImagePath = (str: string) =>
    str.replace(
        new RegExp(
            `(^|\\"|\\()(https://cdn.sanity.io/)*images/${process.env.SANITY_PROJECT_ID}/${process.env.SANITY_DATASET}/`,
            "gm",
        ),
        `$1${urlPrefixSanityImageCdn}/`,
    );

export const generateLocalImagePath = (filename: string) => {
    filename = filename.replace(/^\//, "");
    return `${urlPrefixSanityImageCdn}/${filename}`;
};

/**
 * `->path` 或 `->url` 是一次 resolve 操作，性能较低，建议使用 `_ref` 进行二次处理。
 * 参见: https://www.sanity.io/docs/developer-guides/high-performance-groq#k59a0d6dbea9f
 *
 * 该函数会根据传入的 asset 类型生成本地图片路径
 */
export const resolveAssetPath = (asset: { _ref: string } | string) => {
    if (typeof asset === "string") return transformImagePath(asset);
    // TODO:
    // console.log(imageBuilder.image(asset).url())
    return transformImagePath(imageBuilder.image(asset).url());
};

/**
 * 转换 Markdown 内容，包括：
 *  - 转换图片 `![...](https://cdn.sanity.io/images/...)` 的 Sanity 路径为本地路径
 *  - 转换嵌入的视频块 `![VIDEO](videoId)` 为详细信息
 */
export async function transformMarkdownBody(markdown: string): Promise<string> {
    return await replaceAsync(
        // 转换 string 中所有图片路径
        stringReplaceImagePath(markdown),
        // 嵌入视频 `![VIDEO](videoId)`
        /\!\[VIDEO\]\((.+?)\)/g,
        async (_, videoId) => {
            const video = await fetch<EmbededVideoType>(
                `*[_id=="${videoId}"]{
    _id,
    'slug': slug.current,
    title,
    duration,
    "cover": cover.asset->path,
}`,
                {
                    transform: (res) =>
                        res.map((post) => {
                            post.cover = transformImagePath(post.cover);
                            return post;
                        }),
                    cache: {
                        key: ["article-embed-video", videoId],
                    },
                },
            );
            // console.log({ videoId, video });
            return `![${markdownTypeEmbededVideo}](${encodeURI(
                JSON.stringify(video[0]),
            )})`;
        },
    );
}
