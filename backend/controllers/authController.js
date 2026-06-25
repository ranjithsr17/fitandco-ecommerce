import User from "../models/User.js";
import generateToken from "../utils/generateToken.js";
import { sendEmail } from "../utils/sendEmail.js";
import { successResponse, errorResponse } from "../utils/response.js";

/* ================= REGISTER ================= */
export const register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    const existingUser = await User.findOne({ email });

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    if (existingUser) {

      if (existingUser.isVerified) {
        return errorResponse(res, "User already exists", 400);
      }

      existingUser.name = name;
      existingUser.phone = phone;
      existingUser.password = password;
      existingUser.otp = otp;
      existingUser.otpExpire = Date.now() + 10 * 60 * 1000;

      await existingUser.save();

    } else {

      await User.create({
        name,
        email,
        phone,
        password,
        otp,
        otpExpire: Date.now() + 10 * 60 * 1000,
        isVerified: false,
      });

    }

    await sendEmail({
      to: email,
      subject: "Fit & Co Verification OTP",
      html: `
        <div style="font-family:sans-serif">
          <h2>Fit & Co Verification</h2>
          <p>Your OTP code is:</p>
          <h1 style="letter-spacing:4px">${otp}</h1>
          <p>This OTP expires in 10 minutes.</p>
        </div>
      `,
    });

    return successResponse(res, "OTP sent successfully");

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= LOGIN ================= */
/* ================= LOGIN ================= */
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email }).select("+password +otp +otpExpire");

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Check password
    if (!(await user.matchPassword(password))) {
      return errorResponse(res, "Invalid email or password", 400);
    }

    // Check account status FIRST
    if (!user.isActive) {
      return errorResponse(res, "Account is deactivated. Contact support.", 403);
    }

    if (user.isBlocked) {
      return errorResponse(res, "Account blocked by admin", 403);
    }

    // If user not verified → send OTP again
    if (!user.isVerified) {

      const otp = Math.floor(100000 + Math.random() * 900000).toString();

      user.otp = otp;
      user.otpExpire = Date.now() + 10 * 60 * 1000;

      await user.save();

      await sendEmail({
        to: user.email,
        subject: "Fit & Co Verification OTP",
        html: `
          <div style="font-family:sans-serif">
            <h2>Fit & Co Email Verification</h2>
            <p>Your OTP is:</p>
            <h1>${otp}</h1>
            <p>This OTP expires in 10 minutes.</p>
          </div>
        `,
      });

      return errorResponse(res, "OTP_REQUIRED", 403);
    }

    // If verified → login normally
    const token = generateToken(user._id);

    return successResponse(res, "Login successful", {
      token,
      _id: user._id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      emailNotifications: user.emailNotifications,
      marketingSms: user.marketingSms,
    });

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};

/* ================= GET CURRENT USER ================= */
export const getMe = async (req, res) => {
  try {

    return successResponse(res, "User fetched successfully", req.user);

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= UPDATE PROFILE ================= */
export const updateProfile = async (req, res) => {
  try {

    const user = await User.findById(req.user._id);

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    user.name = req.body.name ?? user.name;
    user.phone = req.body.phone ?? user.phone;

    await user.save();

    const updatedUser = await User.findById(user._id).select("-password");

    return successResponse(res, "Profile updated", updatedUser);

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= UPDATE PREFERENCES ================= */
export const updatePreferences = async (req, res) => {
  try {

    const { emailNotifications, marketingSms } = req.body;

    const user = await User.findById(req.user._id);

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    if (typeof emailNotifications !== "undefined") {
      user.emailNotifications = emailNotifications;
    }

    if (typeof marketingSms !== "undefined") {
      user.marketingSms = marketingSms;
    }

    await user.save();

    return successResponse(res, "Preferences updated", {
      emailNotifications: user.emailNotifications,
      marketingSms: user.marketingSms,
    });

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= CHANGE PASSWORD ================= */
export const changePassword = async (req, res) => {
  try {

    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select("+password");

    if (!user || !(await user.matchPassword(currentPassword))) {
      return errorResponse(res, "Current password incorrect", 400);
    }

    if (newPassword.length < 8) {
      return errorResponse(res, "Password must be at least 8 characters", 400);
    }

    user.password = newPassword;

    await user.save();

    return successResponse(res, "Password updated successfully");

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= DELETE ACCOUNT (SOFT DELETE) ================= */
export const deleteAccount = async (req, res) => {
  try {

    const user = await User.findByIdAndUpdate(
      req.user._id,
      { isActive: false, deactivatedAt: new Date() },
      { new: true }
    );

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    return successResponse(res, "Account deactivated successfully");

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= FORGOT PASSWORD ================= */
export const forgotPassword = async (req, res) => {
  try {

    const { email } = req.body;

    const user = await User.findOne({ email });

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    user.resetOTP = otp;
    user.resetOTPExpire = Date.now() + 10 * 60 * 1000;

    await user.save();

    await sendEmail({
      to: email,
      subject: "Fit & Co Password Reset",
      html: `
        <h2>Password Reset OTP</h2>
        <p>Your OTP is:</p>
        <h1>${otp}</h1>
        <p>This OTP expires in 10 minutes.</p>
      `,
    });

    return successResponse(res, "OTP sent successfully");

  } catch (error) {
    return errorResponse(res, "Server error", 500);
  }
};


/* ================= VERIFY OTP (SIGNUP OR PASSWORD RESET) ================= */
export const verifyOTP = async (req, res) => {
  try {

    const { email, otp } = req.body;

    const user = await User.findOne({ email }).select(
      "+otp +otpExpire +resetOTP +resetOTPExpire"
    );

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // Signup / email-verification OTP
    const isSignupOtpValid =
      user.otp && user.otp === otp && user.otpExpire > Date.now();

    // Forgot-password OTP
    const isResetOtpValid =
      user.resetOTP && user.resetOTP === otp && user.resetOTPExpire > Date.now();

    if (!isSignupOtpValid && !isResetOtpValid) {
      return errorResponse(res, "Invalid or expired OTP", 400);
    }

    if (isSignupOtpValid) {
      user.isVerified = true;
      user.otp = undefined;
      user.otpExpire = undefined;

      await user.save();
    }

    // Note: resetOTP is intentionally NOT cleared here — resetPassword
    // re-validates it before actually changing the password.

    const token = generateToken(user._id);

    return successResponse(res, "OTP verified", {
      token,
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
    });

  } catch (error) {
    return errorResponse(res, error.message, 500);
  }
};


/* ================= RESET PASSWORD ================= */
export const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({ email }).select("+resetOTP +resetOTPExpire");

    if (!user) {
      return errorResponse(res, "User not found", 404);
    }

    // ✅ Check OTP is valid and not expired
    if (!user.resetOTP || user.resetOTP !== otp) {
      return errorResponse(res, "Invalid OTP", 400);
    }

    if (user.resetOTPExpire < Date.now()) {
      return errorResponse(res, "OTP has expired", 400);
    }

    if (!newPassword || newPassword.length < 6) {
      return errorResponse(res, "Password must be at least 6 characters", 400);
    }

    user.password = newPassword;
    user.resetOTP = undefined;
    user.resetOTPExpire = undefined;

    await user.save();

    return successResponse(res, "Password reset successfully");

  } catch (error) {
    return errorResponse(res, "Server error", 500);
  }
};