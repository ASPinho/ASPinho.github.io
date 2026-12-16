// Content for the portfolio landing page (route "/").
// The page is a work in progress: bio, LinkedIn and CV links are still to come.
// While `workInProgress` is true, a small "Work in progress" badge is shown.

export interface ProfileLink {
    label: string;
    url: string;
}

export interface Profile {
    name: string;
    role: string;
    bio: string[];
    links: ProfileLink[];
    workInProgress?: boolean;
}

export interface Project {
    title: string;
    description: string;
    stack: string[];
    screenshot?: string;       // path under /public, e.g. "/screenshots/game-picker.png"
    liveUrl?: string;
    repoUrl?: string;
}

export function getProfile(): Profile {
    return {
        name: "André Pinho",
        role: "Software Developer",
        bio: [
            "This page is still being built. In the meantime, have a look at the projects below or at my GitHub.",
        ],
        links: [
            {label: "GitHub", url: "https://github.com/ASPinho"},
        ],
        workInProgress: true,
    };
}

export function getProjects(): Project[] {
    return [
        {
            title: "Game Picker",
            description: "A board game shelf for game night. Filter by player count, duration and genre, or hit \"Pick for me\" and let the app choose.",
            stack: ["React 18", "TypeScript", "React Router", "Vite", "GitHub Pages"],
            screenshot: "/screenshots/game-picker.png",
            liveUrl: "/game-picker",
            repoUrl: "https://github.com/ASPinho/ASPinho.github.io",
        },
        {
            title: "Exploding Kittens setup helper",
            description: "Tells you which cards to put in the deck for each player count, with card interactions explained in a retro console style.",
            stack: ["React 18", "TypeScript", "CSS"],
            screenshot: "/screenshots/exploding-kittens.png",
            liveUrl: "/game-picker/ek",
            repoUrl: "https://github.com/ASPinho/ASPinho.github.io",
        },
    ];
}
