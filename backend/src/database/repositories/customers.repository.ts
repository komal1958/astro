import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Customer, CustomerDocument } from '../schemas/customer.schema';

export interface CreateCustomerData {
  name: string;
  phone: string;
  gender: string;
  dateOfBirth: Date;
  birthTime: string;
  birthPlace: string;
  tags?: string[];
}

export interface UpdateCustomerData {
  name?: string;
  phone?: string;
  gender?: string;
  dateOfBirth?: Date;
  birthTime?: string;
  birthPlace?: string;
  tags?: string[];
}

@Injectable()
export class CustomersRepository {
  constructor(
    @InjectModel(Customer.name)
    private readonly customerModel: Model<CustomerDocument>,
  ) {}

  async create(
    astrologerId: string,
    data: CreateCustomerData,
  ): Promise<CustomerDocument> {
    const customer = new this.customerModel({
      ...data,
      astrologerId,
    });
    return customer.save();
  }

  async countByAstrologer(astrologerId: string): Promise<number> {
    return this.customerModel.countDocuments({ astrologerId }).exec();
  }

  async findAllByAstrologer(astrologerId: string): Promise<CustomerDocument[]> {
    return this.customerModel
      .find({ astrologerId })
      .sort({ createdAt: -1 })
      .exec();
  }

  async findByIdForAstrologer(
    id: string,
    astrologerId: string,
  ): Promise<CustomerDocument | null> {
    return this.customerModel.findOne({ _id: id, astrologerId }).exec();
  }

  async updateForAstrologer(
    id: string,
    astrologerId: string,
    data: UpdateCustomerData,
  ): Promise<CustomerDocument | null> {
    return this.customerModel
      .findOneAndUpdate({ _id: id, astrologerId }, data, { new: true })
      .exec();
  }

  async deleteForAstrologer(
    id: string,
    astrologerId: string,
  ): Promise<CustomerDocument | null> {
    return this.customerModel
      .findOneAndDelete({ _id: id, astrologerId })
      .exec();
  }
}
