import mongoose, { Document } from "mongoose";
import { IUser } from "../types/index.js";
interface IUserDocument extends Omit<IUser, "_id">, Document {
}
export declare const User: mongoose.Model<IUserDocument, {}, {}, {}, mongoose.Document<unknown, {}, IUserDocument, {}, mongoose.DefaultSchemaOptions> & IUserDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IUserDocument>;
export {};
//# sourceMappingURL=User.d.ts.map