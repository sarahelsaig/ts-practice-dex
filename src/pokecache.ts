function isStale(date : Date | undefined, lifetime : number) {
    return date === undefined || (new Date().getTime() - date.getTime()) > lifetime;
}

export class PokeCache {
    #cache = new Map<string, { createdAt: Date, value: unknown }>();
    #interval : number;
    #intervalId : NodeJS.Timeout | undefined;
    readonly #lifetime : number;

    get interval() { return this.#interval; }
    set interval(value: number | undefined) {
        this.#stopReapLoop();
        this.#interval = value ?? -1;
        this.#intervalId = this.#startReapLoop();
    }

    constructor(interval : number = 1000, lifetime : number = 5000) {
        this.#interval = interval;
        this.#lifetime = lifetime;
        this.#intervalId = this.#startReapLoop();
    }

    add<T>(key : string, val : T) : T {
        this.#cache.set(key, { createdAt: new Date(), value: val });
        // console.log('CACHE STATE:', key, Array.from(this.#cache.keys()), this.#interval, this.#lifetime);
        return val;
    }

    get<T>(key : string) : T | undefined {
        const entry = this.#cache.get(key);
        // console.log('CACHE STATE:', key, Array.from(this.#cache.keys()), this.#interval, this.#lifetime);
        if (entry === undefined || isStale(entry.createdAt, this.#lifetime)) return undefined;
        return entry.value as T;
    }

    close() {
        this.#stopReapLoop();
        this.#cache.clear();
    }

    #stopReapLoop() {
        if (this.#intervalId === undefined) return;

        clearInterval(this.#intervalId);
        this.#intervalId = undefined;
    }

    #reap() {
        this.#cache
            .keys()
            .filter(key => isStale(this.#cache.get(key)?.createdAt, this.#lifetime))
            .forEach(key => {
                // console.log("REAPING " + key)
                this.#cache.delete(key);
            });
    }

    #startReapLoop() : NodeJS.Timeout | undefined {
        return this.#interval > 0
            ? setInterval(() => this.#reap(), this.#interval)
            : undefined;
    }
}