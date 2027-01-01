import { z } from "astro/zod";
import { defineAction, ActionError } from "astro:actions";
import type { SanityDocument } from "@sanity/client";
import { fetch } from "@/services/sanity";
import {
    resolveAssetPath,
    transformMarkdownBody,
} from "@/services/sanity-helpers";
import { type ArticleItemType, type VideoItemType } from "@/types";
import actionErrorHandler from "./_error-handler";
import { E30000 } from "@/constants/error-codes";
import { getGroqFilterBase as getChallengeGroqFilterBase } from "@/actions/challenge";
import getCmsIdOrSlug from "@/utils/get-cms-id-or-slug";
import getGroqFilterVideo from "@/utils/groq/get-filter-video";

import { orderList } from "./challenge";

// ============================================================================

export async function transformResponseArray<
    T extends
        | Pick<VideoItemType, "cover" | "updates" | "description">
        | Pick<ArticleItemType, "cover" | "updates" | "summary" | "body">,
>(
    res: SanityDocument<T>[],
    queryString: string,
    cmsIdOrSlug: string,
    msgNotFound = E30000,
) {
    if (!res[0]) {
        const err = new ActionError({
            message: msgNotFound,
            code: "NOT_FOUND",
        });
        err.cause = {
            cmsIdOrSlug,
            GROQ: queryString,
        };
        throw err;
    }
    for (const item of res) {
        item.cover = resolveAssetPath(item.cover);

        // 处理 Markdown 字段
        if ("description" in item && typeof item.description === "string")
            item.description = await transformMarkdownBody(item.description);
        if ("summary" in item && typeof item.summary === "string")
            item.summary = await transformMarkdownBody(item.summary);
        if ("body" in item && typeof item.body === "string")
            item.body = await transformMarkdownBody(item.body);

        // 排序 `updates` 字段，按时间倒序排列，最新条目在前
        if (Array.isArray(item.updates)) {
            item.updates = item.updates.sort((a, b) => {
                return new Date(b.date).getTime() - new Date(a.date).getTime();
            });
        }
    }
    return res;
}

// ============================================================================

export const projectionBase = `
    _id,
    _updatedAt,
    'slug': slug.current,
    title,
    'tags': tags[]->{
        _id,
        'slug': slug.current,
        "name": title
    },
    release,
    "cover": cover.asset->path,
    "cover_dimensions": cover.asset->{
        'width': metadata.dimensions.width,
        'height': metadata.dimensions.height
    },
    sources,
    updates,
    'aircraft_families': aircraft_families[]->{
        _id,
        'slug': slug.current,
        name,
        'maker': maker->name_zh_cn
    },
    'aircraft_onboard_devices': aircraft_onboard_devices[]->{
        _id,
        'slug': slug.current,
        'maker': maker->name_zh_cn,
        name,
    },
    'aerodromes': aerodromes[]->{
        _id,
        'slug': slug.current,
        name,
        icao,
        iata,
        'challenges': *[${getChallengeGroqFilterBase({
            onlyFullArticle: true,
        })} && aerodrome->_id == ^._id]{
            _id,
            'slug': slug.current,
            name,
            difficulty,
            max_allowed_aircraft_category,
            typical_aircraft_types,
            airac_cyle,
        } | order(${orderList}),
    },
    'developers': developers[]->{
        _id,
        'slug': slug.current,
        name
    },
    'games': games[]->{
        _id,
        'slug': slug.current,
        name
    },
    'game_updates': msfs_updates[]->{
        _id,
        'slug': slug.current,
        'game': platform->name,
        series,
        number,
        release
    },
    'events': events[]->{
        _id,
        'slug': slug.current,
        name,
        start,
        end
    }
`;

const fetchProjections = `{
    ${projectionBase},
    duration,
    description,
    links,
    embedded,
}`;
// links

// ============================================================================

const actions = {
    fetch: defineAction({
        input: z.string(),
        handler: async (_cmsIdOrSlug, context) => {
            const cmsIdOrSlug = getCmsIdOrSlug(_cmsIdOrSlug);
            try {
                const queryString = `${getGroqFilterVideo(
                    `(_id == "${cmsIdOrSlug}" || slug.current == "${cmsIdOrSlug}")`,
                )}${fetchProjections}`;
                const res = (
                    await fetch<VideoItemType>(queryString, {
                        transform: async (res, queryString) =>
                            await transformResponseArray<VideoItemType>(
                                res,
                                queryString,
                                _cmsIdOrSlug,
                            ),
                        cache: {
                            key: ["video-details", _cmsIdOrSlug],
                        },
                    })
                )[0];

                if (!res) {
                    const err = new ActionError({
                        message: E30000,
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
