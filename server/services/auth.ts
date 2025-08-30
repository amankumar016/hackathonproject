import bcrypt from 'bcryptjs';
import { storage } from '../storage';
import { type InsertUser, type LoginUser, type User } from '@shared/schema';

export class AuthService {
  private readonly saltRounds = 12;

  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, this.saltRounds);
  }

  async verifyPassword(password: string, hashedPassword: string): Promise<boolean> {
    return bcrypt.compare(password, hashedPassword);
  }

  async registerUser(userData: InsertUser): Promise<{ user: Omit<User, 'password'>; success: boolean; error?: string }> {
    try {
      // Check if user already exists
      const existingUserByUsername = await storage.getUserByUsername(userData.username);
      if (existingUserByUsername) {
        return { user: {} as any, success: false, error: 'Username already exists' };
      }

      const existingUserByEmail = await storage.getUserByEmail(userData.email);
      if (existingUserByEmail) {
        return { user: {} as any, success: false, error: 'Email already exists' };
      }

      // Hash password
      const hashedPassword = await this.hashPassword(userData.password);

      // Create user
      const user = await storage.createUser({
        ...userData,
        password: hashedPassword
      });

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return { user: userWithoutPassword, success: true };
    } catch (error) {
      return { user: {} as any, success: false, error: 'Registration failed' };
    }
  }

  async loginUser(credentials: LoginUser): Promise<{ user: Omit<User, 'password'>; success: boolean; error?: string }> {
    try {
      // Find user by username
      const user = await storage.getUserByUsername(credentials.username);
      if (!user) {
        return { user: {} as any, success: false, error: 'Invalid username or password' };
      }

      // Verify password
      const isPasswordValid = await this.verifyPassword(credentials.password, user.password);
      if (!isPasswordValid) {
        return { user: {} as any, success: false, error: 'Invalid username or password' };
      }

      // Return user without password
      const { password, ...userWithoutPassword } = user;
      return { user: userWithoutPassword, success: true };
    } catch (error) {
      return { user: {} as any, success: false, error: 'Login failed' };
    }
  }

  async getUserById(userId: string): Promise<Omit<User, 'password'> | null> {
    try {
      const user = await storage.getUser(userId);
      if (!user) return null;

      const { password, ...userWithoutPassword } = user;
      return userWithoutPassword;
    } catch (error) {
      return null;
    }
  }

  validatePassword(password: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (password.length < 8) {
      errors.push('Password must be at least 8 characters long');
    }

    if (!/[A-Z]/.test(password)) {
      errors.push('Password must contain at least one uppercase letter');
    }

    if (!/[a-z]/.test(password)) {
      errors.push('Password must contain at least one lowercase letter');
    }

    if (!/[0-9]/.test(password)) {
      errors.push('Password must contain at least one number');
    }

    if (!/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) {
      errors.push('Password must contain at least one special character');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }

  validateEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  validateUsername(username: string): { valid: boolean; errors: string[] } {
    const errors: string[] = [];

    if (username.length < 3) {
      errors.push('Username must be at least 3 characters long');
    }

    if (username.length > 20) {
      errors.push('Username must be no more than 20 characters long');
    }

    if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
      errors.push('Username can only contain letters, numbers, underscores, and hyphens');
    }

    return {
      valid: errors.length === 0,
      errors
    };
  }
}

export const authService = new AuthService();