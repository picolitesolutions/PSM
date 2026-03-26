export interface PartsLog {
  id: string;
  technician: string;
  customer: string;
  partName: string;
  qty: number;
  status: 'Borrowed' | 'Returned' | 'Used';
  timestamp: string;
}

export type UserRole = 'Administrator' | 'Manager' | 'Supervisor/Leader' | 'Admin' | 'Teknisi';

export interface UserAccount {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  role: UserRole;
  status: 'Active' | 'Inactive';
  lastLogin?: string;
}

export interface RolePermission {
  role: UserRole;
  webAccess: boolean;
  appAccess: boolean;
  permissions: {
    dashboard: 'None' | 'View' | 'Full';
    database: 'None' | 'View' | 'Full';
    service: 'None' | 'View' | 'Full';
    settings: 'None' | 'View' | 'Full';
  };
}

export interface SystemLog {
  id: string;
  userId: string;
  userName: string;
  action: string;
  target: string;
  details: string;
  timestamp: string;
}

export interface ServiceRequest {
  id: string;
  customer: string;
  address: string;
  requester: string;
  brand: string;
  printer: string;
  sn: string;
  type: string;
  mode: string;
  priority: string;
  problem: string;
  status: 'Pending' | 'Assigned' | 'In Progress' | 'WIP' | 'Solved' | 'Completed' | 'Unsolved' | 'Cancelled' | 'Draft' | 'Hold' | 'Waiting Parts';
  isDraft: boolean;
  technician: string | null;
  woNumber?: string;
  pendingParts?: string[];
  pendingSince?: string;
  scheduledDate?: string;
  assignedAt?: string;
  completedAt?: string;
  startTime?: string;
  endTime?: string;
  workLog?: string;
  timestamp: string;
}

export interface SparePart {
  id: string;
  name: string;
  officialName: string;
  code: string;
  factoryPartNumber: string;
  brand: string;
  type: string;
  category: string;
  stock: number;
  minStock: number;
  image?: string;
}

export interface SettingItem {
  id: number;
  name: string;
  desc?: string;
  description?: string;
  models?: string;
  spec?: string;
  specialty?: string;
  status?: string;
}

export interface Province {
  id: string;
  name: string;
}

export interface Regency {
  id: string;
  province_id: string;
  name: string;
}

export interface District {
  id: string;
  regency_id: string;
  name: string;
}

export interface Village {
  id: string;
  district_id: string;
  name: string;
}
