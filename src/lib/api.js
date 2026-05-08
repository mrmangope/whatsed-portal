import axios from 'axios';

const baseURL = import.meta.env.VITE_XANO_BASE_URL;
const authURL = import.meta.env.VITE_XANO_AUTH_URL;

export const api = axios.create({ baseURL });
const authApi = axios.create({ baseURL: authURL });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('whatsed_jwt');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('whatsed_jwt');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const login = async (email, password) => {
  const { data } = await authApi.post('/auth/facilitator/login', { email, password });
  const token = data.authToken;
  if (token) localStorage.setItem('whatsed_jwt', token);
  if (data.facilitator) {
    localStorage.setItem('whatsed_facilitator', JSON.stringify(data.facilitator));
  }
  return data;
};

export const getLearners = () => api.get('/learner').then((r) => r.data);
export const getSessions = () => api.get('/session').then((r) => r.data);
export const getCourses = () => api.get('/course').then((r) => r.data);
export const getCourse = (id) => api.get(`/course/${id}`).then((r) => r.data);
export const updateCourse = (id, payload) =>
  api.patch(`/course/${id}`, payload).then((r) => r.data);
