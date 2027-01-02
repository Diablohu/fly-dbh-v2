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

export default replaceAsync;
