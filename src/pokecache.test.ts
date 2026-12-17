import { describe, expect, test } from "vitest";
import * as z from "zod";

import { PokeCache } from "./pokecache.js";

const TestType1 = z.object({ name: z.string(), age: z.number() });
type TestType1 = z.infer<typeof TestType1>;

const TestType2 = z.object({ foo: z.boolean(), bar: z.number() });
type TestType2 = z.infer<typeof TestType2>;

function init(interval : number = 1000, lifetime : number = 5000) {
    const cache = new PokeCache(interval, lifetime);

    cache.add<TestType1>('/user/1', { name: 'test', age: 30 });
    cache.add<TestType1>('/user/2', { name: 'qwer', age: 60 });
    cache.add<TestType2>('/foo', { foo: true, bar: 42 });

    return cache;
}

function delay(ms : number) : Promise<void> {
    return new Promise<void>((resolve, _) => {
        setTimeout(() => resolve(), ms);
    });
}

describe('Cache', () => {
    test('retrieve', () => {
        const cache = init();
        expect(cache.get<TestType1>('/user/0')).toBe(undefined);
        expect(cache.get<TestType1>('/user/1')).toEqual({ name: 'test', age: 30 });
        expect(cache.get<TestType2>('/foo')).toEqual({ foo: true, bar: 42 });
    });

    test('add', () => {
        const cache = init();
        cache.add<TestType1>('/user/0', { name: 'newb', age: 0 });
        expect(cache.get<TestType1>('/user/0')).toEqual({ name: 'newb', age: 0 });
    });

    test('update', () => {
        const cache = init();
        cache.add<TestType1>('/user/1', { name: 'newb', age: 0 });
        expect(cache.get<TestType1>('/user/1')).toEqual({ name: 'newb', age: 0 });
    });

    test('check stale', async () => {
        const cache = init(10, 1000);
        expect(cache.get<TestType1>('/user/1')).toEqual({ name: 'test', age: 30 });
        await delay(1100);
        expect(cache.get<TestType1>('/user/1')).toBe(undefined);
    });
});