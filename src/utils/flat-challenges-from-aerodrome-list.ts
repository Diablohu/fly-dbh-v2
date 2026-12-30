import { type VideoItemType } from "@/types";
import { type PropChallengeItemType } from "@/components/challenge-item.tsx";

function flatChallengesFromAerodromeList(
    aerodromes: Pick<VideoItemType["aerodromes"][0], "challenges">[],
) {
    return aerodromes
        ?.flatMap((aerodrome) =>
            aerodrome.challenges?.map((challenge) => ({
                aerodrome,
                ...challenge,
            })),
        )
        .filter(Boolean)
        .sort(
            (a, b) => (b?.difficulty || 0) - (a?.difficulty || 0),
        ) as unknown as PropChallengeItemType[];
}

export default flatChallengesFromAerodromeList;
