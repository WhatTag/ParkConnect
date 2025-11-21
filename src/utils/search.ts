/**
 * Search and Filter Utilities
 * Functions for searching and filtering vehicles
 */

import type { Vehicle, VehicleCategory, VehicleType } from '../types';

/**
 * Filter options for vehicle search
 */
export interface FilterOptions {
  category?: VehicleCategory | null;
  vehicleType?: VehicleType | null;
}

/**
 * Search vehicles by query string
 * Searches in: vehicle_number, owner_name, apartment_number
 * Case-insensitive, partial matching
 */
export const searchVehicles = (vehicles: Vehicle[], query: string): Vehicle[] => {
  if (!query || query.trim() === '') {
    return vehicles;
  }

  const searchTerm = query.toLowerCase().trim();

  return vehicles.filter((vehicle) => {
    const vehicleNumber = vehicle.vehicle_number.toLowerCase();
    const ownerName = vehicle.owner_name.toLowerCase();
    const apartmentNumber = vehicle.apartment_number.toLowerCase();

    return (
      vehicleNumber.includes(searchTerm) ||
      ownerName.includes(searchTerm) ||
      apartmentNumber.includes(searchTerm)
    );
  });
};

/**
 * Filter vehicles by category and/or type
 * Can combine multiple filters
 */
export const filterVehicles = (
  vehicles: Vehicle[],
  filters: FilterOptions
): Vehicle[] => {
  let filtered = [...vehicles];

  // Apply category filter
  if (filters.category) {
    filtered = filtered.filter((vehicle) => vehicle.category === filters.category);
  }

  // Apply vehicle type filter
  if (filters.vehicleType) {
    filtered = filtered.filter((vehicle) => vehicle.vehicle_type === filters.vehicleType);
  }

  return filtered;
};

/**
 * Combine search and filter operations
 * First filters, then searches
 */
export const searchAndFilter = (
  vehicles: Vehicle[],
  query: string,
  filters: FilterOptions
): Vehicle[] => {
  // First apply filters
  let result = filterVehicles(vehicles, filters);

  // Then apply search
  result = searchVehicles(result, query);

  return result;
};

/**
 * Debounce function for search input
 * Delays execution until after wait milliseconds have elapsed
 * since the last time it was invoked
 */
export const debounce = <T extends (...args: any[]) => any>(
  func: T,
  delay: number
): ((...args: Parameters<T>) => void) => {
  let timeoutId: NodeJS.Timeout | null = null;

  return (...args: Parameters<T>) => {
    if (timeoutId) {
      clearTimeout(timeoutId);
    }

    timeoutId = setTimeout(() => {
      func(...args);
    }, delay);
  };
};

/**
 * Sort vehicles by different criteria
 */
export type SortBy = 'vehicle_number' | 'owner_name' | 'created_at' | 'apartment_number';
export type SortOrder = 'asc' | 'desc';

export const sortVehicles = (
  vehicles: Vehicle[],
  sortBy: SortBy,
  order: SortOrder = 'asc'
): Vehicle[] => {
  const sorted = [...vehicles].sort((a, b) => {
    let comparison = 0;

    switch (sortBy) {
      case 'vehicle_number':
        comparison = a.vehicle_number.localeCompare(b.vehicle_number);
        break;
      case 'owner_name':
        comparison = a.owner_name.localeCompare(b.owner_name);
        break;
      case 'apartment_number':
        comparison = a.apartment_number.localeCompare(b.apartment_number);
        break;
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
      default:
        comparison = 0;
    }

    return order === 'asc' ? comparison : -comparison;
  });

  return sorted;
};

/**
 * Get unique values for filters
 */
export const getUniqueCategories = (vehicles: Vehicle[]): VehicleCategory[] => {
  const categories = new Set<VehicleCategory>();
  vehicles.forEach((vehicle) => categories.add(vehicle.category));
  return Array.from(categories);
};

export const getUniqueVehicleTypes = (vehicles: Vehicle[]): VehicleType[] => {
  const types = new Set<VehicleType>();
  vehicles.forEach((vehicle) => types.add(vehicle.vehicle_type));
  return Array.from(types);
};

