import "./globals.css";
export const metadata = {
 metadataBase:new URL("https://the-world-must-think.vercel.app"),
 title:{default:"THE WORLD MUST THINK | Independent Editorial",template:"%s | THE WORLD MUST THINK"},
 description:"Independent thought. Public accountability. A better-informed world. Independent analysis, ideas and public-interest commentary.",
 applicationName:"THE WORLD MUST THINK",
 openGraph:{type:"website",siteName:"THE WORLD MUST THINK",title:"THE WORLD MUST THINK",description:"Independent thought. Public accountability. A better-informed world.",url:"https://the-world-must-think.vercel.app"},
 twitter:{card:"summary",title:"THE WORLD MUST THINK",description:"Independent thought. Public accountability. A better-informed world."}
};
export default function RootLayout({children}){return <html lang="en"><body>{children}</body></html>;}
