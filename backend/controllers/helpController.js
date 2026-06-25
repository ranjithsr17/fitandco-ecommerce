import jwt from "jsonwebtoken";
import HelpQuery from "../models/HelpQuery.js";
import { sendEmail } from "../utils/sendEmail.js";
import { successResponse, errorResponse } from "../utils/response.js";

/* ================= CREATE QUERY (PUBLIC) ================= */
/* Logged-in users get auto-attached, guests can also submit  */
export const createQuery = async (req, res) => {
  try {
    const { name, email, subject, message } = req.body;

    if (!name?.trim() || !email?.trim() || !subject?.trim() || !message?.trim()) {
      return errorResponse(res, "All fields are required", 400);
    }

    if (!/\S+@\S+\.\S+/.test(email)) {
      return errorResponse(res, "Enter a valid email address", 400);
    }

    let userId = null;

    // If the request carries a valid token, link the query to the user
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith("Bearer ")) {
      try {
        const decoded = jwt.verify(authHeader.split(" ")[1], process.env.JWT_SECRET);
        userId = decoded.id;
      } catch {
        // invalid/expired token — treat as guest submission, don't fail
      }
    }

    const query = await HelpQuery.create({
      user: userId,
      name: name.trim(),
      email: email.trim().toLowerCase(),
      subject: subject.trim(),
      message: message.trim(),
    });

    return successResponse(
      res,
      "Your query has been submitted. Our support team will get back to you soon.",
      query,
      201
    );
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET MY QUERIES (LOGGED-IN USER) ================= */
export const getMyQueries = async (req, res) => {
  try {
    const queries = await HelpQuery.find({ user: req.user._id }).sort({
      createdAt: -1,
    });

    return successResponse(res, "Queries fetched successfully", queries);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET ALL QUERIES (ADMIN) ================= */
export const getAllQueries = async (req, res) => {
  try {
    const { status } = req.query;

    const filter = {};
    if (status && status !== "All") {
      filter.status = status;
    }

    const queries = await HelpQuery.find(filter).sort({ createdAt: -1 });

    return successResponse(res, "Queries fetched successfully", queries);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= REPLY TO QUERY (ADMIN) ================= */
export const replyToQuery = async (req, res) => {
  try {
    const { reply } = req.body;

    if (!reply?.trim()) {
      return errorResponse(res, "Reply message is required", 400);
    }

    const query = await HelpQuery.findById(req.params.id);

    if (!query) {
      return errorResponse(res, "Query not found", 404);
    }

    query.adminReply = reply.trim();
    query.repliedAt = new Date();
    query.status = "Solved";

    await query.save();

    // Best-effort email notification to the customer
    try {
      await sendEmail({
        to: query.email,
        subject: `Re: ${query.subject} – FIT & CO Support`,
        html: `
          <div style="font-family:sans-serif; line-height:1.6">
            <h2>We've replied to your query</h2>
            <p>Hi ${query.name},</p>
            <p>Thanks for reaching out to FIT & CO Support. Here's an update on your query:</p>

            <div style="background:#f5f5f5;border-radius:8px;padding:12px 16px;margin:16px 0">
              <p style="margin:0 0 4px;color:#888;font-size:12px;text-transform:uppercase">Your message</p>
              <p style="margin:0">${query.message}</p>
            </div>

            <div style="background:#eef4ff;border-radius:8px;padding:12px 16px;margin:16px 0">
              <p style="margin:0 0 4px;color:#3b5bdb;font-size:12px;text-transform:uppercase">Our response</p>
              <p style="margin:0">${query.adminReply}</p>
            </div>

            <p style="margin-top:24px;color:#999;font-size:12px">— FIT & CO Support Team</p>
          </div>
        `,
      });
    } catch (emailError) {
      console.error("Reply email failed:", emailError);
    }

    return successResponse(res, "Reply sent successfully", query);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= UPDATE STATUS — SOLVED / NOT SOLVED (ADMIN) ================= */
export const updateQueryStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!["Pending", "Solved"].includes(status)) {
      return errorResponse(res, "Invalid status", 400);
    }

    const query = await HelpQuery.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );

    if (!query) {
      return errorResponse(res, "Query not found", 404);
    }

    return successResponse(res, "Status updated", query);
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= DELETE QUERY (ADMIN) ================= */
export const deleteQuery = async (req, res) => {
  try {
    const query = await HelpQuery.findByIdAndDelete(req.params.id);

    if (!query) {
      return errorResponse(res, "Query not found", 404);
    }

    return successResponse(res, "Query deleted successfully");
  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};
