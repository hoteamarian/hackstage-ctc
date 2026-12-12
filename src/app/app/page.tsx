import { redirect } from "next/navigation";

/** /app opens on the map, the fan's first tab. */
export default function FanHome() {
  redirect("/app/harta");
}
