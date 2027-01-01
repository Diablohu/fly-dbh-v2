import { z } from "astro/zod";
import { defineAction, ActionError } from "astro:actions";

import { fetch } from "@/services/sanity";
import { type ArticleItemType } from "@/types";

import actionErrorHandler from "./_error-handler";
import { E70000 } from "@/constants/error-codes";
import getCmsIdOrSlug from "@/utils/get-cms-id-or-slug";
import getFilterArticle from "@/utils/groq/get-filter-article";

import { projectionBase, transformResponseArray } from "./watch-page";

const fetchProjections = `{
    ${projectionBase},
    summary,
    body,
}`;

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
                        transform: async (res, queryString) =>
                            await transformResponseArray<ArticleItemType>(
                                res,
                                queryString,
                                cmsIdOrSlug,
                                E70000,
                            ),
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
