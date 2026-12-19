import { PokeCache } from "./pokecache.js";

export type Resource = {
    name: string,
    url: string,
};

export type ShallowLocations = {
    count: number,
    next?: string,
    previous?: string,
    results: Resource[],
};

export type Location = {
    id: number,
    name: string,
    game_index: number,
    encounter_method_rates: { encounter_method: Resource, version_details: { rate: number, version: Resource } }[],
    location: Resource,
    names: { name: string, language: Resource }[],
    pokemon_encounters: {
        pokemon: Resource,
        version_details: {
            version: Resource,
            max_chance: number,
            encounter_details: {
                min_level: number,
                max_level: number,
                chance: number,
                method: Resource,
                condition_values: Resource,
                pokemon_details: {
                    min_perfect_ivs: number,
                    always_shiny: boolean,
                    never_shiny: boolean,
                    is_alpha: boolean,
                },
            },
        },
    }[],
};

export type Ability = {
    is_hidden: boolean,
    slot: number,
    ability: Resource,
};

export type Pokemon = {
    id: number,
    name: string,
    base_experience?: number,
    height?: number,
    is_default: boolean,
    order?: number,
    weight?: number,
    abilities: Ability[],
    past_abilities: {
        abilities: Ability[],
        generation: Resource,
    }[],
    forms: Resource,
    game_indices: { game_index: number, version: Resource }[],
    held_items: { item: Resource, version_details: { rarity: number, version: Resource }[] }[],
    location_area_encounters: string,
    moves: { move: Resource, version_group_details: any[] }[],
    species: Resource,
    sprites: {
        front_default?: string,
        front_shiny?: string,
        front_female?: string,
        front_shiny_female?: string,
        back_default?: string,
        back_shiny?: string,
        back_female?: string,
        back_shiny_female?: string,
        other: any,
        versions: any,
    },
    cries: { latest?: string, legacy?: string },
    stats: { base_stat: number, effort: number, stat: Resource }[],
    past_stats: any[],
    types: { slot: number, type: Resource }[],
    past_types: any[],
};

const baseURL = 'https://pokeapi.co/api/v2';
const routeLocationArea = '/location-area/';
const routePokemon = '/pokemon/';

function getId(idOrUrl: string | number) : string {
    return typeof idOrUrl === 'number'
        ? idOrUrl.toString()
        : idOrUrl.split('/').filter(word => word?.trim()).reduce((_,x) => x, '');
}

export class PokeAPI {
    #cache : PokeCache;

    constructor(interval : number = 1000, lifetime : number = 300_000) {
        this.#cache = new PokeCache(interval, lifetime);
    }

    fetchLocations(pageIndex : number = 0, limit : number = 20): Promise<ShallowLocations> {
        const offset = pageIndex * limit;
        return this.#get<ShallowLocations>(routeLocationArea, url => {
            url.searchParams.set('limit', limit.toString());
            url.searchParams.set('offset', offset.toString());
        });
    }

    fetchLocation(idOrUrl : string | number) : Promise<Location> {
        const id = getId(idOrUrl);
        return this.#get<Location>(`${routeLocationArea}/${id}/`, _ => {});
    }

    fetchPokemon(idOrUrl : string | number) : Promise<Pokemon> {
        const id = getId(idOrUrl);
        return this.#get<Pokemon>(`${routePokemon}/${id}/`, _ => {});
    }

    closeCache() {
        this.#cache.close();
    }

    async #get<T>(route: string, setURL: (url : URL) => void) : Promise<T> {
        const url = new URL(baseURL + route);
        setURL(url);
        const absoluteURL = url.toString();

        const cached = this.#cache.get<T>(absoluteURL);
        if (cached !== undefined) {
            // console.log('PAGE IS CACHED!!');
            return cached;
        }

        // console.log('PAGE IS NOT CACHED!!');
        const response = await fetch(url, { method: 'GET' });
        return this.#cache.add<T>(absoluteURL, await response.json() as T);
    }
}