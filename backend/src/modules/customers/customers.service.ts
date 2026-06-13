import { Injectable, NotFoundException } from '@nestjs/common';
import { CustomerDocument } from '../../database/schemas/customer.schema';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { CreateCustomerDto } from './dto/create-customer.dto';
import { UpdateCustomerDto } from './dto/update-customer.dto';
import { CustomerResponse } from './interfaces/customer-response.interface';

@Injectable()
export class CustomersService {
  constructor(private readonly customersRepository: CustomersRepository) {}

  async create(
    astrologerId: string,
    dto: CreateCustomerDto,
  ): Promise<CustomerResponse> {
    const customer = await this.customersRepository.create(astrologerId, dto);
    return this.toResponse(customer);
  }

  async findAll(astrologerId: string): Promise<CustomerResponse[]> {
    const customers =
      await this.customersRepository.findAllByAstrologer(astrologerId);
    return customers.map((customer) => this.toResponse(customer));
  }

  async findOne(
    astrologerId: string,
    customerId: string,
  ): Promise<CustomerResponse> {
    const customer = await this.getCustomerOrThrow(customerId, astrologerId);
    return this.toResponse(customer);
  }

  async update(
    astrologerId: string,
    customerId: string,
    dto: UpdateCustomerDto,
  ): Promise<CustomerResponse> {
    await this.getCustomerOrThrow(customerId, astrologerId);

    const customer = await this.customersRepository.updateForAstrologer(
      customerId,
      astrologerId,
      dto,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return this.toResponse(customer);
  }

  async remove(astrologerId: string, customerId: string): Promise<void> {
    await this.getCustomerOrThrow(customerId, astrologerId);

    const customer = await this.customersRepository.deleteForAstrologer(
      customerId,
      astrologerId,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }
  }

  private async getCustomerOrThrow(
    customerId: string,
    astrologerId: string,
  ): Promise<CustomerDocument> {
    const customer = await this.customersRepository.findByIdForAstrologer(
      customerId,
      astrologerId,
    );

    if (!customer) {
      throw new NotFoundException('Customer not found');
    }

    return customer;
  }

  private toResponse(customer: CustomerDocument): CustomerResponse {
    return {
      id: customer._id.toString(),
      astrologerId: customer.astrologerId.toString(),
      name: customer.name,
      phone: customer.phone,
      gender: customer.gender,
      dateOfBirth: customer.dateOfBirth,
      birthTime: customer.birthTime,
      birthPlace: customer.birthPlace,
      tags: customer.tags,
      createdAt: customer.createdAt,
      updatedAt: customer.updatedAt,
    };
  }
}
