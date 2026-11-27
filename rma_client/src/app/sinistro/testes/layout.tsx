import { notFound } from 'next/navigation';
import type { ReactNode } from 'react';

export default function TestesLayout({
    children,
}: {
    children: ReactNode;
}) {
    if (process.env.NEXT_PUBLIC_ENABLE_ERROR_TESTS !== 'true') {
        notFound();
    }

    return <>{children}</>;
}