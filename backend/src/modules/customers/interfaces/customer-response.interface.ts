export interface CustomerResponse {
  id: string;
  astrologerId: string;
  name: string;
  phone: string;
  gender: string;
  dateOfBirth: Date;
  birthTime: string;
  birthPlace: string;
  tags: string[];
  createdAt?: Date;
  updatedAt?: Date;
}
