import { z } from "astro/zod";
import { defineAction, ActionError } from "astro:actions";

import { fetch } from "@/services/sanity";
import { type ArticleItemType, type EmbededVideoType } from "@/types";
import { markdownTypeEmbededVideo } from "@/global";

import actionErrorHandler from "./_error-handler";
import { E70000 } from "@/constants/error-codes";
import getCmsIdOrSlug from "@/utils/get-cms-id-or-slug";
import getFilterArticle from "@/utils/groq/get-filter-article";
import { transformImagePath } from "@/services/sanity-helpers";

import { projectionBase, transformResponseArray } from "./watch-page";

const fetchProjections = `{
    ${projectionBase},
    summary,
    body,
}`;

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

const actions = {
    fetch: defineAction({
        input: z.string(),
        handler: async (_cmsIdOrSlug, context) => {
            const cmsIdOrSlug = getCmsIdOrSlug(_cmsIdOrSlug);
            try {
                const queryString = `${getFilterArticle(
                    `(_id == "${cmsIdOrSlug}" || slug.current == "${cmsIdOrSlug}")`,
                )}${fetchProjections}`;
                const res = (
                    await fetch<ArticleItemType>(queryString, {
                        transform: async (res, queryString) => {
                            const arr = transformResponseArray<ArticleItemType>(
                                res,
                                queryString,
                                cmsIdOrSlug,
                                E70000,
                            );
                            for (const item of arr) {
                                item.body = await replaceAsync(
                                    item.body,
                                    /\!\[VIDEO\]\((.+?)\)/g,
                                    async (_, videoId) => {
                                        const video =
                                            await fetch<EmbededVideoType>(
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
                                                            post.cover =
                                                                transformImagePath(
                                                                    post.cover,
                                                                );
                                                            return post;
                                                        }),
                                                    cache: {
                                                        key: [
                                                            "article-embed-video",
                                                            videoId,
                                                        ],
                                                    },
                                                },
                                            );
                                        // console.log({ videoId, video });
                                        return `![${
                                            markdownTypeEmbededVideo
                                        }](${encodeURI(
                                            JSON.stringify(video[0]),
                                        )})`;
                                    },
                                );
                            }
                            return arr;
                        },
                        cache: {
                            key: ["article-details", _cmsIdOrSlug],
                        },
                    })
                )[0];

                if (!res) {
                    const err = new ActionError({
                        message: E70000,
                        code: "NOT_FOUND",
                    });
                    err.cause = {
                        cmsIdOrSlug: _cmsIdOrSlug,
                        GROQ: queryString,
                    };
                    throw err;
                }
                return res;
            } catch (err) {
                actionErrorHandler(err, context);
            }
        },
    }),
};

export default actions;
