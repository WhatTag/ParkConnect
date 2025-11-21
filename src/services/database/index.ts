/**
 * Database Services - Central export point
 * Exports all database services for easy importing
 */

// Database connection
export { getDatabase, closeDatabase, resetDatabase, dropAllTables } from './db';

// Vehicle service
export {
  addVehicle,
  updateVehicle,
  deleteVehicle,
  getVehicleById,
  getVehicleByNumber,
  getAllVehicles,
  getVehiclesByUnit,
  searchVehicles,
  getVehiclesByCategory,
  getVehicleStats,
  vehicleNumberExists,
  getActiveVisitorsWithContact,
  getVisitorWithContactById,
  getExistingVehiclesForResident,
  getActiveVehicleByNumber,
  getVehicleWithOwnerInfo,
} from './vehicleService';

// Visitor service
export {
  addVisitor,
  markVisitorExit,
  getActiveVisitors,
  getVisitorHistory,
  deleteVisitor,
  getVehicleVisitLogs,
  getActiveVisitForVehicle,
} from './visitorService';

// Settings service
export {
  getSetting,
  setSetting,
  deleteSetting,
  getAllSettings,
  getAdminPin,
  setAdminPin,
  isAdminPinSet,
  getResidentPin,
  setResidentPin,
  isResidentPinSet,
  getUserMode,
  setUserMode,
  getCommunityName,
  setCommunityName,
  getLastBackup,
  setLastBackup,
  SETTING_KEYS,
} from './settingsService';

// Property service
export {
  addBuilding,
  getAllBuildings,
  getBuildingById,
  addFloor,
  getFloorsByBuilding,
  addUnit,
  getAllUnits,
  getUnitsByBuilding,
  getUnitsByFloor,
  getUnitByNumber,
} from './propertyService';

// Resident service
export {
  getAllResidents,
  getResidentById,
  getResidentByUnitNumber,
  updateResident,
  searchResidents,
} from './residentService';

// Resident Vehicle service
export {
  getVehiclesByResident,
  getVehiclesByUnitId,
  getResidentVehicleCount,
  addResidentVehicle,
  getResidentStats,
} from './residentVehicleService';

// Property Layout service
export {
  getBuildingStats,
  getUnitsWithDetails,
  getUnitsGroupedByFloor,
} from './propertyLayoutService';
export type { BuildingStats, UnitWithDetails } from './propertyLayoutService';

// Common Area service
export {
  addCommonArea,
  getAllCommonAreas,
  getCommonAreaById,
  updateCommonArea,
  deleteCommonArea,
} from './commonAreaService';

// Staff service
export {
  addStaff,
  getAllStaff,
  getStaffById,
  getStaffByCommonArea,
  updateStaff,
  deleteStaff,
  searchStaff,
} from './staffService';
export type { StaffWithDetails } from './staffService';

// Seed functions
export { seedCommonAreas } from './seedCommonAreas';

