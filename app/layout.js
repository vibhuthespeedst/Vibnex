import { Bricolage_Grotesque } from "next/font/google";
import "./globals.css";

const bricolage = Bricolage_Grotesque({
    subsets: ["latin"],
    axes: ["wdth", "opsz"],
    display: "swap",
    variable: "--font-bricolage",
});

export const metadata = {
    title: "Vibnex: short links with your own code",
    description: "Shorten a long link and choose the short code people will see.",
};

export const viewport = {
    themeColor: [
        { media: "(prefers-color-scheme: light)", color: "#F2F4FA" },
        { media: "(prefers-color-scheme: dark)", color: "#12162B" },
    ],
};

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={bricolage.variable}>
            <body>{children}</body>
        </html>
    );
}
