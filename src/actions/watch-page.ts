import { z } from "astro/zod";
import { defineAction, ActionError } from "astro:actions";
import type { SanityDocument } from "@sanity/client";
import { fetch } from "@/services/sanity";
import { resolveAssetPath } from "@/services/sanity-helpers";
import { type VideoItemType } from "@/types";
import actionErrorHandler from "./_error-handler";
import { E30000 } from "@/constants/error-codes";
import { getGroqFilterBase as getChallengeGroqFilterBase } from "@/actions/challenge";
import getCmsIdOrSlug from "@/utils/get-cms-id-or-slug";
import getGroqFilterVideo from "@/utils/groq/get-filter-video";

import { orderList } from "./challenge";

// ============================================================================

export function transformResponseArray<
    T extends Pick<VideoItemType, "cover" | "updates">,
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
    res[0].cover = resolveAssetPath(res[0].cover);

    // 排序 `updates` 字段，按时间倒序排列，最新条目在前
    if (Array.isArray(res[0].updates)) {
        res[0].updates = res[0].updates.sort((a, b) => {
            return new Date(b.date).getTime() - new Date(a.date).getTime();
        });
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
                        transform: (res, queryString) =>
                            transformResponseArray<VideoItemType>(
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
