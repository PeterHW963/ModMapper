import type { University } from "../universities/types";

export type Mapping = {
  id: string;
  homeModuleCode: string;
  homeModuleTitle: string;
  partnerModuleCode: string;
  partnerModuleTitle: string;
  academicYear: number;
  semester: 1 | 2;
  universityDecision: "approved" | "rejected";
  partnerModuleDesc: string | null;
  partnerModuleLink: string | null;
};

export type MappingPageResponse = {
  university: University;
  mappings: Mapping[];
  total: number;
  limit: number;
  offset: number;
};
