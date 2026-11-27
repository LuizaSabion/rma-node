import * as Sentry from "@sentry/nextjs";

Sentry.init({
    dsn: process.env.NEXT_PUBLIC_SENTRY_DSN,
    environment: process.env.NODE_ENV,
    tracesSampleRate: 1.0,
    dataCollection: {
        userInfo: false,
        cookies: false,
        httpBodies: [],
        httpHeaders: {
            request: false,
            response: false,
        },
        urlQueryParams: false,
        databaseQueryData: false,
    },
});

export const onRouterTransitionStart =
    Sentry.captureRouterTransitionStart;