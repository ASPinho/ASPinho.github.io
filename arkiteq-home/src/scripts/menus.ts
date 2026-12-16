export interface Menu {
    title: string;
    route: string;
    comingSoon?: boolean;
}

export function getHomePageMenus() {

    const menus : Menu[] = [
        {
            title: "GamePicker",
            route: "/game-picker"
        },
        {
            title: "Resume",
            route: "/resume",
            comingSoon: true
        }
    ];

    return menus;
}
