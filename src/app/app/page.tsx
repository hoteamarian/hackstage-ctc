import { redirect } from "next/navigation";
import { FAN_ROUTES } from "@/components/nav";

/** /app opens straight on the map: the map is the fan's home. */
export default function FanHome() {
  redirect(FAN_ROUTES.map);
}
