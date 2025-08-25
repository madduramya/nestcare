// src/users/users.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,
  ) {}

  async findAll(): Promise<User[]> {
    return this.userRepository.find();
  }

  async getAllUsers(): Promise<User[]> {
    return this.userRepository.find();
  }

  async findByEmail(email: string): Promise<User | null> {
    const normalized = email.trim().toLowerCase();
    return this.userRepository.findOne({ where: { email: normalized } });
  }

  async create(userData: {
    firstName: string;
    lastName: string;
    email: string;            // plain (will be normalized)
    phone?: string | number;  // optional
    password: string;         // plain (will be hashed here)
  }): Promise<User> {
    const normalizedEmail = userData.email.trim().toLowerCase();
    const passwordHash = await bcrypt.hash(userData.password, 10);

    const entity: Partial<User> = {
      firstName: userData.firstName,
      lastName: userData.lastName,
      email: normalizedEmail, // ✅ use normalized
      phone:
        userData.phone !== undefined && userData.phone !== null
          ? String(userData.phone)
          : undefined,
      password: passwordHash, // ✅ hash exactly once
    };

    const user = this.userRepository.create(entity);
    return this.userRepository.save(user);
  }

  async validatePassword(email: string, password: string): Promise<User | null> {
    const user = await this.findByEmail(email); // uses normalized email
    if (!user) return null;

    const isMatch = await bcrypt.compare(password, user.password);
    return isMatch ? user : null;
  }

  async findById(id: number): Promise<User | null> {
    return this.userRepository.findOne({ where: { id } });
  }

  async updatePassword(id: number, hashedPassword: string) {
    return this.userRepository.update(id, { password: hashedPassword });
  }
}
