import type {
  CreateCustomerInput,
  CustomerDirectoryResponseDto,
  CustomerProfile360Dto,
  UpdateCustomerInput,
} from '@zeylanro/shared';
import { AppError } from '../../middlewares/error.middleware';
import * as crmRepo from './crm.repo';

export async function listCustomers(
  agencyId: string,
  filters: { search?: string; limit?: number; offset?: number }
): Promise<CustomerDirectoryResponseDto> {
  const limit = Math.min(Math.max(1, filters.limit ?? 25), 100);
  const offset = Math.max(0, filters.offset ?? 0);
  return crmRepo.findCustomerDirectory(agencyId, {
    search: filters.search,
    limit,
    offset,
  });
}

export async function getCustomer360(
  agencyId: string,
  customerId: string
): Promise<CustomerProfile360Dto> {
  const profile = await crmRepo.findCustomer360ById(agencyId, customerId);
  if (!profile) {
    throw new AppError('Customer profile not found.', 404, 'NOT_FOUND');
  }
  return profile;
}

export async function createCustomer(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  input: CreateCustomerInput;
}): Promise<CustomerProfile360Dto> {
  const customerId = await crmRepo.createCustomerByStaff(params);
  return getCustomer360(params.agencyId, customerId);
}

export async function updateCustomer(params: {
  agencyId: string;
  actorUserId: string;
  ipAddress: string | null;
  customerId: string;
  input: UpdateCustomerInput;
}): Promise<CustomerProfile360Dto> {
  await crmRepo.updateCustomerByStaff(params);
  return getCustomer360(params.agencyId, params.customerId);
}
