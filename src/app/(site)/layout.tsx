import { PharmaBackdrop } from "@/components/motion/Pharma";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getUser } from "@/lib/auth";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const u = await getUser();
  return (
    <>
      <Header user={u && { id: u.id, name: u.name, roles: u.roles, verified: u.verified }} />
      <PharmaBackdrop />
      <main id="main">{children}</main>
      <Footer />
    </>
  );
}
