import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Types } from 'mongoose';
import { CustomersRepository } from '../../database/repositories/customers.repository';
import { CustomersService } from './customers.service';

describe('CustomersService', () => {
  let service: CustomersService;

  const astrologerId = new Types.ObjectId().toString();
  const customerId = new Types.ObjectId().toString();

  const mockCustomer = {
    _id: { toString: () => customerId },
    astrologerId: { toString: () => astrologerId },
    name: 'Rahul Sharma',
    phone: '9876543210',
    gender: 'Male',
    dateOfBirth: new Date('1990-05-15'),
    birthTime: '10:30 AM',
    birthPlace: 'Delhi',
    tags: ['vip'],
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const customersRepository = {
    create: jest.fn(),
    findAllByAstrologer: jest.fn(),
    findByIdForAstrologer: jest.fn(),
    updateForAstrologer: jest.fn(),
    deleteForAstrologer: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomersService,
        { provide: CustomersRepository, useValue: customersRepository },
      ],
    }).compile();

    service = module.get<CustomersService>(CustomersService);
    jest.clearAllMocks();
  });

  it('creates a customer for the astrologer', async () => {
    customersRepository.create.mockResolvedValue(mockCustomer);

    const result = await service.create(astrologerId, {
      name: 'Rahul Sharma',
      phone: '9876543210',
      gender: 'Male',
      dateOfBirth: new Date('1990-05-15'),
      birthTime: '10:30 AM',
      birthPlace: 'Delhi',
      tags: ['vip'],
    });

    expect(customersRepository.create).toHaveBeenCalledWith(
      astrologerId,
      expect.objectContaining({ name: 'Rahul Sharma' }),
    );
    expect(result.id).toBe(customerId);
  });

  it('returns all customers for the astrologer', async () => {
    customersRepository.findAllByAstrologer.mockResolvedValue([mockCustomer]);

    const result = await service.findAll(astrologerId);

    expect(result).toHaveLength(1);
    expect(result[0].name).toBe('Rahul Sharma');
  });

  it('throws when customer is not found', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue(null);

    await expect(service.findOne(astrologerId, customerId)).rejects.toThrow(
      NotFoundException,
    );
  });

  it('updates a customer', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue(mockCustomer);
    customersRepository.updateForAstrologer.mockResolvedValue({
      ...mockCustomer,
      name: 'Updated Name',
    });

    const result = await service.update(astrologerId, customerId, {
      name: 'Updated Name',
    });

    expect(result.name).toBe('Updated Name');
  });

  it('deletes a customer', async () => {
    customersRepository.findByIdForAstrologer.mockResolvedValue(mockCustomer);
    customersRepository.deleteForAstrologer.mockResolvedValue(mockCustomer);

    await expect(
      service.remove(astrologerId, customerId),
    ).resolves.toBeUndefined();
  });
});
