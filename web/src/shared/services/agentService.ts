import type { Agent } from "../types/agent.types";
import type { AgentSummaryResponse } from "../../api/types";
import { apiRequest } from "./api";

const AGENTS_ENDPOINT = "/api/agency/agents";

/** Maps a backend agent to the shape the agency screens use. */
function toAgent(a: AgentSummaryResponse): Agent {
  return {
    userId: a.agentId ?? "",
    fullName: a.fullName ?? "",
    nic: "",
    role: "AGENT",
    accountStatus: a.active === false ? "INACTIVE" : "ACTIVE",
    agencyId: null,
    employeeCode: a.employeeCode ?? "",
    phone: a.contactNumber ?? "",
    email: null,
    line1: "",
    city: "",
    district: "",
    createdAt: "",
    updatedAt: "",
  };
}

/** Agents of the signed-in manager's agency. */
export async function getAllAgents(): Promise<Agent[]> {
  const agents = await apiRequest<AgentSummaryResponse[]>(AGENTS_ENDPOINT);
  return agents.map(toAgent);
}
