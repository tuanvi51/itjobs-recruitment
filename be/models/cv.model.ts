import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    jobId: String,
    userId: String,
    fullName: String,
    email: String,
    phone: String,
    fileCV: String,
    viewed: {
      type: Boolean,
      default: false
    },
    status: {
      type: String,
      default: "initial" // initial | viewed | approved | rejected
    },
    deleted: {
      type: Boolean,
      default: false
    },
    deletedByUser: {
      type: Boolean,
      default: false
    },
    deletedByCompany: {
      type: Boolean,
      default: false
    },
    deletedAt: Date
  },
  {
    timestamps: true,
  }
);

const CV = mongoose.model('CV', schema, "cvs");

export default CV;
