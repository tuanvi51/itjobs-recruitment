import mongoose from "mongoose";

const schema = new mongoose.Schema(
  {
    companyId: String,
    title: String,
    salaryMin: Number,
    salaryMax: Number,
    position: String,
    workingForm: String,
    technologies: [String],
    description: String,
    images: [String],
    views: {
      type: Number,
      default: 0
    },
    deleted: {
      type: Boolean,
      default: false
    },
    deletedBy: {
      type: String,
      default: "" // "" | company | admin
    },
    deletedAt: Date
  },
  {
    timestamps: true,
  }
);

const Job = mongoose.model('Job', schema, "jobs");

export default Job;
