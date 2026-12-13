import { CLICommandOrFactory, Pokedex } from "./pokedex.js";

export function cleanInput(input: string):  string[] {
    const trimmed = input.trim();
    return trimmed === '' ? [] : trimmed.split(/\s+/).map(word => word.toLocaleLowerCase());
}

export function startREPL(commands: CLICommandOrFactory[] = []) {
    const dex = new Pokedex(commands);
    dex.run();
}