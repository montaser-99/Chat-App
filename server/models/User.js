import mongoose from "mongoose"
import isEmail from "validator/lib/isEmail.js";
import bcrypt from 'bcryptjs';
const userSchema = new mongoose.Schema({
    fullName: { type: String, required: true },
    email: {
        type: String,
        required: true,
        validate(val) {
            if (!isEmail(val)) { throw new Error("emai is invalid") }
        }
    },
    password: {
        type: String,
        required: true,
        minlength: [8, "password should be 8 characters at least"],
        validate(val) {
            const password = /^(?=.*?[A-Z])(?=.*?[a-z])(?=.*?[0-9])(?=.*?[#?!@$%^&*-]).{8,}$/
            if (!password.test(val)) { throw new Error("password should be capital,small ,numbers and special characters") }

        }
    },
    avatar: {
        type: String,
        default: ""
    },
    bio: {
        type: String
    },
    refreshToken:{
        type:String,
        default:null
    },
    blockedUsers: [{ type: mongoose.Types.ObjectId }]

}, { timestamps: true })

userSchema.statics.checkEmail = async function (email) {
    return  this.findOne({ email });;
}
userSchema.pre("save", async function () {
    const user = this
    if (!this.isModified("password")) return;
    const hashedPassword = await bcrypt.hash(this.password, 8);
    this.password = hashedPassword;
});

const User = mongoose.model("User", userSchema)

export default User