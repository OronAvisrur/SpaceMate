// src/lib/api.ts

// API Response Types
interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  isVerified: boolean;
  createdAt: string;
}

interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

interface LoginResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}

interface RegisterResponse {
  user: User;
  tokens: {
    accessToken: string;
    refreshToken: string;
  };
}


interface ProfileResponse {
  user: User;
}

interface RegisterData {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  dateOfBirth: string;
}

interface LoginData {
  email: string;
  password: string;
}

const getApiBaseUrl = () => {
  if (typeof window !== 'undefined') {
    return process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5005/api';
  } else {
    return process.env.NEXT_PUBLIC_API_URL || 'http://backend:5005/api';
  }
};

class ApiClient {
  private baseURL: string;

  constructor() {
    this.baseURL = getApiBaseUrl();
  }

private async request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<ApiResponse<T>> {
  const url = `${this.baseURL}${endpoint}`;

  // Helper to get the access token (only works in browser)
  const getToken = () =>
    typeof window !== 'undefined' ? localStorage.getItem('accessToken') : null;

  let token: string | undefined = getToken() ?? undefined;


  /**
   * Helper function to make an HTTP request to the given endpoint,
   * optionally using a provided token (used for retry with refreshed token).
   */
  const makeRequest = async (customToken?: string): Promise<Response> => {
    const config: RequestInit = {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(customToken && { Authorization: `Bearer ${customToken}` }),
        ...options.headers, // Merge with any custom headers (if provided)
      },
    };

    return fetch(url, config);
  };

  //  Make the initial request using the current access token
  let response = await makeRequest(token);

  /**
   * If the request failed with 401 (unauthorized), try refreshing the token
   * (but only if this wasn't already the refresh-token route)
   */
  if (response.status === 401 && endpoint !== '/auth/refresh-token') {
    console.warn(`⚠️ Access token expired. Attempting to refresh token...`);

    const refreshToken =
      typeof window !== 'undefined' ? localStorage.getItem('refreshToken') : null;

    if (!refreshToken) {
      throw new Error('No refresh token available — please log in again');
    }

    try {
      // Send request to refresh the access token
      const refreshResponse = await fetch(`${this.baseURL}/auth/refresh-token`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refreshToken }),
      });

      if (!refreshResponse.ok) {
        throw new Error('Refresh token invalid or expired');
      }

      // Parse new tokens from refresh response
      const refreshData: ApiResponse<AuthTokens> = await refreshResponse.json();

      // Save new tokens in localStorage
      if (typeof window !== 'undefined') {
        localStorage.setItem('accessToken', refreshData.data.accessToken);
        localStorage.setItem('refreshToken', refreshData.data.refreshToken);
      }

      console.log(`🔁 Retrying original request with new token`);

      // Retry the original request with the new access token
      token = refreshData.data.accessToken;
      response = await makeRequest(token);
    } catch (refreshError) {
      console.error(`❌ Token refresh failed`, refreshError);
      throw new Error('Session expired. Please log in again.');
    }
  }

  // Still not OK after retry? Throw error with helpful message
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.message || `HTTP ${response.status}: ${response.statusText}`);
  }

  // Parse and return the JSON response as typed API response
  const data = await response.json();
  return data as ApiResponse<T>;
  }


  async register(userData: RegisterData): Promise<ApiResponse<RegisterResponse>> {
    return this.request<RegisterResponse>('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials: LoginData): Promise<ApiResponse<LoginResponse>> {
    return this.request<LoginResponse>('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  async getProfile(): Promise<ApiResponse<ProfileResponse>> {
    return this.request<ProfileResponse>('/auth/profile', {
      method: 'GET',
    });
  }

  async refreshToken(refreshToken: string): Promise<ApiResponse<AuthTokens>> {
    return this.request<AuthTokens>('/auth/refresh-token', {
      method: 'POST',
      body: JSON.stringify({ refreshToken }),
    });
  }

  async logout(): Promise<ApiResponse<{}>> {
    return this.request<{}>('/auth/logout', {
      method: 'POST',
    });
  }

  async healthCheck(): Promise<ApiResponse<{ status: string }>> {
    return this.request<{ status: string }>('/auth/health', {
      method: 'GET',
    });
  }
}

export const apiClient = new ApiClient();
export default apiClient;

// Export types for use in other files
export type { User, RegisterData, LoginData, ApiResponse, LoginResponse, RegisterResponse };