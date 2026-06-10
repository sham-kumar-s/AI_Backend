import mongoose, { Document } from "mongoose";
import { IChat } from "../types/index.js";
interface IChatDocument extends Omit<IChat, "_id">, Document {
}
export declare const Chat: mongoose.Model<IChatDocument, {}, {}, {}, mongoose.Document<unknown, {}, IChatDocument, {}, mongoose.DefaultSchemaOptions> & IChatDocument & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
} & {
    id: string;
}, any, IChatDocument>;
export {};
//# sourceMappingURL=Chat.d.ts.map