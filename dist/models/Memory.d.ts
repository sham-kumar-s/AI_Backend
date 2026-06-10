import mongoose, { Document } from "mongoose";
import { IMemory } from "../types/index.js";
interface IMemoryDocument extends Omit<IMemory, "_id">, Document {
}
export declare const Memory: mongoose.Model<IMemoryDocument, {}, {}, {}, mongoose.Document<unknown, {}, IMemoryDocument, {}, mongoose.DefaultSchemaOptions> & IMemoryDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IMemoryDocument>;
export {};
//# sourceMappingURL=Memory.d.ts.map