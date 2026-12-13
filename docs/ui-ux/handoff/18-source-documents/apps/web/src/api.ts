import axios from 'axios';

export type Account = { id: string; name: string; role: string };
export type Portal = 'customer' | 'staff';
const api = axios.create({ baseURL: '/api/auth', timeout: 10000 });
const crm = axios.create({ baseURL: '/api', timeout: 10000 });
let proof: Promise<string> | undefined;

async function write<T>(path: string, body?: unknown, method: 'POST'|'PATCH'|'PUT'|'DELETE' = 'POST', client = api) {
  proof ??= api.get<{ proof: string }>('/csrf').then(result => result.data.proof);
  try {
    return (await client.request<T>({ url: path, method, data: body, headers: { 'x-csrf-token': await proof } })).data;
  } catch (error) {
    if (!axios.isAxiosError(error) || error.response?.status === 403) proof = undefined;
    throw error;
  } finally {
    if (path !== '/activity') proof = undefined;
  }
}

export async function getCrm<T>(path: string, params?: object, signal?: AbortSignal) {
  return (await crm.get<T>(path, { params, signal })).data;
}

export function writeCrm<T>(method: 'POST'|'PATCH'|'PUT'|'DELETE', path: string, body?: unknown) {
  return write<T>(path, body, method, crm);
}

export const auth = {
  login: (portal: Portal, values: { identifier: string; password: string }) => write<Account>('/login', { portal, ...values }),
  me: async () => (await api.get<Account>('/me')).data,
  landing: async (role: string) => (await api.get<Account>('/landing/' + encodeURIComponent(role))).data,
  activity: () => write<void>('/activity'),
  logout: () => write<void>('/logout'),
  changePassword: (input: { currentPassword: string; newPassword: string }) => write<void>('/password', input),
};

export function messageFor(error: unknown) {
  return axios.isAxiosError<{ message?: string }>(error)
    ? error.response?.data?.message ?? 'Không kết nối được. Vui lòng thử lại.'
    : 'Đã xảy ra lỗi. Vui lòng thử lại.';
}

export function isUnauthenticated(error: unknown) {
  return axios.isAxiosError(error) && error.response?.status === 401;
}
