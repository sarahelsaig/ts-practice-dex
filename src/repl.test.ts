import { describe, it, expect, test } from 'vitest'
import { cleanInput } from './repl.js';

describe('cleanInput should work', () => {
    const data = [
        {
            input: '  ',
            expected: [],
        },
        {
            input: 'hello world',
            expected: ["hello", "world"],
        },
        {
            input: '  hello  world  ',
            expected: ["hello", "world"],
        },
        {
            input: 'Charmander Bulbasaur \t PIKACHU',
            expected: ["charmander", "bulbasaur", "pikachu"],
        },
    ];

    test.for(data)('cleanInput', ({ input, expected }) => {
        const actual = cleanInput(input);
        expect(actual).toEqual(expected);
    });
});

