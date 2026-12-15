// Public API of the departments feature: pages import from here, never from the internals.
export { DepartmentsView } from "./components/departments-view"
export { departmentsService } from "./services/departments-service"
export type { Department, DepartmentHead, DepartmentPayload } from "./types"
