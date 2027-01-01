import { expect, test } from "vitest";
import dayjs from "./dayjs";
import getDateString from "./get-date-string";

[
    [
        "IF 是当前的 **未来**: `刚刚`",
        [
            dayjs().add(1, "second"),
            dayjs().add(1, "minute"),
            dayjs().add(1, "hour"),
            dayjs().add(1, "day"),
        ],
        "刚刚",
    ],
    [
        "ELSE IF 距离当前 **不超过 10 分钟**: `刚刚`",
        [
            dayjs(),
            dayjs().subtract(1, "second"),
            dayjs().subtract(1, "minute"),
            dayjs().subtract(5, "minute"),
            dayjs().subtract(9, "minute"),
            dayjs().subtract(9.9, "minute"),
        ],
        "刚刚",
    ],
    [
        "ELSE IF 距离当前 **不超过 1 小时**: `N 分钟前`",
        [
            dayjs().subtract(10, "minute"),
            dayjs().subtract(20, "minute"),
            dayjs().subtract(30, "minute"),
            dayjs().subtract(45, "minute"),
            dayjs().subtract(59.9, "minute"),
        ],
        /^\d* 分钟前$/,
    ],
    [
        "ELSE IF 距离当前 **不超过 24 小时**: `N 小时前`",
        [
            dayjs().subtract(60, "minute"),
            dayjs().subtract(1.5, "hour"),
            dayjs().subtract(12, "hour"),
            dayjs().subtract(20, "hour"),
            dayjs().subtract(23.9999, "hour"),
        ],
        /^\d* 小时前$/,
    ],
].forEach(([name, dates, result]) => {
    test(name, () => {
        dates.forEach((d) => {
            expect(getDateString(d)).toMatch(result);
            expect(getDateString(d.toDate())).toMatch(result);
        });
    });
});

// const now = dayjs();
const tests = [
    ...Array.from({ length: 24 }, (_, index) =>
        dayjs().subtract(24 + index, "hours"),
    ),
    dayjs().subtract(24 + 23.9999, "hours"),
];

[
    [
        "距离当前 **至少 24 小时** 且 **是自然日昨天**: `昨天`",
        (test) => test.isYesterday(),
        /^昨天$/,
    ],
    [
        "和当前 **同一年**: `M 月 D 日`",
        (test) => test.isSame(dayjs(), "year"),
        /^\d+ 月 \d+ 日$/,
    ],
    ["其他: `YYYY 年 M 月`", () => true, /^\d{4} 年 \d+ 月$/],
].forEach(([testName, testFunction, toExpect], index) => {
    test("ELSE IF " + testName, () => {
        const notPass = [];
        while (tests.length > 0) {
            const thisTestDate = tests.shift();
            if (testFunction(thisTestDate)) {
                // console.log(
                //     thisTestDate.format("YYYY-MM-DD HH:mm:ss"),
                //     thisTestDate.isYesterday(),
                // );
                expect(getDateString(thisTestDate)).toMatch(toExpect);
            } else {
                notPass.push(thisTestDate);
            }
        }
        // console.log(tests, notPass);
        notPass.forEach((t) => tests.push(t));
    });
});

test("END 没有残余项目", () => {
    expect(tests.length).toBe(0);
    // tests.forEach((t) => {
    //     console.log(t.format("YYYY-MM-DD HH:mm:ss"), t.isYesterday());
    // });
});

/**
 * 获取日期字符串
 * - 精确到 `日`
 * - 如果该时间是当前的 **未来**: `刚刚`
 * - 如果该时间距离当前 **不超过 10 分钟**: `刚刚`
 * - 如果该时间距离当前 **不超过 1 小时**: `N 分钟前`
 * - 如果该时间距离当前 **不超过 1 天**: `N 小时前`
 * - 如果该时间距离当前 **不超过 2 天**: `昨天`
 * - 如果该时间和当前 **同一年**: `M 月 D 日`
 * - 其他: `YYYY 年 M 月`
 */
// const getDateString = (date: Date) => {
//     const now = new Date();
//     const diff = now.valueOf() - date.valueOf();

//     // 10 分钟
//     if (diff <= 10 * 60_000) return "刚刚";

//     // 60 分钟 / 1 小时
//     if (diff <= 60 * 60_000) return Math.floor(diff / 60_000) + " 分钟前";

//     // 24 小时 / 1 天
//     if (diff <= 24 * 60 * 60_000)
//         return Math.floor(diff / (60 * 60_000)) + " 小时前";

//     // 48 小时 / 2 天
//     if (diff <= 2 * 24 * 60 * 60_000) return "昨天";

//     const d = dayjs(date);
//     if (now.getFullYear() === date.getFullYear()) return d.format("M 月 D 日");
//     return d.format("YYYY 年 M 月");
// };

// export default getDateString;
