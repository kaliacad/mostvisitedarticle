/**
 * Runs `task` for every item, at most `limit` at a time, and waits for all of them.
 * A failing task doesn't stop the others: handle each result or error inside `task`.
 *
 * @template T
 * @param {T[]} items
 * @param {number} limit - How many tasks may run at the same time.
 * @param {(item: T) => Promise<void>} task
 * @param {{ signal?: AbortSignal }} [options] - Once the signal is aborted, no new task is started.
 * @returns {Promise<void>}
 */
export default async function runWithLimit(items, limit, task, { signal } = {}) {
    let next = 0;
    const worker = async () => {
        while (next < items.length && !signal?.aborted) {
            const item = items[next++];
            try {
                await task(item);
            } catch {
                // The task reports its own errors; keep going with the next item
            }
        }
    };
    await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
}
