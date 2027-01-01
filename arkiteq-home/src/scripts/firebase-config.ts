import type {FirebaseOptions} from "firebase/app";

// Public by design: these values identify the project, they do not grant access to it.
// Leave as null until the Firebase project exists; the site then hides everything about signing in.
//
// The project must stay on the free Spark plan. Never link a Cloud Billing account to it:
// that upgrades it to Blaze, where going over the free quota costs money instead of pausing the service.
export const firebaseConfig: FirebaseOptions | null = null;
