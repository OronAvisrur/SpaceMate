import mongoose, { Document } from 'mongoose';
interface IUser extends Document {
    email: string;
    password?: string;
    firstName: string;
    lastName: string;
    dateOfBirth: Date;
    isVerified: boolean;
    comparePassword(candidatePassword: string): Promise<boolean>;
}
declare const _default: mongoose.Model<IUser, {}, {}, {}, mongoose.Document<unknown, {}, IUser, {}, {}> & IUser & Required<{
    _id: unknown;
}> & {
    __v: number;
}, any>;
export default _default;
export { IUser };
//# sourceMappingURL=User.d.ts.map