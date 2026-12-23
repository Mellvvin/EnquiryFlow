const path = require("path");
require("dotenv").config({
  path: path.join(__dirname, "../.env"),
});

const mongoose = require("mongoose");
const Enquiry = require("./models/Enquiry");

const sampleEnquiries = [
  {
    name: "Sarah Mwangi",
    company: "BrightPath Enterprises",
    email: "sarah@brightpath.example",
    phone: "+254 712 345 678",
    service: "Business Consulting",
    status: "New",
    source: "Website",
    notes: "Interested in improving operational efficiency.",
  },
  {
    name: "David Kamau",
    company: "Nairobi Tech Solutions",
    email: "david@nairobitech.example",
    phone: "+254 722 456 789",
    service: "Strategy Consultation",
    status: "Contacted",
    source: "Referral",
    notes: "Requested an initial strategy discussion.",
  },
  {
    name: "Grace Wanjiku",
    company: "GrowthPoint Ltd",
    email: "grace@growthpoint.example",
    phone: "+254 733 567 890",
    service: "Business Advisory",
    status: "Qualified",
    source: "Email",
    notes: "Potential long-term advisory engagement.",
  },
  {
    name: "James Otieno",
    company: "Summit Ventures",
    email: "james@summit.example",
    phone: "+254 711 222 333",
    service: "Market Research",
    status: "Proposal",
    source: "Website",
    notes: "Proposal prepared and awaiting feedback.",
  },
  {
    name: "Mary Njeri",
    company: "Elevate Africa",
    email: "mary@elevate.example",
    phone: "+254 700 123 456",
    service: "Business Consulting",
    status: "Converted",
    source: "LinkedIn",
    notes: "Client engagement confirmed.",
  },
];

const seedEnquiries = async () => {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing from backend/.env");
    }

    await mongoose.connect(process.env.MONGODB_URI);

    console.log("Connected to database:", mongoose.connection.name);

    const existingCount = await Enquiry.countDocuments();

    if (existingCount > 0) {
      console.log(
        `Seed cancelled: database already contains ${existingCount} enquiries.`
      );
      return;
    }

    for (const sample of sampleEnquiries) {
      await Enquiry.create(sample);
    }

    console.log("Successfully inserted five sample enquiries.");
  } catch (error) {
    console.error("Seeding failed:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedEnquiries();