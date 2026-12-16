// Content for the portfolio landing page (route "/").
// Every value marked `placeholder: true` or containing "PLACEHOLDER" is a guess
// and must be replaced with real content before this goes live.

export interface ProfileLink {
    label: string;
    url: string;
    placeholder?: boolean;
}

export interface Profile {
    name: string;
    role: string;
    bio: string[];
    links: ProfileLink[];
    placeholder: {
        name?: boolean;
        role?: boolean;
        bio?: boolean;
    };
}

export interface Project {
    title: string;
    description: string;
    stack: string[];
    screenshot?: string;       // path under /public, e.g. "/screenshots/game-picker.png"
    liveUrl?: string;
    repoUrl?: string;
    placeholder?: boolean;     // whole card is a placeholder
}

export function getProfile(): Profile {
    return {
        name: "André Pinho",
        role: "Software Developer",
        bio: [
            "PLACEHOLDER: two or three sentences about who you are, what you build and what you are looking for.",
            "PLACEHOLDER: e.g. years of experience, main technologies, the kind of team or role you want next.",
        ],
        links: [
            {label: "GitHub", url: "https://github.com/ASPinho"},
            {label: "LinkedIn", url: "https://www.linkedin.com/in/PLACEHOLDER", placeholder: true},
            {label: "CV (PDF)", url: "/cv.pdf", placeholder: true},
        ],
        placeholder: {
            name: true,
            role: true,
            bio: true,
        },
    };
}

export function getProjects(): Project[] {
    return [
        {
            title: "Game Picker",
            description: "A board game shelf for game night. Filter by player count, duration and genre, or hit \"Pick for me\" and let the app choose.",
            stack: ["React 18", "TypeScript", "React Router", "GitHub Pages"],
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
        {
            title: "PLACEHOLDER: next project",
            description: "PLACEHOLDER: one of the apps you are building next. Replace or remove this card.",
            stack: ["PLACEHOLDER"],
            placeholder: true,
        },
    ];
}
