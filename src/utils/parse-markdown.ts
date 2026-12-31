/*
TODO: Change Markdown processor

https://docs.astro.build/en/guides/markdown-content/#markdown-processors
Astro provides two official processors, Sätteri and Unified. You can configure a processor for your entire project or choose a different processor for Markdown and MDX files.
Since Astro v7, Sätteri is the default Markdown processor. You can use it to render Markdown and MDX files without any installation or configuration according to your project’s needs.
*/
import { marked } from "marked";
import DOMPurify from "isomorphic-dompurify";

import { type EmbededVideoType } from "@/types";
import {
    getVideoPageLink,
    markdownTypeEmbededVideo,
    markdownTypeEmbededVideoBlock,
} from "@/global";

import playButtonSVG from "@/assets/svg-symbols/common/play3.svg?raw";

import { generateHtmlImageViewer } from "@/utils/image-viewer";
import getSanityImageUrl from "@/utils/get-sanity-image-url";

// ============================================================================

function parseMarkdown(src: string) {
    if (!src) return src;
    return DOMPurify.sanitize(
        marked
            .use({
                renderer: {
                    // paragraph(token) {
                    //     console.log(token);
                    //     return "";
                    // },
                    image(token) {
                        if (token.text === markdownTypeEmbededVideo) {
                            const video: EmbededVideoType = JSON.parse(
                                decodeURI(token.href),
                            );
                            return generateHtmlEmbededVideo({ video });
                        }

                        if (token.text === markdownTypeEmbededVideoBlock) {
                            const video: EmbededVideoType = JSON.parse(
                                decodeURI(token.href),
                            );
                            return generateHtmlEmbededVideoBlock({ video });
                        }

                        // 为 `.png` 格式的图片强制使用 WebP 格式以节省流量
                        const url = new URL(
                            token.href,
                            /$.+:\/\//.test(token.href)
                                ? undefined
                                : "https://fly-dbh.com",
                        );
                        const match =
                            /[-]*(?<width>\d*)[x]*(?<height>\d*)[\.]*(?<ext>\w+)$/.exec(
                                url.pathname,
                            );
                        // const aspectRatio =
                        //     m?.groups?.width && m?.groups?.height
                        //         ? Number(m.groups.width) /
                        //           Number(m.groups.height)
                        //         : null;
                        if (
                            /\.png$/.test(url.pathname) &&
                            url.searchParams.get("auto") === "format"
                        ) {
                            url.searchParams.delete("auto");
                            url.searchParams.set("fm", "webp");
                            url.searchParams.set("q", "80");
                        }
                        // console.log(token, url.pathname + url.search);
                        // console.log(token.href, url);
                        return generateHtmlImageViewer({
                            class: "markdown-image",
                            src: url.href,
                            srcOriginal: token.href,
                            alt: token.text,

                            width: match?.groups?.width,
                            height: match?.groups?.height,
                        });
                    },
                },
            })
            .parse(src.replace(/^[\u200B\u200C\u200D\u200E\u200F\uFEFF]/, ""), {
                async: false,
                breaks: true,
                gfm: true,
            }),
    );
}

export default parseMarkdown;

// ============================================================================

export function generateHtmlEmbededVideo({
    video,
    ...attributes
}: {
    video: EmbededVideoType;
} & astroHTML.JSX.AnchorHTMLAttributes): string {
    const videoLinkCoverWidthBase = 300;
    const videoLinkCoverQuality = 60;
    return `<a class="${[attributes.class, "__embeded-video"].join(
        " ",
    )}" href="${getVideoPageLink(video.slug || video._id)}">
        <span class="box">
            <picture class="cover">
                <source
                    srcset="${[
                        getSanityImageUrl(video.cover, {
                            fm: "webp",
                            w: videoLinkCoverWidthBase,
                            q: videoLinkCoverQuality,
                        }),
                        `${getSanityImageUrl(video.cover, {
                            fm: "webp",
                            w: videoLinkCoverWidthBase * 1.25,
                            q: videoLinkCoverQuality,
                        })} 1.25x`,
                        `${getSanityImageUrl(video.cover, {
                            fm: "webp",
                            w: videoLinkCoverWidthBase * 1.5,
                            q: videoLinkCoverQuality,
                        })} 1.5x`,
                        `${getSanityImageUrl(video.cover, {
                            fm: "webp",
                            w: videoLinkCoverWidthBase * 1.75,
                            q: videoLinkCoverQuality,
                        })} 1.75x`,
                    ].join(", ")}"
                    type="image/webp"
                />
                <img
                    src="${getSanityImageUrl(video.cover, {
                        fm: "webp",
                        w: videoLinkCoverWidthBase,
                        q: videoLinkCoverQuality,
                    })}"
                    alt="${video.title}"
                    loading="lazy"
                    fetchpriority="high"
                />
            </picture>
            <span>
                ${playButtonSVG}
                ${video.title}
            </span>
        </span>
    </a>`;
}

export function generateHtmlEmbededVideoBlock({
    video,
    ...attributes
}: {
    video: EmbededVideoType;
} & astroHTML.JSX.AnchorHTMLAttributes): string {
    const videoLinkCoverWidthBase = 300;
    const videoLinkCoverQuality = 60;
    return `<a class="${[attributes.class, "__embeded-video-block"].join(
        " ",
    )}" href="${getVideoPageLink(video.slug || video._id)}">
        <span class="placeholder"><span></span></span>
        <picture class="cover">
            <source
                srcset="${[
                    getSanityImageUrl(video.cover, {
                        fm: "webp",
                        w: videoLinkCoverWidthBase,
                        q: videoLinkCoverQuality,
                    }),
                    `${getSanityImageUrl(video.cover, {
                        fm: "webp",
                        w: videoLinkCoverWidthBase * 1.25,
                        q: videoLinkCoverQuality,
                    })} 1.25x`,
                    `${getSanityImageUrl(video.cover, {
                        fm: "webp",
                        w: videoLinkCoverWidthBase * 1.5,
                        q: videoLinkCoverQuality,
                    })} 1.5x`,
                    `${getSanityImageUrl(video.cover, {
                        fm: "webp",
                        w: videoLinkCoverWidthBase * 1.75,
                        q: videoLinkCoverQuality,
                    })} 1.75x`,
                ].join(", ")}"
                type="image/webp"
            />
            <img
                src="${getSanityImageUrl(video.cover, {
                    fm: "webp",
                    w: videoLinkCoverWidthBase,
                    q: videoLinkCoverQuality,
                })}"
                alt="${video.title}"
                loading="lazy"
                fetchpriority="high"
            />
        </picture>
        <span class="title">
            ${playButtonSVG}
            ${video.title}
        </span>
    </a>`;
}
