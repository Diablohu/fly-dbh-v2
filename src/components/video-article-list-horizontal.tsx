import { memo, type FC } from "react";

import VideoArticleItem, {
    type Props as VideoArticleItemProps,
} from "@/components/video-article-item";

import ListContainerHorizontal, {
    classNameItem,
} from "@/components/list-container-horizontal";

// ============================================================================

const VideoArticleListHorizontal: FC<{
    items: VideoArticleItemProps[];
    showMore?: boolean;
    allowAssetPriorityHigh?: boolean;
}> = ({ items, showMore, allowAssetPriorityHigh = false }) => (
    <ListContainerHorizontal showMore={showMore} isVideoList>
        {items.map((v, index) => (
            <VideoArticleItem
                key={v._id}
                className={classNameItem}
                assetPriority={
                    allowAssetPriorityHigh && index < 10 ? "high" : undefined
                }
                {...v}
            />
        ))}
    </ListContainerHorizontal>
);

export default memo(VideoArticleListHorizontal);
