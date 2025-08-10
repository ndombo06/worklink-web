import { definitions } from './api-schema';

export * from './admin-stats';
export * from './stats';
export * from './vehicle-bookings';

export type Page<T> = {
  content?: T[];
  empty?: boolean;
  first?: boolean;
  last?: boolean;
  number?: number;
  numberOfElements?: number;
  pageable?: definitions['Pageable'];
  size?: number;
  sort?: definitions['Sort'];
  totalElements?: number;
  totalPages?: number;
};
