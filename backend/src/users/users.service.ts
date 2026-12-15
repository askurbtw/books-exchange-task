import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Prisma, Role } from '../generated/prisma/client.js';
import type { Paginated } from '../common/pagination.types.js';
import type { RegisterDto } from '../auth/dto/register.dto.js';
import type { ListUsersQueryDto } from './dto/list-users-query.dto.js';
import type { UpdateUserDto } from './dto/update-user.dto.js';
import { hashPassword } from './password.js';
import { toPublicUser } from './users.mapper.js';

const isUniqueViolation = (error: unknown) =>
  error instanceof Prisma.PrismaClientKnownRequestError && error.code === 'P2002';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  findById(id: string) {
    return this.prisma.user.findUnique({ where: { id } });
  }

  findByEmail(email: string) {
    return this.prisma.user.findUnique({ where: { email } });
  }

  create(data: { email: string; name: string; passwordHash: string }) {
    return this.prisma.user.create({ data });
  }

  setRefreshTokenHash(id: string, refreshTokenHash: string | null) {
    return this.prisma.user.update({ where: { id }, data: { refreshTokenHash } });
  }

  // ---- керування користувачами з боку адміна (лише роль USER) ----

  async findManagedPage(query: ListUsersQueryDto) {
    const { page, limit, search } = query;
    const where: Prisma.UserWhereInput = {
      role: Role.USER,
      ...(search && {
        OR: [
          { name: { contains: search, mode: 'insensitive' } },
          { email: { contains: search, mode: 'insensitive' } },
        ],
      }),
    };

    const [users, total] = await this.prisma.$transaction([
      this.prisma.user.findMany({
        where,
        orderBy: [{ createdAt: 'desc' }, { id: 'asc' }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.user.count({ where }),
    ]);

    const result: Paginated<ReturnType<typeof toPublicUser>> = {
      items: users.map(toPublicUser),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
    return result;
  }

  async findManaged(id: string) {
    const user = await this.prisma.user.findFirst({ where: { id, role: Role.USER } });
    if (!user) throw new NotFoundException('User not found');
    return toPublicUser(user);
  }

  async createManaged(dto: RegisterDto) {
    try {
      const user = await this.create({
        email: dto.email,
        name: dto.name,
        passwordHash: await hashPassword(dto.password),
      });
      return toPublicUser(user);
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('Email is already registered');
      throw error;
    }
  }

  async updateManaged(id: string, dto: UpdateUserDto) {
    const { password, ...rest } = dto;
    const data: Prisma.UserUpdateManyMutationInput = {
      ...rest,
      // зміна пароля скидає сесію користувача
      ...(password && { passwordHash: await hashPassword(password), refreshTokenHash: null }),
    };

    try {
      const { count } = await this.prisma.user.updateMany({
        where: { id, role: Role.USER },
        data,
      });
      if (count === 0) throw new NotFoundException('User not found');
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictException('Email is already registered');
      throw error;
    }
    return this.findManaged(id);
  }

  async removeManaged(id: string): Promise<void> {
    const { count } = await this.prisma.user.deleteMany({ where: { id, role: Role.USER } });
    if (count === 0) throw new NotFoundException('User not found');
  }
}