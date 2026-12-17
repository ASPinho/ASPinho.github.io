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
            "Everything here is open source and still growing.",
        ],
        links: [
            {label: "GitHub", url: "https://github.com/ASPinho"},
        ],
    };
}

export function getApps(): App[] {
    return [
        {
            title: "Game Picker",
            description: "Can't decide what to play on game night? Filter the board game shelf by players, duration and genre, or let the app pick for you.",
            url: "/game-picker",
        },
    ];
}
