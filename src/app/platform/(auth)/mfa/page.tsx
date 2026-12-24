import { redirect } from "next/navigation";

/** Authenticator-app verification was replaced by an emailed sign-in code. Old links land on the platform. */
export default function Page() {
  redirect("/platform");
}
