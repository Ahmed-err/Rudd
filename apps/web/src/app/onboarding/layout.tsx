import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = { title: "Get started", robots: { index: false, follow: false } };

const OnboardingLayout = ({ children }: { children: ReactNode }) => children;

export default OnboardingLayout;
