import {useEffect, useState} from "react";
import {AppUser, isLoginAvailable, watchUser} from "./auth";

/* The signed-in user, null when signed out, undefined while still finding out. */
export function useUser(): AppUser | null | undefined {
    const [user, setUser] = useState<AppUser | null | undefined>(isLoginAvailable() ? undefined : null);
    useEffect(() => isLoginAvailable() ? watchUser(setUser) : undefined, []);
    return user;
}
