import type { APIRoute } from "astro";
import { actions } from "astro:actions";
import dayjs from "@/utils/dayjs";
import getChallengePageLink from "@/utils/get-challenge-page-link";
import { generateResponse } from "@/services/sitemap";
import { aircraftTypeString, getChallengeCatalogPageLink } from "@/global";

export const GET: APIRoute = async ({ site, callAction }) => {
    return generateResponse([
        {
            loc: new URL(getChallengePageLink(), site).href,
        },

        ...Object.keys(aircraftTypeString).map((t) => ({
            loc: new URL(
                getChallengeCatalogPageLink(
                    t as keyof typeof aircraftTypeString,
                ),
                site,
            ).href,
        })),

        ...((
            await callAction(actions.sitemap.fetchChallenges, undefined)
        ).data?.map((item) => ({
            loc: new URL(getChallengePageLink(item.slug || item._id), site)
                .href,
            lastmod: dayjs
                .max(dayjs(item._updatedAt), dayjs(item.aerodrome._updatedAt))
                .format("YYYY-MM-DD"),
        })) || []),
    ]);
};
