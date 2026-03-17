import { Types } from "mongoose";

export interface IProduct {
  _id: Types.ObjectId;
  name: string;
  price: number;
  sale?: number;
  images: string[];
  isActive: boolean;
  description?: string;
  viewCount: number;
  id_category?: {
    _id: Types.ObjectId;
    name: string;
    typeId?: {
      _id: Types.ObjectId;
      name: string;
      value: string;
    };
  };
}
