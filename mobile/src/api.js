import axios from "axios";
import AsyncStorage from "@react-native-async-storage/async-storage";
// Set EXPO_PUBLIC_API_URL to your computer's LAN IP, e.g. http://192.168.1.10:5000/api
export const api = axios.create({ baseURL: process.env.EXPO_PUBLIC_API_URL || "http://10.0.2.2:5000/api", timeout: 15000 });
api.interceptors.request.use(async (config) => { const token = await AsyncStorage.getItem("fintrack_token"); if (token) config.headers.Authorization = `Bearer ${token}`; return config; });
export async function signIn(email, password) { const { data } = await api.post("/auth/login", { email, password }); await AsyncStorage.setItem("fintrack_token", data.token); return data.user; }
export async function signOut() { await AsyncStorage.removeItem("fintrack_token"); }
