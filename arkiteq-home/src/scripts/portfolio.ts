// Content for the home page (route "/").
// Kept short on purpose: what the site is, what you can find here, and direct links to the apps.

export interface ProfileLink {
    label: string;
    url: string;
}

export interface Profile {
    name: string;
    role: string;
    intro: string[];
    links: ProfileLink[];
}

export interface App {
    title: string;
    description: string;
    url: string;
}

export function getProfile(): Profile {
    return {
        name: "André Pinho",
        role: "Software Developer",
        intro: [
            "Arkiteq is where I build small web apps that I actually use, and where I try out ideas along the way.",
            "Everything here is open source and ever-growing.",
        ],
        links: [
            {label: "GitHub", url: "https://github.com/ASPinho"},
        ],
    };
}

export function getApps(): App[] {
    return [
        {
            title: "Game Library",
            description: "My board game shelf, with filters for player count, duration and tags to find the right game for game night.",
            url: "/game-library",
        },
        {
            title: "Game Picker",
            description: "A steering-wheel style control panel: set players, time and mood, and it suggests what to play from my shelf.",
            url: "/game-picker",
        },
    ];
}
