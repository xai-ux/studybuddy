import type { Metadata } from "next";
import "./globals.css";
import { StudyPilotProviders } from "@/components/providers";

export const metadata: Metadata = {
  title: { default: "StudyPilot — your next step, mapped", template: "%s · StudyPilot" },
  description: "A calm, practical AI study mentor for Indian students. Understand your weak topics, plan each day and make steady exam-prep progress.",
  applicationName: "StudyPilot",
  keywords: ["study planner", "JEE", "NEET", "CBSE", "UPSC", "SSC", "study mentor"],
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <StudyPilotProviders>{children}</StudyPilotProviders>
      </body>
    </html>
  );
}
