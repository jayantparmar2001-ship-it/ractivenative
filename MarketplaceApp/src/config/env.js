// src/config/env.js
import { Platform } from 'react-native';

export const APP_ENV = 'production'; // 'local' | 'production'

const PROD_URL = 'https://golive-uplo.onrender.com/api';

// Dynamically determine the local host.
// If running on Web, use the exact hostname the browser is accessing (allows iPhone Safari to use the Mac's IP).
// If running natively (not web), hardcode the Mac's IP.
const localHost = Platform.OS === 'web' 
  ? window.location.hostname 
  : '192.168.29.240';

const LOCAL_URL = `http://${localHost}:8083/api`;

export const API_BASE_URL = APP_ENV === 'production' ? PROD_URL : LOCAL_URL;

// Base URL without /api
export const BASE_URL = APP_ENV === 'production' 
  ? 'https://golive-uplo.onrender.com' 
  : `http://${localHost}:8083`;
