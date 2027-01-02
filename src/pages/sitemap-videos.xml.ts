import type { APIRoute } from "astro";
import { actions } from "astro:actions";
import dayjs from "@/utils/dayjs";
import {
    routeBase,
    getVideoPageLink,
    getArticlePageLink,
    getVideoListPageLink,
} from "@/global";
import { generateResponse } from "@/services/sitemap";

export const GET: APIRoute = async ({ site, callAction }) => {
    return generateResponse([
        {
            loc: site + routeBase.videoList.slice(1),
        },

        ...((
            await callAction(actions.sitemap.fetchVideoCategories, undefined)
        ).data?.map((item) => ({
            loc:
                site +
                getVideoListPageLink("tag", item.slug || item._id).slice(1),
        })) || []),

        ...((
            await callAction(actions.sitemap.fetchVideosArticles, undefined)
        ).data?.map((item) => ({
            loc:
                site + item._type === "article"
                    ? getArticlePageLink(item.slug || item._id).slice(1)
                    : getVideoPageLink(item.slug || item._id).slice(1),
            lastmod: dayjs(item._updatedAt).format("YYYY-MM-DD"),
        })) || []),
    ]);
};
