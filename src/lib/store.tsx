"use client";

import { createContext, useContext, useState, type Dispatch, type ReactNode, type SetStateAction } from "react";
import { seedProjects, type Project } from "./projects";
import { seedTasks, type Task } from "./tasks";

/**
 * In-memory app state for the prototype: tasks and projects are shared so the
 * dashboard, the list pages and the sidebar counts stay in step.
 * Swap these for real data fetching when there is a backend.
 */
type Store = {
  tasks: Task[];
  setTasks: Dispatch<SetStateAction<Task[]>>;
  projects: Project[];
  setProjects: Dispatch<SetStateAction<Project[]>>;
};

const StoreContext = createContext<Store | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>(seedTasks);
  const [projects, setProjects] = useState<Project[]>(seedProjects);
  return (
    <StoreContext.Provider value={{ tasks, setTasks, projects, setProjects }}>{children}</StoreContext.Provider>
  );
}

export function useStore(): Store {
  const s = useContext(StoreContext);
  if (!s) throw new Error("useStore must be used inside <StoreProvider>");
  return s;
}
