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

export const GET: APIRoute = async ({ site, callAction }) =>
    generateResponse([
        {
            loc: new URL(routeBase.videoList, site).href,
        },

        ...((
            await callAction(actions.sitemap.fetchVideoCategories, undefined)
        ).data?.map((item) => ({
            loc: new URL(
                getVideoListPageLink("tag", item.slug || item._id),
                site,
            ).href,
        })) || []),

        ...((
            await callAction(actions.sitemap.fetchVideosArticles, undefined)
        ).data?.map((item) => ({
            loc: new URL(
                item._type === "article"
                    ? getArticlePageLink(item.slug || item._id)
                    : getVideoPageLink(item.slug || item._id),
                site,
            ).href,
            lastmod: dayjs(item._updatedAt).format("YYYY-MM-DD"),
        })) || []),
    ]);
