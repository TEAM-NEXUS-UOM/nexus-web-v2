

import { type Id, type Address , type AuditFields, type ContactInfo, type AccountStatus } from "./common";
export type AgentRole = 'AGENT';

export interface Agent extends Address , AuditFields , ContactInfo{

  userId: Id
  fullName: string;
  nic:string;
  role: AgentRole;
  accountStatus: AccountStatus;
  agencyId: string | null ;
  employeeCode: string;
}
