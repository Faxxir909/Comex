import type {
  Profile,
  Role,
  Course,
  CatalogEntry,
  Enrollment,
  CalendarEvent,
  Grade,
  Payment,
  Certificate,
  Ticket,
  Notice,
  Settings,
} from "@/modules/demo/demo.types";

// Contrato orientativo para la API futura. No crea endpoints ni realiza peticiones.
export type ApiResult<T> = { data: T; requestId: string };
export type ApiPage<T> = { items: T[]; total: number; page: number; pageSize: number };
export type ApiError = { code: string; message: string; fields?: Record<string, string> };
export type PageQuery = { page?: number; pageSize?: number; search?: string };
export type LoginInput = { email: string; password: string; expectedRole: Role; otp?: string };
export type RegisterInput = {
  name: string;
  surname: string;
  email: string;
  phone: string;
  password: string;
  termsVersion: string;
  privacyVersion: string;
  marketing: boolean;
};
export type Order = {
  id: string;
  studentId: string;
  courseId: string;
  amountCents: number;
  currency: "ARS";
  status: "pending" | "paid" | "cancelled";
};
export type Report = { name: string; generatedAt: string; rows: Record<string, string | number>[] };
export type ResourceMap = {
  users: Profile;
  students: Profile;
  teachers: Profile;
  courses: Course;
  programs: CatalogEntry;
  subjects: CatalogEntry;
  commissions: CatalogEntry;
  enrollments: Enrollment;
  schedules: CalendarEvent;
  assessments: CatalogEntry;
  grades: Grade;
  payments: Payment;
  orders: Order;
  certificates: Certificate;
  resources: CatalogEntry;
  tickets: Ticket;
  notifications: Notice;
  reports: Report;
};
export type ResourceName = keyof ResourceMap;
export type ResourceClient<K extends ResourceName> = {
  list(query?: PageQuery): Promise<ApiResult<ApiPage<ResourceMap[K]>>>;
  get(id: string): Promise<ApiResult<ResourceMap[K]>>;
  create(input: Omit<ResourceMap[K], "id">): Promise<ApiResult<ResourceMap[K]>>;
  update(
    id: string,
    input: Partial<Omit<ResourceMap[K], "id">>,
  ): Promise<ApiResult<ResourceMap[K]>>;
};
export type AcademyApi = {
  auth: {
    login(input: LoginInput): Promise<ApiResult<Profile>>;
    register(input: RegisterInput): Promise<ApiResult<Profile>>;
    logout(): Promise<void>;
    me(): Promise<ApiResult<Profile>>;
    forgotPassword(input: { email: string }): Promise<void>;
    resetPassword(input: { token: string; password: string }): Promise<void>;
    verifyEmail(input: { token: string }): Promise<void>;
  };
  resources: { [K in ResourceName]: ResourceClient<K> };
  settings: {
    get(): Promise<ApiResult<Settings>>;
    update(input: Partial<Settings>): Promise<ApiResult<Settings>>;
  };
};
export const futureApiPaths = {
  auth: {
    login: "/api/v1/auth/login",
    register: "/api/v1/auth/register",
    logout: "/api/v1/auth/logout",
    me: "/api/v1/auth/me",
    forgotPassword: "/api/v1/auth/forgot-password",
    resetPassword: "/api/v1/auth/reset-password",
    verifyEmail: "/api/v1/auth/verify-email",
  },
  resource: (name: ResourceName) => `/api/v1/${name}`,
  settings: "/api/v1/settings",
} as const;
