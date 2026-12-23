import { redirect } from "next/navigation";
import DashboardPage from "./dashboard/page";

export default function Home() {
  if (process.env.NEXT_PUBLIC_STATIC_EXPORT === "true") {
    return <DashboardPage />;
  }
  redirect("/dashboard");
}
