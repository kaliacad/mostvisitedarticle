import { describe, it, expect } from 'vitest';
import runWithLimit from '../../../src/helpers/runWithLimit';

describe('runWithLimit', () => {
    it('respects the concurrency limit', async () => {
        const running = [];
        const maxConcurrent = [];
        const task = async () => {
            running.push(1);
            maxConcurrent.push(running.length);
            await new Promise((resolve) => setTimeout(resolve, 10));
            running.pop();
        };
        await runWithLimit([1, 2, 3, 4], 2, task);
        expect(Math.max(...maxConcurrent)).toBeLessThanOrEqual(2);
    });

    it('runs all items even when some fail', async () => {
        const results = [];
        const task = async (item) => {
            if (item === 2) throw new Error('boom');
            results.push(item);
        };
        await runWithLimit([1, 2, 3], 2, task);
        expect(results).toEqual([1, 3]);
    });

    it('resolves when all items are processed', async () => {
        const results = [];
        const task = async (item) => results.push(item);
        await runWithLimit([1, 2, 3], 2, task);
        expect(results).toHaveLength(3);
    });
});
