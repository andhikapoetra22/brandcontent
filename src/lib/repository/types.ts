import { WorkspaceState } from "@/types/brandrail";

export type PersistenceMode = "supabase" | "local";

export interface BrandRailRepository {
  readonly mode: PersistenceMode;
  loadState(): Promise<WorkspaceState>;
  saveState(state: WorkspaceState): Promise<void>;
  resetDemoData(): Promise<WorkspaceState>;
}
