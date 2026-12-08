import { redirect } from "next/navigation";

/** The agent's dashboard starts at «طلباتي»; the cards are on the public website («/»). */
export default function AgentHome() {
  redirect("/agent/orders");
}
