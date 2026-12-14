import { createInterface, type Interface } from "node:readline";
import { stdin, stdout } from "node:process";
import { cleanInput } from "./repl.js";
import { asyncWrapProviders } from "node:async_hooks";

export type CLICommandResult = boolean | undefined | Promise<any>
export type CLICommandCallback = (self: Pokedex, args: string[], rawLine: string) => CLICommandResult;

export type CLICommand = {
    name: string;
    description: string;
    callback: CLICommandCallback;
};

export type CLICommandOrFactory = CLICommand | (() => CLICommand);

export class Pokedex {
    private readonly _commands: Record<string, CLICommand>;
    private readonly _readline: Interface;

    get readline() : Interface {
        return this._readline;
    }

    constructor(commands: CLICommandOrFactory[] = []) {
        this._commands = {};

        this._readline = createInterface({
            input: stdin,
            output: stdout,
            prompt: 'Pokedex > ',
        });

        this.addCommand({ name: 'exit', description: 'Exits the application', callback: () => { this.exit(); } }, ['quit', 'q']);
        this.addCommand({ name: 'help', description: 'Prints this message.', callback: () => { this.help(); } }, ['h']);
        commands.forEach(command => this.addCommand(command));

        this._readline.on('line', (line) => {
            const words = cleanInput(line);
            const command = words.length > 0 ? words[0] : undefined;
            const args = words.slice(1);
            let doPrompt = true;

            if (command === undefined) {
                // Do nothing.
            }
            else if (this._commands[command]) {
                const result = this._commands[command].callback(this, args, line);

                // Automatically show prompt if the result is undefined or true. If it's a promise, the command is
                // responsible for showing the prompt.
                doPrompt = result === undefined || (typeof result === 'boolean' && result);
            }
            else {
                console.error('Unknown command');
            }

            if (doPrompt) this._readline.prompt();
        });
    }

    addCommand(commandFactory: CLICommandOrFactory, aliases: string[] = []): Pokedex {
        const command = typeof commandFactory === 'function'
            ? commandFactory()
            : commandFactory;

        aliases.splice(0, 0, command.name);
        for (let i = 0; i < aliases.length; i++) {
            this._commands[aliases[i].toLocaleLowerCase()] = command;
        }

        return this;
    }

    run(): void {
        this._readline.prompt();
    }

    help(): void {
        console.log('Welcome to the Pokedex!\nUsage:\n');
        Object.keys(this._commands).forEach(key => console.log(`- ${key}\t${this._commands[key].description}`));
    }

    exit(): void {
        console.log('Closing the Pokedex... Goodbye!');
        process.exit(0);
    }
}